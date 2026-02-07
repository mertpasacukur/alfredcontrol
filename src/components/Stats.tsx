"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Stats() {
  const activityStats = useQuery(api.activities.stats);
  const memoryStats = useQuery(api.memories.stats);
  const lastActivityTimestamp = useQuery(api.activities.lastActivity);

  const lastActivityStr = lastActivityTimestamp
    ? formatRelativeTime(lastActivityTimestamp)
    : "—";

  return (
    <div className="border-b border-[#1e1e2e]">
      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard
            icon="⚡"
            label="Bugün Aktivite"
            value={activityStats?.today ?? 0}
            sublabel="aksiyon"
            gradient="from-amber-500 to-orange-600"
          />
          <StatCard
            icon="🎯"
            label="Başarı Oranı"
            value={`${activityStats?.successRate ?? 0}%`}
            sublabel="tamamlandı"
            gradient="from-emerald-500 to-green-600"
          />
          <StatCard
            icon="🧠"
            label="Hafıza"
            value={memoryStats?.total ?? 0}
            sublabel="kayıt"
            gradient="from-violet-500 to-purple-600"
          />
          <StatCard
            icon="🔥"
            label="Token Kullanımı"
            value={formatNumber(activityStats?.todayTokens ?? 0)}
            sublabel="bugün"
            gradient="from-rose-500 to-pink-600"
          />
          <StatCard
            icon="🕐"
            label="Son Aktivite"
            value={lastActivityStr}
            sublabel={lastActivityTimestamp ? new Date(lastActivityTimestamp).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "—"}
            gradient="from-cyan-500 to-blue-600"
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  sublabel,
  gradient
}: { 
  icon: string; 
  label: string; 
  value: string | number; 
  sublabel: string;
  gradient: string;
}) {
  return (
    <div className="relative group">
      {/* Glow effect */}
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-opacity duration-500`}></div>
      
      {/* Card */}
      <div className="relative bg-[#12121a] rounded-2xl p-4 sm:p-5 border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all duration-300">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-lg shadow-lg shrink-0`}>
            {icon}
          </div>
          <span className="text-sm text-gray-400 font-medium truncate">{label}</span>
        </div>
        <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight truncate">{value}</div>
        <div className="text-xs text-gray-500 mt-1">{sublabel}</div>
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}sn`;
  if (minutes < 60) return `${minutes}dk`;
  if (hours < 24) return `${hours}sa`;
  return `${days}g`;
}
