"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ActivityFeed() {
  const activities = useQuery(api.activities.list, { limit: 50 });

  if (!activities) {
    return <LoadingState />;
  }

  if (activities.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Son Aktiviteler</h2>
        <span className="text-sm text-gray-500">{activities.length} kayıt</span>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => (
          <ActivityItem key={activity._id} activity={activity} />
        ))}
      </div>
    </div>
  );
}

function ActivityItem({ activity }: { activity: any }) {
  const typeIcons: Record<string, string> = {
    tool_call: "🔧",
    message: "💬",
    cron: "⏰",
    error: "❌",
  };

  const statusStyles: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    error: "bg-red-500/10 text-red-400 border-red-500/20",
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };

  const time = new Date(activity.timestamp).toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const date = new Date(activity.timestamp).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });

  return (
    <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all duration-300 group">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#1a1a25] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
          {typeIcons[activity.type] ?? "📋"}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-semibold text-white">{activity.action}</span>
            <span className={`text-xs px-3 py-1 rounded-full border ${statusStyles[activity.status] || statusStyles.pending}`}>
              {activity.status}
            </span>
          </div>
          
          <p className="text-sm text-gray-400 line-clamp-2">{activity.description}</p>
          
          {activity.tokens && (
            <div className="mt-3 text-xs text-gray-500 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              {activity.tokens.toLocaleString()} tokens
            </div>
          )}
        </div>

        <div className="text-right text-sm shrink-0">
          <div className="text-gray-400 font-medium">{time}</div>
          <div className="text-gray-600 text-xs">{date}</div>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e] animate-pulse">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#1a1a25] rounded-xl" />
            <div className="flex-1">
              <div className="h-5 bg-[#1a1a25] rounded-lg w-1/3 mb-3" />
              <div className="h-4 bg-[#1a1a25] rounded-lg w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-[#12121a] rounded-2xl p-16 border border-[#1e1e2e] text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
        <span className="text-5xl">📭</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-3">Henüz aktivite yok</h3>
      <p className="text-gray-500 max-w-md mx-auto">
        OpenClaw çalışmaya başladığında tüm aktiviteler burada görünecek. 
        Araç kullanımları, mesajlar ve cron görevleri takip edilecek.
      </p>
    </div>
  );
}
