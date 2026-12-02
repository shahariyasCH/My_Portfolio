"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Download,
  Mail,
  Check,
  Copy,
  MapPin,
  Briefcase,
  Layers,
  Sparkles,
  Bot,
  Mic,
  Cpu,
  Database,
  Code2,
} from "lucide-react";
import Hero3DCanvas from "./Hero3DCanvas";
import Card3D from "./Card3D";

interface HeroProps {
  name?: string;
  title?: string;
  headline?: string;
  statement?: string;
  availabilityStatus?: string;
  resumeUrl?: string;
  skillsList?: string[];
  email?: string;
  location?: string;
}

const LIVELY_ROLES = [
  {
    label: "AI Engineer",
    short: "AI Engineer",
    gradient: "from-indigo-600 via-violet-600 to-sky-500",
    pillBg: "bg-indigo-50 border-indigo-200 text-indigo-700",
    icon: Bot,
  },
  {
    label: "Full Stack Developer",
    short: "Full Stack Developer",
    gradient: "from-sky-600 via-cyan-500 to-indigo-600",
    pillBg: "bg-sky-50 border-sky-200 text-sky-700",
    icon: Code2,
  },
  {
    label: "Data Engineer",
    short: "Data Engineer",
    gradient: "from-violet-600 via-fuchsia-500 to-indigo-600",
    pillBg: "bg-violet-50 border-violet-200 text-violet-700",
    icon: Database,
  },
];

export default function Hero({
  name = "Shahariyas C",
  title = "AI Engineer | Full Stack Developer | Data Engineer",
  headline = "Full Stack Developer and AI Automation Developer with 2+ years of experience building secure web applications and AI-powered automation.",
  statement = "Delivered 50+ n8n workflows for 20+ clients, plus AI agents and chatbots built on OpenAI, Gemini and WhatsApp Business API. Experienced in agentic AI, RAG, Django, Node.js, React.js, Next.js, PostgreSQL and Docker.",
  availabilityStatus = "Immediate Joiner | Open to relocation",
  resumeUrl = "/resume.pdf",
  email = "shahariyaschatheri10@gmail.com",
  location = "Dubai, UAE",
}: HeroProps) {
  const [copied, setCopied] = useState(false);

  // Lively typewriter animation state for AI Engineer | Full Stack Developer | Data Engineer
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(LIVELY_ROLES[0].label);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = LIVELY_ROLES[roleIndex].label;
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayedText.length < currentRole.length) {
      timeout = setTimeout(() => {
        setDisplayedText(currentRole.slice(0, displayedText.length + 1));
      }, 65);
    } else if (!isDeleting && displayedText.length === currentRole.length) {
      timeout = setTimeout(() => {
        setIsDeleting(true);
      }, 1700);
    } else if (isDeleting && displayedText.length > 0) {
      timeout = setTimeout(() => {
        setDisplayedText(currentRole.slice(0, displayedText.length - 1));
      }, 36);
    } else if (isDeleting && displayedText.length === 0) {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % LIVELY_ROLES.length);
    }

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, roleIndex]);

  const activeRole = LIVELY_ROLES[roleIndex];

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const openAssistantWithQuery = (query: string) => {
    window.dispatchEvent(
      new CustomEvent("open-shahariyas-assistant", {
        detail: { query },
      })
    );
  };

  return (
    <section className="relative pt-32 pb-16 sm:pt-36 sm:pb-24 overflow-hidden border-b border-slate-200/70">
      {/* Interactive 3D Neural Mesh & Particle Sphere Canvas */}
      <Hero3DCanvas />

      {/* Background Subtle AI Aurora Mesh */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[400px] bg-gradient-to-r from-indigo-400/12 via-sky-400/10 to-violet-400/12 rounded-full blur-3xl animate-pulse-aura" />
        <div className="absolute top-1/3 -right-20 w-80 h-80 bg-cyan-400/8 rounded-full blur-3xl animate-float-slow" />
      </div>

      <div className="relative max-w-5xl mx-auto px-5 sm:px-8 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Lively Role Title, 3D Badges & Voice Prompts */}
          <div className="lg:col-span-7 space-y-6">
            {/* AI Status Badge */}
            <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/90 text-xs text-slate-800 font-medium shadow-xs backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{availabilityStatus}</span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1 text-slate-600">
                <MapPin className="w-3 h-3 text-slate-400" />
                {location}
              </span>
            </div>

            {/* Main Headline + Lively Animated Title */}
            <div className="space-y-3.5">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Hi, I'm{" "}
                <span className="ai-gradient-text">
                  {name}
                </span>
                .
              </h1>

              {/* Lively Animated Role Typewriter */}
              <div className="min-h-[38px] sm:min-h-[44px] flex items-center flex-wrap gap-2">
                <span className="text-lg sm:text-2xl font-bold text-slate-700">I architect as an</span>
                <span
                  className={`inline-flex items-center text-xl sm:text-2xl lg:text-[26px] font-extrabold bg-gradient-to-r ${activeRole.gradient} bg-clip-text text-transparent tracking-tight`}
                >
                  {displayedText}
                  <span
                    className="inline-block w-[3px] h-6 sm:h-7 ml-1 rounded-full bg-indigo-600 animate-pulse"
                    aria-hidden="true"
                  />
                </span>
              </div>

              {/* Interactive 3D Role Pills */}
              <div className="flex flex-wrap gap-2 pt-0.5" style={{ perspective: "900px" }}>
                {LIVELY_ROLES.map((role, idx) => {
                  const Icon = role.icon;
                  const isActive = idx === roleIndex;
                  return (
                    <button
                      key={role.label}
                      type="button"
                      onClick={() => {
                        setRoleIndex(idx);
                        setDisplayedText(role.label);
                        setIsDeleting(false);
                      }}
                      style={{
                        transform: isActive
                          ? "translateZ(18px) translateY(-2px) scale(1.04)"
                          : "translateZ(0px) scale(1)",
                        transition: "all 320ms cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer backdrop-blur-md ${
                        isActive
                          ? `${role.pillBg} shadow-md shadow-indigo-500/15 ring-2 ring-indigo-500/20`
                          : "bg-white/85 border-slate-200/80 text-slate-600 hover:border-indigo-200 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isActive ? "animate-bounce" : ""}`} />
                      <span>{role.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="sr-only">{title}</p>
            </div>

            {/* Core Narrative */}
            <div className="space-y-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl bg-white/55 backdrop-blur-xs rounded-2xl p-3 -mx-3 sm:bg-transparent sm:p-0 sm:mx-0">
              <p className="text-slate-800 font-normal">
                {headline}
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                {statement}
              </p>
            </div>

            {/* AI Assistant Quick Interactive Voice Prompts */}
            <div className="pt-1 space-y-2">
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Ask Shahariyas Assistant directly:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => openAssistantWithQuery("Tell me about your experience at IntelliJohn Labs and Luminar Techno Lab")}
                  className="ai-pill px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:text-indigo-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-indigo-500" />
                  <span>"Tell me about your experience"</span>
                </button>
                <button
                  onClick={() => openAssistantWithQuery("What is your AI automation, LLM, and data engineering tech stack?")}
                  className="ai-pill px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:text-indigo-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5 text-sky-500" />
                  <span>"What is your tech stack?"</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xs cursor-pointer hover:-translate-y-0.5"
              >
                <span>View Projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              {/* Open Voice Assistant Button */}
              <button
                onClick={() => openAssistantWithQuery("")}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-50 to-sky-50 text-indigo-700 hover:from-indigo-100 hover:to-sky-100 border border-indigo-200/80 transition-all shadow-xs cursor-pointer hover:-translate-y-0.5"
              >
                <Mic className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                <span>Talk to AI Assistant</span>
              </button>

              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Resume</span>
              </a>

              {/* 1-Click Copy Email */}
              <button
                onClick={handleCopyEmail}
                className="inline-flex items-center space-x-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Copy email to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-semibold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Glassmorphic Snapshot Card */}
          <div className="lg:col-span-5">
            <Card3D intensity={11} className="rounded-3xl">
              <div className="ai-glass-card rounded-3xl p-6 sm:p-7 space-y-5 relative overflow-hidden shadow-[0_24px_48px_-12px_rgba(79,70,229,0.16)]">
                {/* Subtle top rainbow accent border */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-violet-500" />

                {/* 3D Floating Orbital Core Accent & Professional Portrait */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100" style={{ transform: "translateZ(20px)" }}>
                  <div className="flex items-center space-x-3.5">
                    <div className="relative shrink-0">
                      <div className="w-14 h-14 rounded-2xl p-[2px] bg-gradient-to-tr from-indigo-600 via-sky-500 to-violet-500 shadow-md shadow-indigo-500/20">
                        <img
                          src="/photo.jpg"
                          alt={name}
                          className="w-full h-full rounded-[14px] object-cover object-top bg-slate-100"
                        />
                      </div>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs"
                        title="Available for hire"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 leading-tight">{name}</div>
                      <div className="text-[11px] font-medium text-indigo-700 mt-0.5">
                        AI • Full Stack • Data Engineer
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        <span>Engineering Profile</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative w-6 h-6 flex items-center justify-center shrink-0" title="3D Interactive Card">
                    <div className="absolute inset-0 rounded-full border border-indigo-400/50 animate-spin" style={{ animationDuration: "6s" }} />
                    <div className="absolute inset-1 rounded-full border border-sky-400/60 animate-spin" style={{ animationDuration: "4s", animationDirection: "reverse" }} />
                    <div className="w-2 h-2 rounded-full bg-indigo-600" />
                  </div>
                </div>

                {/* Current Roles */}
                <div className="space-y-3.5" style={{ transform: "translateZ(26px)" }}>
                  <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 flex items-start space-x-3 shadow-2xs hover:border-indigo-200 transition-colors">
                    <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-indigo-600 shadow-2xs mt-0.5">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="text-xs space-y-0.5">
                      <div className="font-bold text-slate-900">
                        Lead AI Automation Developer
                      </div>
                      <div className="text-slate-600 font-medium">IntelliJohn Labs • Remote</div>
                      <div className="text-[11px] text-slate-400 font-mono">Sep 2025 – Present</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 flex items-start space-x-3 shadow-2xs hover:border-sky-200 transition-colors">
                    <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-sky-600 shadow-2xs mt-0.5">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div className="text-xs space-y-0.5">
                      <div className="font-bold text-slate-900">
                        Full Stack Developer
                      </div>
                      <div className="text-slate-600 font-medium">Luminar Techno Lab • Kochi</div>
                      <div className="text-[11px] text-slate-400 font-mono">Aug 2024 – Jun 2025</div>
                    </div>
                  </div>
                </div>

                {/* Tech Stack Chips */}
                <div className="pt-2 border-t border-slate-100 space-y-2" style={{ transform: "translateZ(18px)" }}>
                  <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                    Core Technologies
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["n8n", "AI Agents", "RAG & LLMs", "Python", "Django", "React.js", "Next.js", "PostgreSQL", "Docker"].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/90 text-slate-700 text-xs font-medium shadow-2xs"
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Direct email display */}
                <div className="pt-2 text-[12px] font-mono text-slate-500 truncate flex items-center gap-1.5" style={{ transform: "translateZ(12px)" }}>
                  <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span className="truncate">{email}</span>
                </div>
              </div>
            </Card3D>
          </div>
        </div>
      </div>
    </section>
  );
}
