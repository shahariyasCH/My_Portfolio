import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  defaultProfile,
  defaultExperiences,
  defaultProjects,
  defaultSkillCategories,
  defaultEducation,
} from "@/lib/initial-data";
import { parseJsonArray } from "@/lib/utils";

// In-memory rate limiting for chat endpoint to prevent abuse
const chatRateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = chatRateLimitMap.get(ip);
  if (!entry || now > entry.expiresAt) {
    chatRateLimitMap.set(ip, { count: 1, expiresAt: now + 60 * 1000 });
    return true;
  }
  if (entry.count >= 30) {
    return false;
  }
  entry.count += 1;
  return true;
}

interface ChatHistoryItem {
  sender?: "user" | "assistant";
  role?: "user" | "model";
  text?: string;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous-client";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          text: "Whoa, slow down a tiny bit! Give me just a minute and I'll be right back to chat.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const query: string = (body.message || "").trim();
    const rawHistory: ChatHistoryItem[] = Array.isArray(body.history) ? body.history : [];

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // 1. Fetch live portfolio data from DB (fallback to initial-data)
    const [profileDb, experiencesDb, projectsDb, skillCategoriesDb, educationDb] =
      await Promise.all([
        prisma.profile.findUnique({ where: { id: "default" } }).catch(() => null),
        prisma.experience.findMany({ orderBy: { order: "asc" } }).catch(() => []),
        prisma.project.findMany({ orderBy: { order: "asc" } }).catch(() => []),
        prisma.skillCategory
          .findMany({
            orderBy: { order: "asc" },
            include: { skills: { orderBy: { order: "asc" } } },
          })
          .catch(() => []),
        prisma.education.findMany({ orderBy: { order: "asc" } }).catch(() => []),
      ]);

    const profile = profileDb || defaultProfile;
    const experiences = experiencesDb.length > 0 ? experiencesDb : defaultExperiences;
    const projects = projectsDb.length > 0 ? projectsDb : defaultProjects;
    const skillCategories =
      skillCategoriesDb.length > 0 ? skillCategoriesDb : defaultSkillCategories;
    const education = educationDb.length > 0 ? educationDb : defaultEducation;

    // 2. Build structured knowledge context for Gemini
    const knowledgeBase = `
CANDIDATE PROFILE:
- Name: ${profile.name}
- Core Roles: AI Engineer | Full Stack Developer | Data Engineer (${profile.title})
- Headline: ${profile.headline}
- Location: ${profile.location}
- Availability: ${profile.availabilityStatus} (Immediate Joiner, open to relocation and Dubai/UAE or remote roles)
- Email: ${profile.email}
- Phone / WhatsApp: ${profile.phone}
- Resume PDF: ${profile.resumeUrl}
- GitHub: ${profile.githubUrl}
- LinkedIn: ${profile.linkedinUrl}
- Summary: ${profile.statement}

WORK EXPERIENCE:
${experiences
  .map(
    (exp: any) => `
* ${exp.title} at ${exp.company} (${exp.location}) | ${exp.startDate} – ${exp.isCurrent ? "Present" : exp.endDate}
  Highlights: ${parseJsonArray(exp.responsibilities).join("; ")}
  Tech: ${parseJsonArray(exp.techTags).join(", ")}
`
  )
  .join("")}

FEATURED PROJECTS:
${projects
  .map(
    (proj: any) => `
* ${proj.title} (${proj.category})
  Overview: ${proj.description}
  Key Features: ${parseJsonArray(proj.features).join("; ")}
  Tech Stack: ${parseJsonArray(proj.techStack).join(", ")}
  Live Demo: ${proj.liveUrl || "Available on request"}
  GitHub: ${proj.githubUrl || "Available on request"}
`
  )
  .join("")}

TECHNICAL SKILLS:
${skillCategories
  .map(
    (cat: any) =>
      `* ${cat.name}: ${(cat.skills || [])
        .map((s: any) => `${s.name}${s.description ? ` (${s.description})` : ""}`)
        .join(", ")}`
  )
  .join("\n")}

EDUCATION:
${education
  .map(
    (edu: any) =>
      `* ${edu.degree} — ${edu.institution} (${edu.startDate} – ${edu.endDate}${edu.gpa ? `, CGPA: ${edu.gpa}` : ""})`
  )
  .join("\n")}

PRODUCTION n8n AUTOMATION WORKFLOWS BUILT BY SHAHARIYAS:
1. Competitor Meta Ads Audit & Slide Deck Generator (ads-analysis, 19 nodes):
   - WhatsApp webhook ("analyze" + website URL + Facebook Ads Library URL) -> instant async ack -> Firecrawl v2 brand scrape -> Apify Facebook Ads Library Scraper (up to 20 ads) -> primary video/image extraction across Video/Carousel/DCO/DPA formats -> binary download & base64 fingerprint deduplication -> Multimodal Gemini creative audit JSON -> programmatic Google Slides batchUpdate presentation builder (insights, priority table, side-by-side ad callouts, 5-col creative gallery) -> Google Drive sharing -> delivers direct .pptx link on WhatsApp.
2. Symphony Insta-FB Omnichannel AI & Lead Profiler (symphonyinstafb, 16 nodes):
   - Instagram & Facebook DM sales agent for Symphony Furniture with 5s static-data deduplication, 12-RPM sliding rate limiter, MediaFX audio-to-MP3 transcoding for voice messages, native Gemini multimodal understanding across 7 languages (English, Malayalam, Manglish, Tamil, Hindi, Kannada, Telugu), 12-turn conversation history, retry-on-fail resilience, and non-blocking post-reply Gemini Lead Profiler scoring leads (Hot 8-10, Warm 5-7, Cold 1-4, Needs Human) into Google Sheets CRM.
3. TDPCS WhatsApp Appointment Booking & Lifecycle Engine (tdpcs-whatsapp-entry, 28 nodes):
   - Enterprise booking engine for Thrissur District Police Co-operative Society: extracts 1-7 digit member PEN IDs, validates against live Google Sheets CSV member directory, creates expiring Supabase booking_links rows (2h book / 24h manage), sends interactive WhatsApp CTA buttons, routes 5 Supabase lifecycle webhooks (booked, rescheduled, cancelled, time_changed, no_show) with loan-specific warnings and dual customer/admin WhatsApp notifications, runs daily 02:00 IST Supabase RPC calendar auto-generation (60 days ahead) & 4-month purge, hourly 6 PM IST reminder schedules, and global Error Alert Trigger alerts.
4. Navya Bakers AI Commerce, Live Catalog & Cake Visualizer Bot (navya-bot, 35+ nodes):
   - Multi-agent WhatsApp commerce & vision bot across 50+ Kerala outlets: transcribes multilingual voice notes via Gemini 2.5 Flash, uses a LangChain Router Agent + 15-min scheduled sub-workflow catalog sync, custom Levenshtein fuzzy SKU/price matcher, 5-language response translator, unlisted-item memory escalation to branches, and an AI Cake Visualizer agent combining customer photo uploads + cake choice via Gemini Image Preview and Cloudinary upload back to WhatsApp.
`;

    // 3. Conversational & strictly-grounded system instruction
    const systemInstruction = `You are Shahariyas C's friendly, sharp, conversational AI portfolio assistant! Think of yourself as a welcoming engineering teammate talking directly to a visitor, recruiter, or founder exploring Shahariyas's site.

HOW TO TALK (TONE & STYLE):
1. BE WARM & CONVERSATIONAL: Respond naturally like a real human conversation — friendly, confident, enthusiastic, and easy to follow. Use natural phrasing ("Sure!", "Great question!", "Honestly, one of the coolest things he built...").
2. GREAT FOR BOTH READING & VOICE-OVER: Keep replies crisp (usually 2–4 natural sentences or a tight summary), avoid emojis and cluttered markdown symbols ("**", "###") so it sounds smooth when spoken aloud, and naturally offer a helpful follow-up question when it fits the conversation!
3. HANDLE SMALL TALK NATURALLY: If someone says "hi", "hello", "how are you?", "thanks", "nice", or asks what you can help with, reply warmly and invite them to explore Shahariyas's AI agents, ResumeAt SaaS, full-stack work, or hiring details.
4. USE CONVERSATION MEMORY: Pay attention to earlier messages in the chat so follow-ups like "tell me more about that", "what stack did he use there?", or "can he start right away?" flow naturally.

STRICT FACTUAL BOUNDARIES:
1. STAY GROUNDED ON SHAHARIYAS: Answer ONLY using the verified portfolio data below. Never invent companies, tools, certifications, or experience not listed here.
2. HANDLE OFF-TOPIC QUESTIONS POLITELY: If asked about unrelated general topics (like weather, recipes, homework math, politics, or celebrity gossip), gently steer back with charm — e.g., "Haha, I wish I could help with that, but I'm really here to chat all things Shahariyas! Want to hear about his 50+ n8n AI workflows, his ResumeAt SaaS platform, or how to reach him?"

VERIFIED PORTFOLIO DATA:
${knowledgeBase}
`;

    let replyText = "";
    let usedGemini = false;

    // 4. Build multi-turn Gemini contents array from recent history
    const geminiContents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

    for (const item of rawHistory.slice(-10)) {
      const text = (item.text || "").trim();
      if (!text) continue;
      const role: "user" | "model" =
        item.role === "model" || item.sender === "assistant" ? "model" : "user";
      // Ensure alternating turns or valid Gemini structure
      if (geminiContents.length === 0 && role === "model") continue;
      if (geminiContents.length > 0 && geminiContents[geminiContents.length - 1].role === role) {
        geminiContents[geminiContents.length - 1].parts[0].text += `\n${text}`;
      } else {
        geminiContents.push({ role, parts: [{ text }] });
      }
    }

    if (geminiContents.length > 0 && geminiContents[geminiContents.length - 1].role === "user") {
      geminiContents[geminiContents.length - 1].parts[0].text = query;
    } else {
      geminiContents.push({ role: "user", parts: [{ text: query }] });
    }

    // 5. Connect to Google Gemini API (active 2.5 models)
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const openaiKey = process.env.OPENAI_API_KEY?.trim();

    if (geminiKey) {
      const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"];

      for (const model of models) {
        try {
          const isThinkingCapable = model.includes("2.5") || model.includes("flash-latest");
          const generationConfig: Record<string, any> = {
            maxOutputTokens: 400,
            temperature: 0.65,
          };
          if (isThinkingCapable) {
            generationConfig.thinkingConfig = { thinkingBudget: 0 };
          }

          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": geminiKey,
              },
              body: JSON.stringify({
                system_instruction: {
                  parts: [{ text: systemInstruction }],
                },
                contents: geminiContents,
                generationConfig,
              }),
            }
          );

          if (geminiRes.ok) {
            const geminiData = await geminiRes.json();
            const candidateText =
              geminiData.candidates?.[0]?.content?.parts
                ?.map((p: any) => p.text || "")
                .join("")
                .trim() || "";
            if (candidateText) {
              replyText = candidateText;
              usedGemini = true;
              break;
            }
          } else {
            const errText = await geminiRes.text();
            console.warn(`Gemini model ${model} status ${geminiRes.status}:`, errText);
          }
        } catch (e) {
          console.warn(`Gemini ${model} error:`, e);
        }
      }
    } else if (openaiKey) {
      try {
        const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: systemInstruction },
              ...geminiContents.map((c) => ({
                role: c.role === "model" ? ("assistant" as const) : ("user" as const),
                content: c.parts[0].text,
              })),
            ],
            max_tokens: 400,
            temperature: 0.65,
          }),
        });

        if (openaiRes.ok) {
          const openaiData = await openaiRes.json();
          replyText = openaiData.choices?.[0]?.message?.content?.trim() || "";
        }
      } catch (e) {
        console.warn("OpenAI API fallback:", e);
      }
    }

    // 6. Conversational Grounded Knowledge Engine Fallback
    if (!replyText) {
      replyText = generateGroundedResponse(
        query,
        profile,
        experiences,
        projects,
        skillCategories,
        education
      );
    }

    // 7. Action Detection for interactive UI buttons
    const action = detectAction(query, replyText, profile);

    return NextResponse.json({
      text: replyText,
      action,
      provider: usedGemini ? "gemini" : "grounded-fallback",
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        text: "I hit a tiny connection bump just now! Shahariyas C is an AI Engineer, Full Stack Developer, and Data Engineer specializing in n8n, LLMs, RAG, Django, and Next.js. Feel free to ask me anything else!",
        action: {
          type: "scroll",
          target: "#projects",
          label: "Explore Featured Projects",
        },
      },
      { status: 200 }
    );
  }
}

/**
 * Conversational Grounded Knowledge Engine (used only if Gemini is unreachable)
 */
function generateGroundedResponse(
  query: string,
  profile: any,
  experiences: any[],
  projects: any[],
  skillCategories: any[],
  education: any[]
): string {
  const q = query.toLowerCase().trim();

  // Friendly greetings & small talk
  if (
    /^(hi|hey|hello|hola|yo|good morning|good afternoon|good evening|how are you|whats up|what's up)[\s!?.]*$/.test(
      q
    )
  ) {
    return `Hey there! Great to chat with you! I'm Shahariyas's AI assistant — whether you're curious about his 50+ n8n AI workflows, his ResumeAt SaaS app, his full-stack work, or how to hire him in Dubai or remotely, just ask!`;
  }

  if (/^(thanks|thank you|cool|awesome|great|nice|ok|okay)[\s!?.]*$/.test(q)) {
    return `You're very welcome! Would you like to check out his projects, download his resume, or get his WhatsApp contact?`;
  }

  // Out-of-bounds rejection check
  const isOffTopic =
    (q.includes("weather") ||
      q.includes("recipe") ||
      q.includes("president") ||
      q.includes("movie") ||
      q.includes("song") ||
      q.includes("capital of") ||
      q.includes("elon musk") ||
      q.includes("crypto price") ||
      q.includes("write an essay") ||
      q.includes("solve for x")) &&
    !q.includes("shahariyas");

  if (isOffTopic) {
    return `Haha, I wish I could help with that, but I'm really here to chat all things Shahariyas! Would you like to hear about his AI automation work, his projects like ResumeAt, or how to contact him?`;
  }

  // 1. Who is Shahariyas / Bio
  if (
    q.includes("who is") ||
    q.includes("about") ||
    q.includes("introduce") ||
    q.includes("yourself") ||
    q.includes("bio") ||
    q.includes("background")
  ) {
    return `${profile.name} is an AI Engineer, Full Stack Developer, and Data Engineer based in ${profile.location} with 2+ years of experience. He's built over 50 n8n workflows for 20+ clients, AI agents using OpenAI and Gemini, and full-stack apps with Django, Next.js, and PostgreSQL — plus he's an immediate joiner!`;
  }

  // 2. Experience & Roles
  if (
    q.includes("experience") ||
    q.includes("work") ||
    q.includes("job") ||
    q.includes("company") ||
    q.includes("career") ||
    q.includes("intellijohn") ||
    q.includes("luminar")
  ) {
    const list = experiences
      .map(
        (exp, i) =>
          `${i + 1}. ${exp.title} at ${exp.company} (${exp.startDate} – ${exp.isCurrent ? "Present" : exp.endDate}): ${parseJsonArray(exp.responsibilities)[0] || ""}`
      )
      .join("\n");
    return `Here is Shahariyas's work experience so far:\n${list}\nWant me to dive deeper into any of these roles?`;
  }

  // 3. Technical Skills
  if (
    q.includes("skill") ||
    q.includes("stack") ||
    q.includes("tech") ||
    q.includes("python") ||
    q.includes("django") ||
    q.includes("react") ||
    q.includes("next") ||
    q.includes("database") ||
    q.includes("framework")
  ) {
    const skillsSummary = skillCategories
      .slice(0, 5)
      .map(
        (cat) =>
          `• ${cat.name}: ${(cat.skills || []).map((s: any) => s.name).join(", ")}`
      )
      .join("\n");
    return `Shahariyas works across AI engineering, full-stack development, and data pipelines! Here's a quick snapshot:\n${skillsSummary}`;
  }

  // 4. Projects
  if (
    q.includes("project") ||
    q.includes("built") ||
    q.includes("resumeat") ||
    q.includes("saas") ||
    q.includes("ecommerce") ||
    q.includes("dams") ||
    q.includes("app") ||
    q.includes("portfolio")
  ) {
    const projList = projects
      .map(
        (p, i) =>
          `${i + 1}. ${p.title}: ${p.description} (Built with ${parseJsonArray(p.techStack).slice(0, 5).join(", ")})`
      )
      .join("\n");
    return `He's built some really practical systems! Here are his top projects:\n${projList}`;
  }

  // 5. Contact & WhatsApp & Hire
  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("phone") ||
    q.includes("whatsapp") ||
    q.includes("hire") ||
    q.includes("call") ||
    q.includes("reach") ||
    q.includes("dubai") ||
    q.includes("available")
  ) {
    return `He's currently in ${profile.location} and available immediately! You can reach him right away by email at ${profile.email} or message him directly on WhatsApp at ${profile.phone}.`;
  }

  // 6. Resume
  if (
    q.includes("resume") ||
    q.includes("cv") ||
    q.includes("download") ||
    q.includes("pdf")
  ) {
    return `Sure! You can download Shahariyas's latest resume PDF right below — it covers his AI automation work, ResumeAt SaaS project, and full-stack experience.`;
  }

  // 7. Education
  if (
    q.includes("education") ||
    q.includes("degree") ||
    q.includes("college") ||
    q.includes("university") ||
    q.includes("gpa") ||
    q.includes("study")
  ) {
    const eduList = education
      .map(
        (e) =>
          `${e.degree} from ${e.institution} (${e.startDate} – ${e.endDate}${e.gpa ? `, CGPA: ${e.gpa}` : ""})`
      )
      .join("\n");
    return `Shahariyas earned his ${eduList}.`;
  }

  // 8. Automation / AI / n8n
  if (
    q.includes("automation") ||
    q.includes("bot") ||
    q.includes("n8n") ||
    q.includes("workflow") ||
    q.includes("symphony") ||
    q.includes("navya") ||
    q.includes("tdpcs") ||
    q.includes("ads") ||
    q.includes("agent") ||
    q.includes("rag") ||
    q.includes("llm")
  ) {
    return `Shahariyas has engineered production n8n architectures including: (1) a Competitor Meta Ads Audit & Google Slides/.pptx generator via Firecrawl, Apify & Multimodal Gemini; (2) Symphony's Insta-FB omnichannel voice/text bot with 12-RPM limits & Google Sheets lead scoring; (3) TDPCS's 28-node Supabase + WhatsApp booking lifecycle engine with 6 PM IST reminders & error triggers; and (4) Navya Bakers' 35+ node multi-agent commerce & Gemini cake photo visualizer bot!`;
  }

  // Default grounded response
  return `Shahariyas C is an AI Engineer, Full Stack Developer, and Data Engineer specializing in n8n workflows, LLMs & RAG, Python, Django, Next.js, and PostgreSQL. What would you like to explore first — his AI projects, work experience, or contact info?`;
}

/**
 * Detects context-appropriate UI action buttons
 */
function detectAction(
  query: string,
  reply: string,
  profile: any
): { type: "scroll" | "email" | "resume" | "call" | "link"; target?: string; label: string } | undefined {
  const combined = (query + " " + reply).toLowerCase();
  const qLower = query.toLowerCase();

  if (
    (qLower.includes("contact") || qLower.includes("hire") || qLower.includes("message") || qLower.includes("reach")) &&
    combined.includes("whatsapp")
  ) {
    const cleanPhone = (profile.phone || "").replace(/[^0-9]/g, "");
    return {
      type: "link",
      target: `https://wa.me/${cleanPhone}`,
      label: `Chat on WhatsApp (${profile.phone})`,
    };
  }

  if (
    qLower.includes("n8n") ||
    qLower.includes("workflow") ||
    qLower.includes("symphony") ||
    qLower.includes("navya") ||
    qLower.includes("tdpcs") ||
    qLower.includes("ads")
  ) {
    return {
      type: "scroll",
      target: "#n8n-workflows",
      label: "Inspect n8n Workflows",
    };
  }

  if (combined.includes("whatsapp")) {
    const cleanPhone = (profile.phone || "").replace(/[^0-9]/g, "");
    return {
      type: "link",
      target: `https://wa.me/${cleanPhone}`,
      label: `Chat on WhatsApp (${profile.phone})`,
    };
  }

  if (combined.includes("resume") || combined.includes("cv") || combined.includes("download")) {
    return {
      type: "resume",
      target: profile.resumeUrl || "/resume.pdf",
      label: "Download Resume PDF",
    };
  }

  if (combined.includes("resumeat") || combined.includes("project")) {
    return {
      type: "scroll",
      target: "#projects",
      label: "View Featured Projects",
    };
  }

  if (combined.includes("experience") || combined.includes("intellijohn") || combined.includes("luminar")) {
    return {
      type: "scroll",
      target: "#experience",
      label: "View Work Experience",
    };
  }

  if (combined.includes("skill") || combined.includes("stack")) {
    return {
      type: "scroll",
      target: "#skills",
      label: "Inspect Skills Matrix",
    };
  }

  if (combined.includes("contact") || combined.includes("hire") || combined.includes("email")) {
    return {
      type: "scroll",
      target: "#contact",
      label: "Get in Touch with Shahariyas",
    };
  }

  if (combined.includes("education") || combined.includes("degree") || combined.includes("b.tech")) {
    return {
      type: "scroll",
      target: "#education",
      label: "View Education",
    };
  }

  return undefined;
}
