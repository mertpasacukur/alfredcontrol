"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useMemo } from "react";

interface Memory {
  _id: string;
  source: string;
  path?: string;
  title: string;
  content: string;
  tags?: string[];
  timestamp: number;
}

// Simple regex-based markdown renderer
function renderMarkdown(text: string): string {
  let html = text;
  
  // Escape HTML
  html = html.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  
  // Code blocks (```)
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_match, _lang, code) => {
    return `<pre class="bg-[#0d0d15] border border-[#1e1e2e] rounded-xl p-4 my-3 overflow-x-auto"><code class="text-sm text-emerald-400">${code.trim()}</code></pre>`;
  });
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-[#1a1a25] text-indigo-400 px-1.5 py-0.5 rounded text-sm">$1</code>');
  
  // Headings
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-white mt-6 mb-2">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-white mt-6 mb-3">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-white mt-6 mb-3">$1</h1>');
  
  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong class="text-white"><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em class="text-gray-300">$1</em>');
  
  // Unordered lists
  html = html.replace(/^[-*] (.+)$/gm, '<li class="text-gray-400 ml-4 list-disc">$1</li>');
  
  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="text-gray-400 ml-4 list-decimal">$1</li>');
  
  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr class="border-[#1e1e2e] my-4" />');
  
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:text-indigo-300 underline">$1</a>');
  
  // Line breaks (but not inside pre/code blocks)
  html = html.replace(/\n/g, "<br/>");
  
  // Clean up multiple line breaks
  html = html.replace(/(<br\/>){3,}/g, "<br/><br/>");
  
  return html;
}

export function MemoryViewer() {
  const memories = useQuery(api.memories.listAll);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<string | null>(null);

  // Group memories by source
  const grouped = useMemo(() => {
    if (!memories) return {};
    const groups: Record<string, Memory[]> = {};
    memories.forEach((m) => {
      const source = m.source || "unknown";
      if (!groups[source]) groups[source] = [];
      groups[source].push(m as Memory);
    });
    return groups;
  }, [memories]);

  const sources = useMemo(() => Object.keys(grouped).sort(), [grouped]);

  const filteredMemories = useMemo(() => {
    if (!memories) return [];
    if (sourceFilter) return grouped[sourceFilter] || [];
    return memories as Memory[];
  }, [memories, sourceFilter, grouped]);

  const selectedMemory = useMemo(() => {
    if (!selectedId || !memories) return null;
    return (memories as Memory[]).find((m) => m._id === selectedId) || null;
  }, [selectedId, memories]);

  if (!memories) {
    return <LoadingState />;
  }

  if (memories.length === 0) {
    return <EmptyState />;
  }

  const sourceIcons: Record<string, string> = {
    memory_file: "📝",
    conversation: "💬",
    document: "📄",
    unknown: "📋",
  };

  return (
    <div className="space-y-4">
      {/* Source Filter Bar */}
      <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span>📖</span> Memory Viewer
          </h2>
          <span className="text-sm text-gray-500">
            {memories.length} kayıt • {sources.length} kaynak
          </span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setSourceFilter(null); setSelectedId(null); }}
            className={`px-3 py-2 rounded-xl text-sm flex items-center gap-2 transition-all border ${
              !sourceFilter
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/25"
                : "bg-[#0d0d15] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a]"
            }`}
          >
            <span>🌐</span> Tümü
            <span className="text-xs opacity-70">({memories.length})</span>
          </button>
          {sources.map((source) => (
            <button
              key={source}
              onClick={() => { setSourceFilter(source); setSelectedId(null); }}
              className={`px-3 py-2 rounded-xl text-sm flex items-center gap-2 transition-all border ${
                sourceFilter === source
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/25"
                  : "bg-[#0d0d15] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a]"
              }`}
            >
              <span>{sourceIcons[source] || "📋"}</span>
              <span>{source}</span>
              <span className="text-xs opacity-70">({grouped[source].length})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Layout: Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sidebar — Memory List */}
        <div className="lg:col-span-1 bg-[#12121a] rounded-2xl border border-[#1e1e2e] overflow-hidden">
          <div className="p-4 border-b border-[#1e1e2e]">
            <h3 className="text-sm font-semibold text-gray-400">Dosya Listesi</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {filteredMemories.map((memory) => {
              const isSelected = selectedId === memory._id;
              const date = new Date(memory.timestamp).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
              });
              return (
                <button
                  key={memory._id}
                  onClick={() => setSelectedId(memory._id)}
                  className={`w-full text-left px-4 py-3 border-b border-[#1e1e2e] transition-all ${
                    isSelected
                      ? "bg-indigo-500/10 border-l-2 border-l-indigo-500"
                      : "hover:bg-[#1a1a25]"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm">{sourceIcons[memory.source] || "📋"}</span>
                    <span className={`text-sm font-medium truncate ${isSelected ? "text-indigo-400" : "text-gray-300"}`}>
                      {memory.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <span>{memory.source}</span>
                    <span>•</span>
                    <span>{date}</span>
                    {memory.path && (
                      <>
                        <span>•</span>
                        <span className="truncate font-mono">{memory.path}</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 bg-[#12121a] rounded-2xl border border-[#1e1e2e] overflow-hidden">
          {selectedMemory ? (
            <div>
              {/* Content Header */}
              <div className="p-5 border-b border-[#1e1e2e]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-white">{selectedMemory.title}</h3>
                  <span className="text-xs px-3 py-1 rounded-full bg-[#1a1a25] text-gray-400 border border-[#2a2a3a]">
                    {selectedMemory.source}
                  </span>
                </div>
                {selectedMemory.path && (
                  <div className="text-xs text-gray-600 font-mono bg-[#0d0d15] px-3 py-1.5 rounded-lg inline-block mb-2">
                    {selectedMemory.path}
                  </div>
                )}
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>📅 {new Date(selectedMemory.timestamp).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                  <span>•</span>
                  <span>{selectedMemory.content.length} karakter</span>
                </div>
                {selectedMemory.tags && selectedMemory.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedMemory.tags.map((tag, i) => (
                      <span key={i} className="text-xs px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {/* Content Body */}
              <div
                className="p-5 prose-invert max-h-[400px] overflow-y-auto text-sm text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(selectedMemory.content) }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px] text-gray-600">
              <div className="text-center">
                <span className="text-5xl mb-4 block">📖</span>
                <p className="text-gray-500">Görüntülemek için sol taraftan bir kayıt seçin</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-1 bg-[#12121a] rounded-2xl border border-[#1e1e2e] animate-pulse p-4 space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-12 bg-[#1a1a25] rounded-lg" />
        ))}
      </div>
      <div className="lg:col-span-2 bg-[#12121a] rounded-2xl border border-[#1e1e2e] animate-pulse p-5">
        <div className="h-6 bg-[#1a1a25] rounded-lg w-1/3 mb-4" />
        <div className="h-4 bg-[#1a1a25] rounded-lg w-full mb-2" />
        <div className="h-4 bg-[#1a1a25] rounded-lg w-2/3 mb-2" />
        <div className="h-4 bg-[#1a1a25] rounded-lg w-3/4" />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-[#12121a] rounded-2xl p-16 border border-[#1e1e2e] text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
        <span className="text-5xl">📖</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-3">Henüz hafıza kaydı yok</h3>
      <p className="text-gray-500 max-w-md mx-auto">
        OpenClaw hafıza dosyaları ve konuşma kayıtları burada görünecek.
        Memories tablosuna veri eklendiğinde otomatik olarak listelenecek.
      </p>
    </div>
  );
}
