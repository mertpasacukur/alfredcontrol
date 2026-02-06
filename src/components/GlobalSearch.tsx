"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string | undefined>(undefined);
  
  const searchResults = useQuery(
    api.memories.search, 
    query.length >= 2 ? { query, source: sourceFilter, limit: 20 } : "skip"
  );
  
  const stats = useQuery(api.memories.stats);

  const sources = [
    { value: undefined, label: "Tümü", icon: "🌐" },
    { value: "memory_file", label: "Hafıza Dosyaları", icon: "📝" },
    { value: "conversation", label: "Konuşmalar", icon: "💬" },
    { value: "document", label: "Dokümanlar", icon: "📄" },
  ];

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-[#12121a] rounded-2xl p-6 border border-[#1e1e2e]">
        <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <span>🔍</span>
          Global Arama
        </h2>
        
        {/* Search Input */}
        <div className="relative mb-5">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hafıza, konuşma veya dokümanlarda ara..."
            className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-5 py-4 pl-14 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 transition-all text-lg"
          />
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl text-gray-500">🔍</span>
        </div>

        {/* Source Filters */}
        <div className="flex flex-wrap gap-2">
          {sources.map((source) => (
            <button
              key={source.value ?? "all"}
              onClick={() => setSourceFilter(source.value)}
              className={`px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 transition-all border ${
                sourceFilter === source.value
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/25"
                  : "bg-[#0d0d15] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a] hover:text-gray-300"
              }`}
            >
              <span>{source.icon}</span>
              <span>{source.label}</span>
              {stats?.bySource[source.value ?? ""] && (
                <span className="text-xs opacity-70 ml-1">
                  ({stats.bySource[source.value ?? ""]})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {query.length < 2 ? (
          <HelpText />
        ) : searchResults === undefined ? (
          <LoadingState />
        ) : searchResults.length === 0 ? (
          <NoResults query={query} />
        ) : (
          <>
            <div className="text-sm text-gray-500 mb-4 bg-[#12121a] px-4 py-3 rounded-xl border border-[#1e1e2e] inline-block">
              "<span className="text-indigo-400">{query}</span>" için {searchResults.length} sonuç bulundu
            </div>
            {searchResults.map((result) => (
              <SearchResult key={result._id} result={result} query={query} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function SearchResult({ result, query }: { result: any; query: string }) {
  const sourceIcons: Record<string, string> = {
    memory_file: "📝",
    conversation: "💬",
    document: "📄",
  };

  const date = new Date(result.timestamp).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // Highlight matching text
  const highlightText = (text: string, searchQuery: string) => {
    if (!searchQuery) return text;
    
    const parts = text.split(new RegExp(`(${searchQuery})`, "gi"));
    return parts.map((part, i) => 
      part.toLowerCase() === searchQuery.toLowerCase() 
        ? <mark key={i} className="bg-indigo-500/30 text-indigo-300 px-1 rounded">{part}</mark>
        : part
    );
  };

  return (
    <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all group">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#1a1a25] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
          {sourceIcons[result.source] ?? "📋"}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-semibold text-white">{result.title}</span>
            <span className="text-xs px-3 py-1 rounded-full bg-[#1a1a25] text-gray-400 border border-[#2a2a3a]">
              {result.source}
            </span>
          </div>
          
          {result.path && (
            <div className="text-xs text-gray-600 mb-2 font-mono bg-[#0d0d15] px-3 py-1.5 rounded-lg inline-block">
              {result.path}
            </div>
          )}
          
          <p className="text-sm text-gray-400 line-clamp-3 leading-relaxed">
            {highlightText(result.content.substring(0, 300), query)}
            {result.content.length > 300 && "..."}
          </p>
          
          {result.tags && result.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {result.tags.map((tag: string, i: number) => (
                <span 
                  key={i}
                  className="text-xs px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="text-right text-sm text-gray-500 shrink-0">
          {date}
        </div>
      </div>
    </div>
  );
}

function HelpText() {
  return (
    <div className="bg-[#12121a] rounded-2xl p-16 border border-[#1e1e2e] text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
        <span className="text-5xl">🔍</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-3">Aramaya Başla</h3>
      <p className="text-gray-500 max-w-md mx-auto">
        OpenClaw'un tüm hafızaları, konuşmaları ve dokümanlarında arama yap.
        En az 2 karakter yazarak aramaya başlayabilirsin.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e] animate-pulse">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#1a1a25] rounded-xl" />
            <div className="flex-1">
              <div className="h-5 bg-[#1a1a25] rounded-lg w-1/3 mb-3" />
              <div className="h-4 bg-[#1a1a25] rounded-lg w-full mb-2" />
              <div className="h-4 bg-[#1a1a25] rounded-lg w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="bg-[#12121a] rounded-2xl p-16 border border-[#1e1e2e] text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
        <span className="text-5xl">🔎</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-3">Sonuç bulunamadı</h3>
      <p className="text-gray-500">
        "<span className="text-indigo-400">{query}</span>" için eşleşen kayıt bulunamadı. Farklı bir arama terimi dene.
      </p>
    </div>
  );
}
