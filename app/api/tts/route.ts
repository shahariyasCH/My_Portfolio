import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DEFAULT_SPACE_URL = "https://resembleai-chatterbox.hf.space";

let cachedUploadedPath: string | null = null;
let cachedAt = 0;
const UPLOAD_CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Streams cloned-voice synthesis via the free ResembleAI/Chatterbox Hugging Face Space
 * using `public/audio/voice-sample.mp3`.
 *
 * Uses a streaming NDJSON Response so Netlify streaming functions allow up to 60s
 * instead of cutting off at the 10s buffered Lambda timeout.
 */
export async function POST(req: NextRequest) {
  const hfToken = process.env.HF_TOKEN?.trim();
  if (!hfToken) {
    return NextResponse.json({ fallback: true, reason: "HF_TOKEN not configured" });
  }

  let text = "";
  try {
    const body = await req.json();
    text = (body.text || "").trim().slice(0, 280);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  const spaceUrl = (process.env.TTS_SPACE_URL || DEFAULT_SPACE_URL).replace(/\/$/, "");
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (obj: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      };

      const abortController = new AbortController();
      const timeout = setTimeout(() => abortController.abort(), 35000);
      const keepalive = setInterval(() => {
        try {
          sendEvent({ type: "progress" });
        } catch {
          // stream closed
        }
      }, 2000);

      try {
        sendEvent({ type: "progress", stage: "uploading" });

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
            headers: { Authorization: `Bearer ${hfToken}` },
            body: formData,
            signal: abortController.signal,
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

        sendEvent({ type: "progress", stage: "synthesizing" });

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
              0.5,
              0.8,
              0,
              0.5,
              true,
            ],
          }),
          signal: abortController.signal,
        });

        if (!callRes.ok) {
          cachedUploadedPath = null;
          throw new Error(`Gradio call failed: ${callRes.status}`);
        }

        const { event_id } = await callRes.json();
        if (!event_id) {
          throw new Error("Missing Gradio event_id");
        }

        // 3. Stream Gradio SSE until complete
        const sseRes = await fetch(
          `${spaceUrl}/gradio_api/call/generate_tts_audio/${event_id}`,
          {
            headers: { Authorization: `Bearer ${hfToken}` },
            signal: abortController.signal,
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

        // 4. Download generated WAV/MP3 and stream base64 back to client
        const audioRes = await fetch(audioUrl, {
          headers: { Authorization: `Bearer ${hfToken}` },
          signal: abortController.signal,
        });

        if (!audioRes.ok) {
          throw new Error(`Audio download failed: ${audioRes.status}`);
        }

        const arrayBuf = await audioRes.arrayBuffer();
        const base64 = Buffer.from(arrayBuf).toString("base64");
        const contentType = audioRes.headers.get("content-type") || "audio/wav";

        sendEvent({
          type: "audio",
          contentType,
          audioBase64: base64,
        });
      } catch (err: any) {
        console.warn("Cloned TTS stream fallback:", err?.message || err);
        sendEvent({ type: "fallback" });
      } finally {
        clearInterval(keepalive);
        clearTimeout(timeout);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    },
  });
}
