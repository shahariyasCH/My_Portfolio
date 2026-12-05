"use client";

import React, { useState } from "react";
import {
  Workflow,
  Webhook,
  Bot,
  Sparkles,
  CalendarClock,
  ShoppingBag,
  BarChart3,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Cpu,
} from "lucide-react";
import Card3D from "./Card3D";

interface WorkflowStage {
  step: string;
  nodeName: string;
  detail: string;
}

interface N8nWorkflowItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  trigger: string;
  nodeCount: string;
  accent: string;
  badgeStyle: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
  pipelineFlow: string[];
  stages: WorkflowStage[];
  engineeringHighlights: string[];
  techStack: string[];
}

const N8N_WORKFLOWS: N8nWorkflowItem[] = [
  {
    id: "ads-analysis",
    title: "Competitor Meta Ads Audit & Slide Deck Generator",
    subtitle: "WhatsApp-Triggered Multimodal Ad Intelligence Pipeline",
    badge: "Marketing AI • Multimodal",
    trigger: "POST Webhook (/ads-analysis)",
    nodeCount: "19 Nodes",
    accent: "from-indigo-600 via-blue-600 to-sky-500",
    badgeStyle: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: BarChart3,
    summary:
      "Turns a single WhatsApp command ('analyze' + brand URL + Facebook Ads Library URL) into a full agency-grade competitor creative audit exported as a Google Slides / PowerPoint (.pptx) deck and delivered straight back on WhatsApp in 1–2 minutes.",
    pipelineFlow: [
      "WAAU Webhook",
      "Parse & Switch",
      "Instant Ack",
      "Firecrawl Brand Scrape",
      "Apify Meta Ads (20)",
      "Media Download & Dedupe",
      "Gemini Multimodal Audit",
      "Google Slides Batch API",
      "Drive Share → WhatsApp .pptx",
    ],
    stages: [
      {
        step: "01",
        nodeName: "waau_webhook → parse_trigger → route_action",
        detail:
          "Receives WhatsApp POST payloads, extracts website and Facebook Ads Library URLs via regex, and routes across 'run', 'instruct' (format guide), or 'ignore' branches.",
      },
      {
        step: "02",
        nodeName: "build_ack_reply → respond_ack",
        detail:
          "Responds immediately to the webhook so the user gets instant confirmation ('Analyzing... 1-2 minutes') before heavy scraping and LLM calls execute asynchronously.",
      },
      {
        step: "03",
        nodeName: "scrape_brand_website (Firecrawl API v2)",
        detail:
          "Scrapes the competitor's website in markdown and branding formats to extract target audience, brand tone, and positioning context.",
      },
      {
        step: "04",
        nodeName: "scrape_meta_ads_library (Apify) → extract_primary_media",
        detail:
          "Runs the Facebook Ads Library Scraper actor (up to 20 ads) and resolves primary video/image URLs across Video, Carousel, DCO, and DPA snapshot formats.",
      },
      {
        step: "05",
        nodeName: "download_media_file → aggregate_media",
        detail:
          "Downloads binary ad creatives, base64-encodes them for Gemini inline media input, and deduplicates identical assets using lightweight length/chunk fingerprints.",
      },
      {
        step: "06",
        nodeName: "build_gemini_prompt → analyze_meta_ads → parse_audit_json",
        detail:
          "Feeds ad copy + all deduplicated creative images/videos into Gemini structured JSON mode to produce executive overview, creative mix, visual assessment, messaging breakdown, strengths, weaknesses, per-ad callouts, and a priority action plan.",
      },
      {
        step: "07",
        nodeName: "create_presentation → build_slides_requests → batch_update_slides",
        detail:
          "Dynamically constructs Google Slides API batchUpdate requests: title slide, insight section slides, 3-column priority action table, side-by-side notable ad breakdown slides (image + critique), and 5-column scraped creative gallery grids.",
      },
      {
        step: "08",
        nodeName: "share_drive_file → build_direct_link → send_result_whatsapp",
        detail:
          "Sets Google Drive reader permissions, generates a direct /export/pptx download link, and sends the finished Competitor_Ad_Analysis.pptx document directly to the requester's WhatsApp.",
      },
    ],
    engineeringHighlights: [
      "Asynchronous webhook-first acknowledgement pattern prevents HTTP timeouts during 1–2 min multi-source scraping.",
      "Custom binary fingerprint deduplication avoids redundant multimodal tokens in Gemini.",
      "Programmatic Google Slides geometry layout builds multi-page decks with tables & visual grids.",
    ],
    techStack: [
      "n8n",
      "Firecrawl v2",
      "Apify Meta Ads Scraper",
      "Gemini Multimodal",
      "Google Slides API",
      "Google Drive API",
      "WhatsApp Business API",
    ],
  },
  {
    id: "symphony-insta-fb",
    title: "Symphony Insta-FB Omnichannel AI & Lead Profiler",
    subtitle: "Voice & Text Social DM Sales Agent with Sliding RPM Guard & CRM Scoring",
    badge: "Omnichannel AI • Voice + CRM",
    trigger: "POST Webhook (/symphonyinstafb)",
    nodeCount: "16 Nodes",
    accent: "from-violet-600 via-purple-600 to-fuchsia-500",
    badgeStyle: "bg-violet-50 text-violet-700 border-violet-200",
    icon: MessageSquare,
    summary:
      "Production Instagram & Facebook DM assistant for Symphony Furniture that handles both text and multi-format voice notes, enforces 5s deduplication and 12-RPM sliding rate limits, replies in the customer's exact language, and asynchronously scores buying intent into Google Sheets.",
    pipelineFlow: [
      "Insta/FB Webhook",
      "5s Static Dedupe",
      "12-RPM Rate Guard",
      "Voice or Text Router",
      "MediaFX MP3 Transcode",
      "Gemini Voice/Text Agent",
      "Instant DM Reply",
      "Async Lead Profiler → Sheets CRM",
    ],
    stages: [
      {
        step: "01",
        nodeName: "Deduplication ($getWorkflowStaticData)",
        detail:
          "Builds a 5-second bucketed key from phone/UID + message or audio URL UUID tail to eliminate duplicate webhook retries while still allowing genuine repeated greetings.",
      },
      {
        step: "02",
        nodeName: "RPM Guard + Context Builder → RPM Safe?",
        detail:
          "Maintains a rolling 60-second request timestamp window capped at 12 RPM, injects strict anti-hallucination company/catalog prompts, detects buying intent keywords, and handles traffic spikes via Respond B — RPM Limit.",
      },
      {
        step: "03",
        nodeName: "Voice Branch: Download Audio → Convert to MP3 (MediaFX) → Gemini Agent (Voice)",
        detail:
          "Detects .oga/.ogg/.aac/.wav/.mp3/.m4a/.opus/.amr voice notes, downloads binary audio, transcodes to MP3 via MediaFX, and lets Gemini natively understand spoken Malayalam, Manglish, English, Tamil, Hindi, Kannada, or Telugu and reply in the exact same language.",
      },
      {
        step: "04",
        nodeName: "Text Branch: Gemini Agent (Text) + 12-Turn History",
        detail:
          "Preserves per-user rolling 12-message conversation memory in workflow static data with retryOnFail (2 tries, 5s backoff) and graceful fallback error responses.",
      },
      {
        step: "05",
        nodeName: "Lead Trigger Check → Lead Profiler → Google Sheets API",
        detail:
          "Runs after sending the webhook reply: merges existing Google Sheets lead history with the latest 6 exchanges via Gemini JSON extraction to output Hot (8–10), Warm (5–7), Cold (1–4), or Needs Human lead scores without discarding prior product interests.",
      },
    ],
    engineeringHighlights: [
      "Non-blocking post-reply lead profiling keeps customer DM response latency ultra-fast.",
      "Native voice-to-Gemini pipeline avoids double-latency transcription hops and supports 7 regional/English languages.",
      "Zero-hallucination guardrails prevent inventing product prices or unofficial policies.",
    ],
    techStack: [
      "n8n",
      "Gemini 3.1 Flash Lite",
      "MediaFX Audio",
      "Google Sheets API",
      "Instagram / Facebook DM",
      "Rate Limiting",
    ],
  },
  {
    id: "tdpcs-booking",
    title: "TDPCS WhatsApp Appointment Booking & Lifecycle Engine",
    subtitle: "Member Verification, Event-Driven Alerts, Cron Maintenance & Self-Healing Monitoring",
    badge: "Enterprise Ops • Supabase + Cron",
    trigger: "2 Webhooks + 2 Cron Schedules + Error Trigger",
    nodeCount: "28 Nodes",
    accent: "from-emerald-600 via-teal-600 to-cyan-500",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CalendarClock,
    summary:
      "End-to-end appointment automation system for Thrissur District Police Co-operative Society: verifies members by PEN ID against a live Google Sheet, issues expiring Supabase booking links over interactive WhatsApp CTA buttons, dispatches dual customer/branch lifecycle alerts, runs daily database RPC maintenance, and sends 6 PM IST reminders.",
    pipelineFlow: [
      "WhatsApp Entry",
      "PEN Regex Extract",
      "Member Sheet CSV Match",
      "Supabase booking_links",
      "Interactive CTA Link",
      "Supabase Booking Events",
      "Dual Customer & Admin Templates",
      "Daily Cleanup + 6 PM Reminders + Error Alerts",
    ],
    stages: [
      {
        step: "01",
        nodeName: "WhatsApp Entry → Parse WA Message → Extract PEN → Has PEN?",
        detail:
          "Normalizes incoming WhatsApp payloads and extracts 1–7 digit member PEN numbers; prompts first-time users automatically if no valid PEN is detected.",
      },
      {
        step: "02",
        nodeName: "Fetch Member Sheet → Match PEN → Create booking_links row (Supabase)",
        detail:
          "Parses live Google Sheets CSV member data with custom quote-safe CSV parser, verifies membership, and inserts a time-bound Supabase booking_links row (2h expiry for booking, 24h for manage/reschedule).",
      },
      {
        step: "03",
        nodeName: "Build Link Message → Send WA Link (Interactive CTA)",
        detail:
          "Dispatches a Meta WhatsApp interactive cta_url button ('Book Appointment' or 'My Bookings') directly to the verified member.",
      },
      {
        step: "04",
        nodeName: "Booking Events (Supabase) → Route by Event (5 Lifecycle States)",
        detail:
          "Listens for Supabase database webhooks across booked, rescheduled, cancelled, time_changed, and no_show events; dynamically injects loan-specific rules (sureties' signatures, Emergency Loan pay-slip notes) and sends dual alerts to the customer, branch, and admin WhatsApp templates (member_booking_notification).",
      },
      {
        step: "05",
        nodeName: "Cleanup Schedule (02:00 IST) & Reminders Schedule (Hourly → 6 PM IST)",
        detail:
          "At 2 AM IST daily: purges expired booking_links, calls Supabase RPC auto_generate_open_days (60 days ahead), and runs purge_old_records_4months. At 6 PM IST: fetches next-day unreminded bookings, sends tdpcs_appointment_reminder WhatsApp templates, confirms queue_id delivery, and updates reminder_sent = true.",
      },
      {
        step: "06",
        nodeName: "Error Alert Trigger → Format error alert → Send Error to Admin WA",
        detail:
          "Global error handler captures any workflow/node exception and immediately notifies the admin phone over WhatsApp for 24/7 operational visibility.",
      },
    ],
    engineeringHighlights: [
      "Deterministic WhatsApp Meta template messaging with multi-admin fan-out and loan product mapping.",
      "Automated Supabase RPC scheduling keeps rolling 60-day booking calendars populated and compliant with 4-month retention.",
      "Dedicated Error Trigger pipeline guarantees zero silent failures.",
    ],
    techStack: [
      "n8n",
      "Supabase & RPC",
      "WhatsApp Business API",
      "Google Sheets CSV",
      "IST Cron Scheduling",
      "Error Trigger Alerts",
    ],
  },
  {
    id: "navya-bakers",
    title: "Navya Bakers AI Commerce, Live Catalog & Cake Visualizer Bot",
    subtitle: "Multi-Agent LangChain Router, Fuzzy Price Engine, 50+ Branch Directory & AI Image Gen",
    badge: "Multi-Agent • Vision + Commerce",
    trigger: "POST Webhook (/navya-bot) + 15-Min Catalog Sync",
    nodeCount: "35+ Nodes",
    accent: "from-amber-500 via-orange-500 to-rose-500",
    badgeStyle: "bg-amber-50 text-amber-800 border-amber-200",
    icon: ShoppingBag,
    summary:
      "Flagship 3-agent WhatsApp commerce platform for Navya Bakers (50+ Kerala outlets). Combines Gemini 2.5 Flash multilingual voice transcription, live 15-min sub-workflow catalog caching, custom Levenshtein fuzzy SKU matching, 5-language translation, unlisted-item branch escalation, and AI cake photo visualization using Gemini Image Preview + Cloudinary.",
    pipelineFlow: [
      "Webhook & Dedupe",
      "Gemini 2.5 Voice Transcription",
      "LangChain Router Agent",
      "15-Min Live Catalog Sync",
      "Fuzzy SKU / Price Matcher",
      "5-Lang Translator",
      "Directory & Branch Escalation Agent",
      "Gemini Cake Visualizer → Cloudinary → WA",
    ],
    stages: [
      {
        step: "01",
        nodeName: "Input Processor (Gemini 2.5 Flash Voice + Image State)",
        detail:
          "Handles text, customer image uploads, and voice notes; calls Gemini 2.5 Flash to transcribe Malayalam, Tamil, Hindi, Kannada, Telugu, Manglish, and English voice messages accurately into native scripts while tracking session cake/image state.",
      },
      {
        step: "02",
        nodeName: "Router Catalog Text → AI Agent (LangChain) → Dynamic Switch",
        detail:
          "Uses live store product categories synced every 15 minutes via Execute Workflow sub-workflow (with 45-min stale cache protection) to emit deterministic route codes: FULL_CATALOGUE, OPEN_CAKE/SNACKS/COOKIES/SWEETS/ONAM_CATALOG, OPEN_CATEGORY:<name>, PRODUCT_PRICE, or GENERAL_REPLY.",
      },
      {
        step: "03",
        nodeName: "Match Product (Custom Levenshtein Fuzzy Engine) → Send Product Card",
        detail:
          "Tokenizes customer queries, merges compound words ('soan papdi' → 'soanpapdi'), scores typo tolerance via edit distance ('katil' → 'Katli'), and dispatches live INR prices, stock flags, and interactive WhatsApp product/list cards.",
      },
      {
        step: "04",
        nodeName: "AI Agent1 (Branch Directory & Unlisted Product Escalation)",
        detail:
          "Answers across 50+ branches in Ernakulam, Thrissur, Kottayam, and Idukki fully translated into the customer's script; remembers unlisted product requests across turns via Window Buffer Memory and fires branch_notify WhatsApp templates once location is given.",
      },
      {
        step: "05",
        nodeName: "AI Agent2 (Cake Photo Visualizer) → Gemini Image Preview → Cloudinary",
        detail:
          "Validates current-turn photo upload + cake choice (White Cream, Cream, Black Forest) via custom LangChain Tool nodes, calls gemini-3.1-flash-image-preview to composite the customer's photo onto the top surface of the cake, uploads output to Cloudinary, and sends the rendered preview image back on WhatsApp.",
      },
    ],
    engineeringHighlights: [
      "Multi-agent separation (Intent Router Agent, Branch/Info Agent, Image Visualization Agent) eliminates prompt bloat and hallucinations.",
      "Custom Levenshtein + token-rarity scoring handles messy Manglish/spelling mistakes before hitting LLM fallbacks.",
      "Scheduled 15-minute catalog sync keeps WhatsApp interactive product cards accurate with zero manual updates.",
    ],
    techStack: [
      "n8n LangChain",
      "Gemini 2.5 & 3.1 Image",
      "Window Buffer Memory",
      "Cloudinary API",
      "Sub-Workflows",
      "WhatsApp Commerce",
    ],
  },
];

export default function N8nWorkflowsShowcase() {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "ads-analysis": true,
    "symphony-insta-fb": true,
    "tdpcs-booking": true,
    "navya-bakers": true,
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const askAboutWorkflow = (title: string) => {
    window.dispatchEvent(
      new CustomEvent("open-shahariyas-assistant", {
        detail: {
          query: `Explain in detail how Shahariyas built the "${title}" n8n automation workflow.`,
        },
      })
    );
  };

  const visibleWorkflows =
    selectedFilter === "all"
      ? N8N_WORKFLOWS
      : N8N_WORKFLOWS.filter((w) => w.id === selectedFilter);

  return (
    <section
      id="n8n-workflows"
      className="py-20 sm:py-24 border-b border-slate-200/70 relative bg-gradient-to-b from-white via-slate-50/60 to-white"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 text-xs font-semibold text-indigo-700 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100">
              <Workflow className="w-3.5 h-3.5 text-indigo-600" />
              <span>Production n8n Systems</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Featured n8n Automation Workflows
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Real production n8n architectures engineered with multi-agent Gemini reasoning, WhatsApp Business APIs, Supabase RPCs, scraping pipelines, and self-healing error alerts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-2xs self-start md:self-auto">
            <Cpu className="w-3.5 h-3.5 text-indigo-600" />
            <span>4 Live Systems • 95+ Nodes</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedFilter("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              selectedFilter === "all"
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-slate-900"
            }`}
          >
            All Workflows ({N8N_WORKFLOWS.length})
          </button>
          {N8N_WORKFLOWS.map((wf) => (
            <button
              key={wf.id}
              onClick={() => setSelectedFilter(wf.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                selectedFilter === wf.id
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-slate-900"
              }`}
            >
              {wf.title.split(" ").slice(0, 3).join(" ")}
            </button>
          ))}
        </div>

        {/* Detailed Workflow Cards */}
        <div className="space-y-8">
          {visibleWorkflows.map((wf) => {
            const Icon = wf.icon;
            const isExpanded = !!expandedIds[wf.id];

            return (
              <Card3D key={wf.id} intensity={3} className="rounded-3xl">
                <div className="ai-glass-card rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
                  {/* Top Gradient Accent */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${wf.accent}`}
                  />

                  {/* Card Header */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${wf.accent} text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${wf.badgeStyle}`}
                          >
                            {wf.badge}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {wf.nodeCount}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                          {wf.title}
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-indigo-700">
                          {wf.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl">
                        <Webhook className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{wf.trigger}</span>
                      </span>
                    </div>
                  </div>

                  {/* Executive Summary */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {wf.summary}
                  </p>

                  {/* End-to-End Node Pipeline Flow */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Node Execution Flow</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80">
                      {wf.pipelineFlow.map((node, idx) => (
                        <React.Fragment key={node}>
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 text-[11px] font-semibold shadow-2xs">
                            {node}
                          </span>
                          {idx < wf.pipelineFlow.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Toggle Detailed Breakdown */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => toggleExpand(wf.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          <span>Hide Detailed Node Architecture ({wf.stages.length} Stages)</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          <span>Show Detailed Node Architecture ({wf.stages.length} Stages)</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => askAboutWorkflow(wf.title)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-700 transition-colors cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Ask AI about this workflow</span>
                    </button>
                  </div>

                  {/* Expanded Step-by-Step Automation Details */}
                  {isExpanded && (
                    <div className="space-y-5 pt-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {wf.stages.map((st) => (
                          <div
                            key={st.step}
                            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[10px] font-bold">
                                STEP {st.step}
                              </span>
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {st.nodeName}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {st.detail}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Engineering Highlights */}
                      <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                        <div className="text-[11px] font-mono font-semibold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Production Engineering Highlights</span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {wf.engineeringHighlights.map((hl) => (
                            <li key={hl} className="flex items-start gap-2">
                              <Sparkles className="w-3 h-3 text-indigo-500 mt-1 shrink-0" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Tech Stack Footer */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                    {wf.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-slate-100/90 border border-slate-200/80 text-slate-700 text-xs font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Card3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
