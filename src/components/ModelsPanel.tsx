"use client";

import { useState } from "react";

interface AIModel {
  id: string;
  name: string;
  version: string;
  provider: string;
  icon: string;
  status: "online" | "offline";
  description: string;
  capabilities: string[];
  useCases: string[];
  gradient: string;
}

const AI_MODELS: AIModel[] = [
  {
    id: "claude-opus",
    name: "Claude Opus",
    version: "4.6",
    provider: "Anthropic",
    icon: "🎩",
    status: "online",
    description: "Alfred'in ana beyni. Otonom çalışma, 1M context window, derin reasoning.",
    capabilities: [
      "1M token context window",
      "Max Subscription (Token Auth)",
      "Kalıcı hafıza (MEMORY.md)",
      "7/24 Heartbeat sistemi",
      "Telegram entegrasyonu",
      "Proaktif otonom çalışma",
    ],
    useCases: [
      "Günlük konuşma & planlama",
      "Karmaşık analiz & reasoning",
      "Otonom görevler & heartbeat",
      "Proje yönetimi & coding",
      "Araştırma & strateji",
    ],
    gradient: "from-purple-500 to-indigo-600",
  },
  {
    id: "gpt-codex",
    name: "GPT Codex",
    version: "5.3",
    provider: "OpenAI",
    icon: "🤖",
    status: "online",
    description: "Yoğun coding görevleri için. Hızlı ve güçlü kod üretimi.",
    capabilities: [
      "Terminal-based CLI",
      "Sandbox execution",
      "Code review",
      "Multi-file editing",
      "Git integration",
    ],
    useCases: [
      "Yoğun coding sessions",
      "Refactoring",
      "Bug fixing",
      "Feature geliştirme",
    ],
    gradient: "from-emerald-500 to-green-600",
  },
];

export function ModelsPanel() {
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">🧠 AI Modelleri</h2>
        <span className="text-sm text-gray-500 bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e]">
          {AI_MODELS.filter((m) => m.status === "online").length}/{AI_MODELS.length} aktif
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {AI_MODELS.map((model) => (
          <ModelCard
            key={model.id}
            model={model}
            isExpanded={selectedModel === model.id}
            onToggle={() =>
              setSelectedModel(selectedModel === model.id ? null : model.id)
            }
          />
        ))}
      </div>

      {/* Arsenal Summary */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-10 rounded-2xl blur-xl"></div>
        <div className="relative bg-[#12121a] rounded-2xl p-8 border border-[#1e1e2e]">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">⚔️</span>
            Arsenal Özeti
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">2</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">AI Model</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-400 mb-1">2</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Aktif</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-purple-400 mb-1">Opus 4.6</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Ana Beyin</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-400 mb-1">GPT 5.3</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Coding Beyin</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModelCard({
  model,
  isExpanded,
  onToggle,
}: {
  model: AIModel;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative group">
      {/* Glow */}
      <div className={`absolute inset-0 bg-gradient-to-r ${model.gradient} opacity-0 group-hover:opacity-10 rounded-2xl blur-xl transition-opacity duration-500`}></div>
      
      <div
        className={`relative bg-[#12121a] rounded-2xl border transition-all duration-300 ${
          isExpanded ? "border-indigo-500/50" : "border-[#1e1e2e] hover:border-[#2a2a3a]"
        }`}
      >
        {/* Header */}
        <div
          className="p-5 cursor-pointer"
          onClick={onToggle}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${model.gradient} flex items-center justify-center text-2xl shadow-lg`}
              >
                {model.icon}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-white text-lg">{model.name}</h3>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      model.status === "online" ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  ></span>
                </div>
                <div className="text-sm text-gray-500">
                  v{model.version} · {model.provider}
                </div>
              </div>
            </div>
            <svg
              className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${
                isExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
          <p className="mt-3 text-sm text-gray-400">{model.description}</p>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="px-5 pb-5 border-t border-[#1e1e2e] pt-5 space-y-5">
            {/* Capabilities */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Yetenekler
              </h4>
              <div className="flex flex-wrap gap-2">
                {model.capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="text-xs bg-[#1a1a25] text-gray-300 px-3 py-1.5 rounded-lg border border-[#2a2a3a]"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* Use Cases */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Kullanım Alanları
              </h4>
              <ul className="text-sm text-gray-300 space-y-2">
                {model.useCases.map((uc) => (
                  <li key={uc} className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {uc}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
