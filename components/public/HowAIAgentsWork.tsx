"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Brain,
  Database,
  Wrench,
  ShieldCheck,
  Send,
  Play,
  Pause,
  Sparkles,
  Terminal,
  MessageSquare,
  Workflow,
  Zap,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Card3D from "./Card3D";

interface AgentStep {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  glow: string;
  badge: string;
  tools: string[];
}

interface AgentScenario {
  id: string;
  label: string;
  triggerLabel: string;
  logs: {
    step: number;
    tag: string;
    message: string;
    latency: string;
  }[];
  outcome: string;
}

const AGENT_STEPS: AgentStep[] = [
  {
    id: 0,
    code: "01",
    title: "Perception & Trigger",
    subtitle: "Captures user prompt, WhatsApp webhook, or scheduled event payload.",
    icon: MessageSquare,
    color: "from-indigo-600 to-blue-500",
    glow: "shadow-indigo-500/25 border-indigo-400",
    badge: "Input Layer",
    tools: ["WhatsApp API", "Webhooks", "REST"],
  },
  {
    id: 1,
    code: "02",
    title: "RAG & Vector Memory",
    subtitle: "Queries embeddings & PostgreSQL context for grounded domain facts.",
    icon: Database,
    color: "from-sky-500 to-cyan-500",
    glow: "shadow-sky-500/25 border-sky-400",
    badge: "Context Fetch",
    tools: ["Embeddings", "RAG", "PostgreSQL"],
  },
  {
    id: 2,
    code: "03",
    title: "LLM Reasoning & Plan",
    subtitle: "Decomposes goal into structured steps and selects optimal tools.",
    icon: Brain,
    color: "from-violet-600 to-purple-500",
    glow: "shadow-violet-500/25 border-violet-400",
    badge: "Cognitive Core",
    tools: ["OpenAI", "Gemini", "LangGraph"],
  },
  {
    id: 3,
    code: "04",
    title: "Autonomous Tool Calling",
    subtitle: "Executes n8n workflows, API calls, Python transforms & DB writes.",
    icon: Wrench,
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/25 border-amber-400",
    badge: "Action Execution",
    tools: ["n8n", "GraphQL", "OAuth 2.0"],
  },
  {
    id: 4,
    code: "05",
    title: "Guardrails & Recovery",
    subtitle: "Validates JSON schema, handles exceptions, retries & queue backoff.",
    icon: ShieldCheck,
    color: "from-emerald-500 to-teal-500",
    glow: "shadow-emerald-500/25 border-emerald-400",
    badge: "Reliability",
    tools: ["Structured JSON", "Retry Queue", "RBAC"],
  },
  {
    id: 5,
    code: "06",
    title: "Grounded Response",
    subtitle: "Delivers verified answer, logs analytics, and syncs CRM leads 24/7.",
    icon: Send,
    color: "from-blue-600 to-indigo-600",
    glow: "shadow-blue-500/25 border-blue-400",
    badge: "Delivery",
    tools: ["CRM Sync", "200+ Leads", "Live Reply"],
  },
];

const SCENARIOS: AgentScenario[] = [
  {
    id: "whatsapp-lead",
    label: "WhatsApp Lead Agent (n8n)",
    triggerLabel: 'Incoming WhatsApp: "Need pricing & booking for AI automation"',
    logs: [
      { step: 0, tag: "PERCEIVE", message: "Webhook received from WhatsApp Business API (+971...)", latency: "14ms" },
      { step: 1, tag: "MEMORY", message: "Fetched client history & service catalog from PostgreSQL RAG store", latency: "48ms" },
      { step: 2, tag: "REASON", message: "Intent = Qualified Lead -> Plan: [qualify_budget, book_slot, sync_crm]", latency: "210ms" },
      { step: 3, tag: "TOOL_CALL", message: "n8n workflow triggered -> Calendar API + CRM lead created via OAuth 2.0", latency: "165ms" },
      { step: 4, tag: "VERIFY", message: "Schema validated & fallback queue clear (0 exceptions)", latency: "19ms" },
      { step: 5, tag: "DISPATCH", message: "Sent personalized booking link + captured lead #204", latency: "32ms" },
    ],
    outcome: "Lead captured & booked automatically in < 0.5s",
  },
  {
    id: "rag-assistant",
    label: "RAG Knowledge Agent",
    triggerLabel: 'User Query: "What happens if an API rate limit fails in production?"',
    logs: [
      { step: 0, tag: "PERCEIVE", message: "Normalized query & sanitized session tokens (JWT verified)", latency: "9ms" },
      { step: 1, tag: "RETRIEVE", message: "Cosine similarity top-5 chunks matched in vector index (score 0.94)", latency: "56ms" },
      { step: 2, tag: "REASON", message: "Gemini + LangChain grounding prompt assembled with strict citations", latency: "185ms" },
      { step: 3, tag: "TOOL_CALL", message: "Checked live workflow health metrics via REST telemetry endpoint", latency: "74ms" },
      { step: 4, tag: "VERIFY", message: "Anti-hallucination guardrail passed: 100% grounded in source docs", latency: "22ms" },
      { step: 5, tag: "DISPATCH", message: "Streamed accurate troubleshooting steps to user UI", latency: "28ms" },
    ],
    outcome: "Zero-hallucination answer delivered with live telemetry",
  },
  {
    id: "data-pipeline",
    label: "Data & Scraping Agent",
    triggerLabel: 'Cron Trigger: "Sync multi-source vendor feeds into warehouse"',
    logs: [
      { step: 0, tag: "TRIGGER", message: "24/7 n8n scheduler started batch job #842", latency: "11ms" },
      { step: 1, tag: "SCHEMA", message: "Loaded target PostgreSQL / Prisma ORM table constraints", latency: "34ms" },
      { step: 2, tag: "REASON", message: "AI parser mapped unstructured HTML fields into strict JSON schema", latency: "240ms" },
      { step: 3, tag: "TOOL_CALL", message: "Python scraper & GraphQL batch upsert executed across 1,200 rows", latency: "310ms" },
      { step: 4, tag: "RECOVER", message: "1 transient 429 retried with exponential backoff -> succeeded", latency: "85ms" },
      { step: 5, tag: "COMPLETE", message: "PostgreSQL warehouse updated & Slack summary dispatched", latency: "25ms" },
    ],
    outcome: "1,200 records normalized & loaded with auto-recovery",
  },
];

export default function HowAIAgentsWork() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [scenarioIdx, setScenarioIdx] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % AGENT_STEPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const currentScenario = SCENARIOS[scenarioIdx];
  const currentStepData = AGENT_STEPS[activeStep];
  const currentLog = currentScenario.logs[activeStep];

  return (
    <section
      id="ai-agents"
      className="py-20 sm:py-24 border-b border-slate-200/70 relative overflow-hidden bg-gradient-to-b from-slate-50/70 via-white to-indigo-50/25"
    >
      {/* Background 3D grid glow */}
      <div className="absolute inset-0 ai-dot-pattern opacity-60 pointer-events-none" />
      <div className="absolute -top-24 right-1/4 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none animate-pulse-aura" />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-8 space-y-10 z-10">
        {/* Header & Scenario Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 text-xs font-semibold text-indigo-700 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100">
              <Workflow className="w-3.5 h-3.5 text-indigo-600" />
              <span>Autonomous Architecture</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              How AI Agents Work
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Watch how my agentic workflows perceive requests, retrieve RAG memory, reason with LLMs, call n8n/API tools, and self-recover in real time.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 shadow-2xs transition-all cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Pause Flow</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Play Flow</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Scenario Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {SCENARIOS.map((sc, idx) => {
            const selected = idx === scenarioIdx;
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setScenarioIdx(idx);
                  setActiveStep(0);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                  selected
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white/90 text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-slate-900"
                }`}
              >
                <Zap className={`w-3.5 h-3.5 ${selected ? "text-amber-400" : "text-indigo-500"}`} />
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>

        {/* 3D Animated 6-Node Pipeline Grid */}
        <div className="relative" style={{ perspective: "1400px" }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AGENT_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeStep;
              const isPassed = idx < activeStep;

              return (
                <Card3D key={step.id} intensity={8} className="rounded-3xl">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveStep(idx);
                      setIsPlaying(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setActiveStep(idx);
                        setIsPlaying(false);
                      }
                    }}
                    style={{
                      transform: isActive ? "translateZ(20px)" : "translateZ(0px)",
                      transition: "all 350ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    className={`relative rounded-3xl p-5 border text-left cursor-pointer h-full flex flex-col justify-between backdrop-blur-md transition-all duration-300 ${
                      isActive
                        ? `bg-white ${step.glow} shadow-xl ring-2 ring-indigo-500/20`
                        : isPassed
                        ? "bg-white/90 border-emerald-200/80 shadow-xs"
                        : "bg-white/75 border-slate-200/80 hover:border-indigo-200 shadow-2xs"
                    }`}
                  >
                    {/* Animated Traveling Energy Border Bar when active */}
                    {isActive && (
                      <motion.div
                        layoutId="active-agent-bar"
                        className={`absolute top-0 left-6 right-6 h-1 rounded-b-full bg-gradient-to-r ${step.color}`}
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      />
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br ${step.color} shadow-sm transition-transform duration-300 ${
                              isActive ? "scale-110" : ""
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                              Stage {step.code} • {step.badge}
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">
                              {step.title}
                            </h3>
                          </div>
                        </div>

                        {isActive ? (
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600" />
                          </span>
                        ) : isPassed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {step.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {step.tools.map((tool) => (
                        <span
                          key={tool}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border ${
                            isActive
                              ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                          }`}
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </Card3D>
              );
            })}
          </div>
        </div>

        {/* Live Animated Agent Thought & Execution Stream */}
        <Card3D intensity={5} className="rounded-3xl">
          <div className="rounded-3xl bg-slate-900 text-slate-100 border border-slate-800 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.45)] overflow-hidden">
            {/* Terminal Top Bar */}
            <div className="px-5 py-3 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300 ml-1">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" />
                  <span>agent-runtime-trace</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {currentScenario.triggerLabel}
                </span>
              </div>
            </div>

            {/* Animated Progress Signal Beam */}
            <div className="h-1 w-full bg-slate-800 relative overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${currentStepData.color}`}
                animate={{ width: `${((activeStep + 1) / AGENT_STEPS.length) * 100}%` }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            </div>

            {/* Live Steps Trace */}
            <div className="p-5 sm:p-6 space-y-3 font-mono text-xs">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentScenario.id}-${activeStep}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="px-2 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-bold text-[11px] shrink-0">
                      [{currentLog.tag}]
                    </span>
                    <span className="text-slate-100 leading-relaxed">
                      {currentLog.message}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-400 shrink-0 self-end sm:self-center">
                    ⚡ {currentLog.latency}
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* Step Dot Indicator & Outcome */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span>Loop Progress:</span>
                  <div className="flex items-center gap-1.5">
                    {AGENT_STEPS.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setActiveStep(idx);
                          setIsPlaying(false);
                        }}
                        aria-label={`Jump to stage ${s.code}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === activeStep
                            ? "w-6 bg-sky-400"
                            : idx < activeStep
                            ? "w-2 bg-emerald-400"
                            : "w-2 bg-slate-700 hover:bg-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{currentScenario.outcome}</span>
                </div>
              </div>
            </div>
          </div>
        </Card3D>
      </div>
    </section>
  );
}
