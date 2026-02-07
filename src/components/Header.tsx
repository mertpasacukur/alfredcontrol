"use client";

import { useState, useEffect, useRef } from "react";

interface ModelStatus {
  name: string;
  version: string;
  provider: string;
  status: "online" | "offline" | "checking";
  icon: string;
  color: string;
}

interface QuickLink {
  name: string;
  icon: string;
  url: string;
  description: string;
}

const QUICK_LINKS: QuickLink[] = [
  { name: "WealthOwl", icon: "🦉", url: "http://localhost:3000", description: "Finansal Takip" },
  { name: "TaskOwl", icon: "🦉", url: "http://localhost:5173", description: "İş Takip" },
  { name: "Convex", icon: "⚡", url: "https://dashboard.convex.dev/d/calm-oyster-996", description: "Backend DB" },
  { name: "GitHub", icon: "📦", url: "https://github.com/mertpasacukur", description: "Repositories" },
];

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}s ${m}d ${s}sn`;
  if (m > 0) return `${m}d ${s}sn`;
  return `${s}sn`;
}

export function Header() {
  const [models] = useState<ModelStatus[]>([
    {
      name: "Claude Opus",
      version: "4.6",
      provider: "Anthropic",
      status: "online",
      icon: "🎩",
      color: "from-purple-500 to-indigo-600",
    },
    {
      name: "GPT Codex",
      version: "5.3",
      provider: "OpenAI",
      status: "online",
      icon: "🤖",
      color: "from-emerald-500 to-green-600",
    },
  ]);

  const [currentTime, setCurrentTime] = useState(new Date());
  const [uptime, setUptime] = useState(0);
  const [showQuickLinks, setShowQuickLinks] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setUptime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowQuickLinks(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="bg-[#0d0d15] border-b border-[#1e1e2e]">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg shadow-indigo-500/20">
              🎩
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">AlfredControl</h1>
              <p className="text-sm text-gray-500">Mission Control Dashboard</p>
            </div>
          </div>

          {/* Models Status */}
          <div className="hidden md:flex items-center gap-3">
            {models.map((model) => (
              <ModelBadge key={model.name} model={model} />
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Uptime */}
            <div className="hidden lg:flex items-center gap-2 text-xs bg-[#12121a] px-3 py-2 rounded-xl border border-[#1e1e2e] text-gray-500">
              <span>⏱️</span>
              <span className="font-mono">{formatUptime(uptime)}</span>
            </div>

            {/* Quick Launch */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowQuickLinks(!showQuickLinks)}
                className="flex items-center gap-2 text-sm px-4 py-2 bg-[#12121a] rounded-xl border border-[#1e1e2e] hover:border-indigo-500/50 transition-all text-gray-400 hover:text-white"
              >
                <span>⚡</span>
                <span className="hidden sm:inline">Quick Launch</span>
              </button>

              {showQuickLinks && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-[#12121a] rounded-2xl border border-[#1e1e2e] shadow-2xl shadow-black/50 z-50 overflow-hidden">
                  <div className="p-2">
                    {QUICK_LINKS.map((link) => (
                      <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setShowQuickLinks(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#1a1a25] transition-all group"
                      >
                        <span className="text-xl">{link.icon}</span>
                        <div>
                          <div className="text-sm font-medium text-white group-hover:text-indigo-400 transition-colors">
                            {link.name}
                          </div>
                          <div className="text-xs text-gray-500">{link.description}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live Clock */}
            <div className="hidden sm:block text-sm text-gray-400 font-mono bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e]">
              {currentTime.toLocaleTimeString("tr-TR", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </div>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 text-sm bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-emerald-400 font-medium">Active</span>
            </div>
          </div>
        </div>

        {/* Mobile Models Row */}
        <div className="md:hidden flex items-center gap-3 mt-4 pt-4 border-t border-[#1e1e2e] overflow-x-auto">
          {models.map((model) => (
            <ModelBadge key={model.name} model={model} compact />
          ))}
        </div>
      </div>
    </header>
  );
}

function ModelBadge({ model, compact = false }: { model: ModelStatus; compact?: boolean }) {
  const statusColors = {
    online: "bg-emerald-500",
    offline: "bg-red-500",
    checking: "bg-amber-500 animate-pulse",
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2 bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e] shrink-0">
        <span>{model.icon}</span>
        <span className="text-sm text-gray-300 font-medium">{model.name}</span>
        <span className={`w-2 h-2 rounded-full ${statusColors[model.status]}`}></span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-[#12121a] px-4 py-2.5 rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all">
      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${model.color} flex items-center justify-center text-lg`}>
        {model.icon}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">{model.name}</span>
          <span className={`w-2 h-2 rounded-full ${statusColors[model.status]}`}></span>
        </div>
        <div className="text-xs text-gray-500">
          v{model.version}
        </div>
      </div>
    </div>
  );
}
