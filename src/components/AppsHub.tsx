"use client";

import { useState, useEffect } from "react";

interface AppInfo {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: "app" | "tool" | "service";
  ports: { frontend?: number; backend?: number };
  techStack: string[];
  features: string[];
  github?: string;
  gradient: string;
  status: "checking" | "online" | "offline";
  localUrl?: string;
  tailscaleUrl?: string;
}

const APPS: AppInfo[] = [
  {
    id: "wealthowl",
    name: "WealthOwl",
    icon: "🦉",
    description: "Finansal Varlık Takip Platformu — Kripto, BIST100, Altın/Gümüş, Döviz kurları",
    category: "app",
    ports: { frontend: 3000, backend: 3001 },
    techStack: ["React", "TypeScript", "TailwindCSS", "Express", "Binance API", "Yahoo Finance"],
    features: [
      "Kripto: Binance API ile gerçek zamanlı fiyatlar",
      "Borsa: BIST100 endeksi & Türk hisseleri (Yahoo Finance)",
      "Emtia: Altın & Gümüş takibi",
      "Döviz: USD/TRY, EUR/TRY, GBP/TRY kurları",
      "Portföy yönetimi & PnL hesaplama",
      "Fiyat alarm sistemi & Telegram bildirimleri",
    ],
    github: "https://github.com/mertpasacukur/cryptoowl",
    gradient: "from-amber-500 to-orange-600",
    status: "checking",
    localUrl: "http://localhost:3000",
    tailscaleUrl: "http://100.105.37.85:3000",
  },
  {
    id: "taskowl",
    name: "TaskOwl",
    icon: "🦉",
    description: "İş takip uygulaması — gruplar, öncelikler, deadline'lar, cross-platform",
    category: "app",
    ports: { frontend: 5173, backend: 3002 },
    techStack: ["React", "TypeScript", "TailwindCSS", "Express", "SQLite"],
    features: [
      "Task CRUD + gruplar/kategoriler",
      "Öncelik seviyeleri (low/medium/high/urgent)",
      "Deadline takibi & uyarılar",
      "Telegram bildirimleri",
      "Cross-platform (Mac + Windows + Mobil)",
    ],
    github: "https://github.com/mertpasacukur/taskowl",
    gradient: "from-cyan-500 to-blue-600",
    status: "checking",
    localUrl: "http://localhost:5173",
    tailscaleUrl: "http://100.105.37.85:5173",
  },
  {
    id: "alfredcontrol",
    name: "AlfredControl",
    icon: "🎩",
    description: "Mission Control Dashboard — Activity Feed, Calendar, Search, AI Models",
    category: "app",
    ports: { frontend: 3003 },
    github: "https://github.com/mertpasacukur/alfredcontrol",
    techStack: ["NextJS 16", "Convex", "TypeScript", "TailwindCSS"],
    features: [
      "Activity Feed — tüm aksiyonları takip",
      "Calendar — zamanlanmış görevler",
      "Global Search — hafıza & doküman arama",
      "AI Models — model yönetimi & durumu",
      "Apps Hub — tüm uygulamalara merkezi erişim",
    ],
    gradient: "from-indigo-500 to-purple-600",
    status: "online",
    localUrl: "http://localhost:3003",
    tailscaleUrl: "http://100.105.37.85:3003",
  },
  {
    id: "openclaw",
    name: "OpenClaw Gateway",
    icon: "🦞",
    description: "Alfred'in çalıştığı motor — Telegram bot, heartbeat, cron, hafıza sistemi",
    category: "service",
    ports: {},
    techStack: ["Node.js", "Claude Opus 4.6", "Telegram Bot API"],
    features: [
      "Claude Opus 4.6 (1M context)",
      "Telegram entegrasyonu",
      "7/24 Heartbeat sistemi",
      "Cron job yönetimi",
      "Kalıcı hafıza (MEMORY.md)",
      "Edge TTS (Türkçe Ahmet sesi)",
    ],
    gradient: "from-rose-500 to-pink-600",
    status: "online",
  },
  {
    id: "codex",
    name: "OpenAI Codex CLI",
    icon: "🤖",
    description: "Terminal tabanlı AI coding asistanı — GPT-5.3 modeli ile güçlü kod üretimi",
    category: "tool",
    ports: {},
    techStack: ["Node.js", "GPT-5.3 Codex", "Terminal CLI"],
    features: [
      "Terminal-based CLI",
      "Sandbox code execution",
      "Multi-file editing",
      "Code review & refactoring",
      "Git integration",
    ],
    gradient: "from-emerald-500 to-green-600",
    status: "online",
  },
  {
    id: "tailscale",
    name: "Tailscale VPN",
    icon: "🌐",
    description: "Uzaktan erişim VPN — tüm uygulamalara dışarıdan güvenli erişim",
    category: "service",
    ports: {},
    techStack: ["WireGuard", "Tailscale"],
    features: [
      "Mac Mini IP: 100.105.37.85",
      "Tüm uygulamalara uzaktan erişim",
      "Güvenli tünel (WireGuard tabanlı)",
      "Mobil cihazlardan erişim",
    ],
    gradient: "from-sky-500 to-blue-600",
    status: "online",
  },
];

export function AppsHub() {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [appStatuses, setAppStatuses] = useState<Record<string, "checking" | "online" | "offline">>({});
  const [filter, setFilter] = useState<"all" | "app" | "tool" | "service">("all");

  // Check app health on mount
  useEffect(() => {
    const checkHealth = async () => {
      const statuses: Record<string, "checking" | "online" | "offline"> = {};
      
      for (const app of APPS) {
        if (app.localUrl) {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 3000);
            const resp = await fetch(app.localUrl, { 
              mode: "no-cors", 
              signal: controller.signal 
            });
            clearTimeout(timeout);
            statuses[app.id] = "online";
          } catch {
            statuses[app.id] = "offline";
          }
        } else {
          statuses[app.id] = app.status as "online" | "offline";
        }
      }
      
      setAppStatuses(statuses);
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const categories = [
    { value: "all" as const, label: "Tümü", icon: "🌍", count: APPS.length },
    { value: "app" as const, label: "Uygulamalar", icon: "📱", count: APPS.filter(a => a.category === "app").length },
    { value: "tool" as const, label: "Araçlar", icon: "🔧", count: APPS.filter(a => a.category === "tool").length },
    { value: "service" as const, label: "Servisler", icon: "⚙️", count: APPS.filter(a => a.category === "service").length },
  ];

  const filteredApps = APPS.filter(app => filter === "all" || app.category === filter);

  const onlineCount = Object.values(appStatuses).filter(s => s === "online").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span>🚀</span>
          Apps Hub
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e]">
            {onlineCount}/{APPS.length} aktif
          </span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={`px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 transition-all border ${
              filter === cat.value
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/25"
                : "bg-[#12121a] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a]"
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
            <span className="text-xs opacity-70">({cat.count})</span>
          </button>
        ))}
      </div>

      {/* Quick Launch Bar */}
      <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e]">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
          ⚡ Hızlı Erişim
        </h3>
        <div className="flex flex-wrap gap-3">
          {APPS.filter(a => a.localUrl).map((app) => (
            <a
              key={app.id}
              href={app.localUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-indigo-500/50 transition-all group"
            >
              <span className="text-xl">{app.icon}</span>
              <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
                {app.name}
              </span>
              <span className={`w-2 h-2 rounded-full ${
                appStatuses[app.id] === "online" ? "bg-emerald-500" : 
                appStatuses[app.id] === "offline" ? "bg-red-500" : 
                "bg-amber-500 animate-pulse"
              }`}></span>
            </a>
          ))}
        </div>
      </div>

      {/* Apps Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredApps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            status={appStatuses[app.id] || app.status}
            isExpanded={selectedApp === app.id}
            onToggle={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
          />
        ))}
      </div>

      {/* Ecosystem Summary */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-10 rounded-2xl blur-xl"></div>
        <div className="relative bg-[#12121a] rounded-2xl p-8 border border-[#1e1e2e]">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">🏗️</span>
            Ekosistem Özeti
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">{APPS.length}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Toplam</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-400 mb-1">{onlineCount}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Aktif</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-400 mb-1">3</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Web App</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400 mb-1">5</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Port</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400 mb-1">~9K</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Satır Kod</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppCard({
  app,
  status,
  isExpanded,
  onToggle,
}: {
  app: AppInfo;
  status: "checking" | "online" | "offline";
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const statusColors = {
    online: "bg-emerald-500",
    offline: "bg-red-500",
    checking: "bg-amber-500 animate-pulse",
  };

  const categoryLabels = {
    app: { text: "Uygulama", style: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
    tool: { text: "Araç", style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    service: { text: "Servis", style: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  };

  return (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-r ${app.gradient} opacity-0 group-hover:opacity-10 rounded-2xl blur-xl transition-opacity duration-500`}></div>
      
      <div className={`relative bg-[#12121a] rounded-2xl border transition-all duration-300 h-full flex flex-col ${
        isExpanded ? "border-indigo-500/50" : "border-[#1e1e2e] hover:border-[#2a2a3a]"
      }`}>
        {/* Header */}
        <div className="p-5 cursor-pointer" onClick={onToggle}>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${app.gradient} flex items-center justify-center text-2xl shadow-lg`}>
                {app.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{app.name}</h3>
                  <span className={`w-2 h-2 rounded-full ${statusColors[status]}`}></span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryLabels[app.category].style}`}>
                  {categoryLabels[app.category].text}
                </span>
              </div>
            </div>
            <svg
              className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">{app.description}</p>
        </div>

        {/* Expanded */}
        {isExpanded && (
          <div className="px-5 pb-5 border-t border-[#1e1e2e] pt-4 space-y-4 flex-1">
            {/* Tech Stack */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Tech Stack</h4>
              <div className="flex flex-wrap gap-2">
                {app.techStack.map((tech) => (
                  <span key={tech} className="text-xs bg-[#1a1a25] text-gray-300 px-3 py-1.5 rounded-lg border border-[#2a2a3a]">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Features */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Özellikler</h4>
              <ul className="text-sm text-gray-300 space-y-1.5">
                {app.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Ports */}
            {(app.ports.frontend || app.ports.backend) && (
              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Portlar</h4>
                <div className="flex gap-3">
                  {app.ports.frontend && (
                    <span className="text-xs bg-indigo-500/10 text-indigo-400 px-3 py-1.5 rounded-lg border border-indigo-500/20">
                      Frontend: {app.ports.frontend}
                    </span>
                  )}
                  {app.ports.backend && (
                    <span className="text-xs bg-purple-500/10 text-purple-400 px-3 py-1.5 rounded-lg border border-purple-500/20">
                      Backend: {app.ports.backend}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Links */}
            <div className="flex flex-wrap gap-3 pt-2">
              {app.localUrl && (
                <a
                  href={app.localUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:opacity-90 transition-opacity"
                >
                  <span>🖥️</span> Aç (Local)
                </a>
              )}
              {app.tailscaleUrl && (
                <a
                  href={app.tailscaleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm px-4 py-2 bg-[#1a1a25] text-gray-300 rounded-xl border border-[#2a2a3a] hover:border-indigo-500/50 transition-all"
                >
                  <span>🌐</span> Aç (Tailscale)
                </a>
              )}
              {app.github && (
                <a
                  href={app.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm px-4 py-2 bg-[#1a1a25] text-gray-300 rounded-xl border border-[#2a2a3a] hover:border-[#3a3a4a] transition-all"
                >
                  <span>📦</span> GitHub
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
