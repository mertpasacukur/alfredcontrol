"use client";

import { useState } from "react";

interface Insight {
  id: string;
  source: "twitter" | "youtube" | "article";
  author: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  actionItems?: string[];
  originalUrl: string;
  date: string;
  category: "openclaw" | "ai-tools" | "productivity" | "coding" | "models";
  priority: "high" | "medium" | "low";
  implemented?: boolean;
}

const INSIGHTS: Insight[] = [
  {
    id: "1",
    source: "twitter",
    author: "Alex Finn",
    title: "OpenClaw için 3 Kritik Araç",
    summary: "Alex Finn, OpenClaw kullanıcılarının mutlaka inşa etmesi gereken 3 araç önerdi: Activity Feed, Calendar ve Global Search. Bu araçlar workflow'u süper güçlendirir.",
    keyTakeaways: [
      "Activity Feed: OpenClaw'un yaptığı HER ŞEYİ takip et - token israfını önle",
      "Calendar: Zamanlanmış görevleri görselleştir - istenmeyen task'ları iptal et",
      "Global Search: Tüm hafıza, doküman ve konuşmalarda arama yap",
    ],
    actionItems: [
      "NextJS + Convex + Codex stack kullan",
      "Mission Control dashboard oluştur",
    ],
    originalUrl: "https://twitter.com/AlexFinn/status/2019816560190521563",
    date: "2026-02-06",
    category: "openclaw",
    priority: "high",
    implemented: true,
  },
  {
    id: "2",
    source: "twitter",
    author: "Alex Finn",
    title: "Codex ile AI Coding",
    summary: "Alex Finn, coding işleri için OpenAI Codex CLI'yi öneriyor. NextJS + Convex projelerinde Codex kullanarak hızlı geliştirme yapılabilir.",
    keyTakeaways: [
      "Codex CLI terminal-based çalışır",
      "GPT-5.3 modeli ile güçlü kod üretimi",
      "Claude ile birlikte kullanılabilir - farklı güçlü yanlar",
    ],
    actionItems: [
      "Codex CLI kur (brew install --cask codex)",
      "ChatGPT hesabıyla login ol",
      "Coding görevlerinde Codex'i kullan",
    ],
    originalUrl: "https://twitter.com/AlexFinn",
    date: "2026-02-06",
    category: "ai-tools",
    priority: "high",
    implemented: true,
  },
];

const FOLLOWED_SOURCES = [
  {
    name: "Alex Finn",
    platform: "Twitter",
    url: "https://x.com/AlexFinn",
    avatar: "🧑‍💻",
    description: "Vibe coding uzmanı, Claude Code master",
    followers: "392K",
  },
  {
    name: "Alex Finn",
    platform: "YouTube",
    url: "https://youtube.com/@alexfinnofficial",
    avatar: "🎬",
    description: "AI araçları ve OpenClaw tutorialları",
    followers: "—",
  },
];

export function AIInsights() {
  const [filter, setFilter] = useState<string>("all");
  const [showImplemented, setShowImplemented] = useState(true);

  const filteredInsights = INSIGHTS.filter((insight) => {
    if (filter !== "all" && insight.category !== filter) return false;
    if (!showImplemented && insight.implemented) return false;
    return true;
  });

  const categories = [
    { value: "all", label: "Tümü", icon: "📚" },
    { value: "openclaw", label: "OpenClaw", icon: "🦞" },
    { value: "ai-tools", label: "AI Araçları", icon: "🤖" },
    { value: "productivity", label: "Verimlilik", icon: "⚡" },
    { value: "coding", label: "Coding", icon: "💻" },
    { value: "models", label: "Modeller", icon: "🧠" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span>💡</span>
          AI Insights
        </h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={showImplemented}
              onChange={(e) => setShowImplemented(e.target.checked)}
              className="rounded border-gray-600 bg-[#1a1a25] text-indigo-500 focus:ring-indigo-500"
            />
            Uygulananları göster
          </label>
        </div>
      </div>

      {/* Followed Sources */}
      <div className="bg-[#12121a] rounded-2xl p-6 border border-[#1e1e2e]">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
          📡 Takip Edilen Kaynaklar
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {FOLLOWED_SOURCES.map((source, i) => (
            <a
              key={i}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-indigo-500/50 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl">
                {source.avatar}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{source.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#1a1a25] text-gray-400">
                    {source.platform}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{source.description}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-400">{source.followers}</div>
                <div className="text-xs text-indigo-400 group-hover:underline">Aç →</div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={`px-4 py-2 rounded-xl text-sm flex items-center gap-2 transition-all border ${
              filter === cat.value
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent"
                : "bg-[#12121a] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a]"
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <div className="bg-[#12121a] rounded-2xl p-12 border border-[#1e1e2e] text-center">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-white mb-2">Henüz insight yok</h3>
            <p className="text-gray-500">Bu kategoride henüz kayıtlı bilgi yok.</p>
          </div>
        ) : (
          filteredInsights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))
        )}
      </div>

      {/* Add Insight CTA */}
      <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl p-6 border border-indigo-500/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-2xl">
            ➕
          </div>
          <div>
            <h3 className="font-semibold text-white mb-2">Yeni Insight Ekle</h3>
            <p className="text-sm text-gray-400 mb-3">
              Alex Finn veya başka kaynaklardan önemli bir içerik gördüğünde, linkini Alfred'e gönder. 
              Ben içeriği analiz edip buraya ekleyeceğim.
            </p>
            <p className="text-xs text-indigo-400">
              💬 "Alfred, şu tweet'i analiz et: [link]"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const [expanded, setExpanded] = useState(false);

  const sourceIcons = {
    twitter: "🐦",
    youtube: "📺",
    article: "📰",
  };

  const priorityStyles = {
    high: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    low: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  return (
    <div className={`bg-[#12121a] rounded-2xl border transition-all ${
      insight.implemented 
        ? "border-emerald-500/30" 
        : "border-[#1e1e2e] hover:border-[#2a2a3a]"
    }`}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1a1a25] flex items-center justify-center text-2xl">
              {sourceIcons[insight.source]}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-white">{insight.title}</span>
                {insight.implemented && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    ✓ Uygulandı
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span>{insight.author}</span>
                <span>•</span>
                <span>{insight.date}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityStyles[insight.priority]}`}>
                  {insight.priority === "high" ? "Önemli" : insight.priority === "medium" ? "Orta" : "Düşük"}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <svg
              className={`w-5 h-5 transition-transform ${expanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <p className="mt-3 text-sm text-gray-400">{insight.summary}</p>
      </div>

      {expanded && (
        <div className="px-5 pb-5 border-t border-[#1e1e2e] pt-4 space-y-4">
          {/* Key Takeaways */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
              🎯 Önemli Noktalar
            </h4>
            <ul className="space-y-2">
              {insight.keyTakeaways.map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"></span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Action Items */}
          {insight.actionItems && insight.actionItems.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                ✅ Yapılacaklar
              </h4>
              <ul className="space-y-2">
                {insight.actionItems.map((action, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                    <span className="text-emerald-400">→</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Original Link */}
          <a
            href={insight.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <span>Orijinal içeriği görüntüle</span>
            <span>→</span>
          </a>
        </div>
      )}
    </div>
  );
}
