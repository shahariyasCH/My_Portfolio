import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DEFAULT_SPACE_URL = "https://resembleai-chatterbox.hf.space";

let cachedUploadedPath: string | null = null;
let cachedAt = 0;
const UPLOAD_CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Synthesizes Shahariyas's real cloned voice using the free open-source
 * ResembleAI/Chatterbox Hugging Face Space + reference sample (`public/audio/voice-sample.mp3`).
 * Requires a free Hugging Face Read token (`HF_TOKEN`).
 * Returns `{ fallback: true }` cleanly if unconfigured or busy so the client plays Boy Voice instantly.
 */
export async function POST(req: NextRequest) {
  try {
    const hfToken = process.env.HF_TOKEN?.trim();
    if (!hfToken) {
      return NextResponse.json({ fallback: true, reason: "HF_TOKEN not configured" });
    }

    const body = await req.json();
    const text: string = (body.text || "").trim().slice(0, 280);

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const spaceUrl = (process.env.TTS_SPACE_URL || DEFAULT_SPACE_URL).replace(/\/$/, "");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8500);

    try {
      // 1. Upload reference voice sample once per warm instance
      const now = Date.now();
      if (!cachedUploadedPath || now - cachedAt > UPLOAD_CACHE_TTL_MS) {
        const samplePath = path.join(process.cwd(), "public", "audio", "voice-sample.mp3");
        const sampleBytes = await fs.readFile(samplePath);
        const formData = new FormData();
        formData.append(
          "files",
          new Blob([sampleBytes], { type: "audio/mpeg" }),
          "voice-sample.mp3"
        );

        const uploadRes = await fetch(`${spaceUrl}/gradio_api/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${hfToken}`,
          },
          body: formData,
          signal: controller.signal,
        });

        if (!uploadRes.ok) {
          throw new Error(`Upload failed: ${uploadRes.status}`);
        }

        const uploadedFiles = await uploadRes.json();
        cachedUploadedPath = uploadedFiles?.[0] || null;
        cachedAt = now;
      }

      if (!cachedUploadedPath) {
        throw new Error("Reference audio upload returned empty path");
      }

      // 2. Enqueue Gradio TTS generation
      const callRes = await fetch(`${spaceUrl}/gradio_api/call/generate_tts_audio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${hfToken}`,
        },
        body: JSON.stringify({
          data: [
            text,
            {
              path: cachedUploadedPath,
              orig_name: "voice-sample.mp3",
              mime_type: "audio/mpeg",
              meta: { _type: "gradio.FileData" },
            },
            0.5, // exaggeration
            0.8, // temperature
            0, // random seed
            0.5, // cfg/pace
            true, // vad trim reference
          ],
        }),
        signal: controller.signal,
      });

      if (!callRes.ok) {
        cachedUploadedPath = null;
        throw new Error(`Gradio call failed: ${callRes.status}`);
      }

      const { event_id } = await callRes.json();
      if (!event_id) {
        throw new Error("Missing Gradio event_id");
      }

      // 3. Read SSE result stream until complete
      const sseRes = await fetch(
        `${spaceUrl}/gradio_api/call/generate_tts_audio/${event_id}`,
        {
          headers: {
            Authorization: `Bearer ${hfToken}`,
          },
          signal: controller.signal,
        }
      );

      if (!sseRes.ok || !sseRes.body) {
        throw new Error(`SSE stream failed: ${sseRes.status}`);
      }

      const sseText = await sseRes.text();
      const lines = sseText.split("\n");
      let audioUrl: string | null = null;

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith("event: complete") && lines[i + 1]?.startsWith("data:")) {
          const parsed = JSON.parse(lines[i + 1].replace(/^data:\s*/, ""));
          const fileObj = parsed?.[0];
          if (fileObj?.url) {
            audioUrl = fileObj.url;
          } else if (fileObj?.path) {
            audioUrl = `${spaceUrl}/gradio_api/file=${fileObj.path}`;
          }
          break;
        }
      }

      if (!audioUrl) {
        cachedUploadedPath = null;
        throw new Error("TTS generation returned no audio output");
      }

      // 4. Fetch generated audio stream and return to browser
      const audioRes = await fetch(audioUrl, {
        headers: {
          Authorization: `Bearer ${hfToken}`,
        },
        signal: controller.signal,
      });

      if (!audioRes.ok) {
        throw new Error(`Audio download failed: ${audioRes.status}`);
      }

      const audioBuffer = await audioRes.arrayBuffer();
      const contentType = audioRes.headers.get("content-type") || "audio/wav";

      return new NextResponse(audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "no-store",
        },
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (err: any) {
    console.warn("Cloned TTS unavailable, using instant Boy Voice fallback:", err?.message || err);
    return NextResponse.json({ fallback: true });
  }
}
