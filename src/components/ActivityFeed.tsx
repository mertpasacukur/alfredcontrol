"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";

type ActivityType = "tool_call" | "message" | "cron" | "error";

interface Activity {
  _id: string;
  type: string;
  action: string;
  description: string;
  status: string;
  tokens?: number;
  timestamp: number;
}

const TYPE_FILTERS: { value: ActivityType | "all"; label: string; icon: string }[] = [
  { value: "all", label: "Tümü", icon: "📋" },
  { value: "tool_call", label: "Tool Call", icon: "🔧" },
  { value: "message", label: "Mesaj", icon: "💬" },
  { value: "cron", label: "Cron", icon: "⏰" },
  { value: "error", label: "Hata", icon: "❌" },
];

export function ActivityFeed() {
  const activities = useQuery(api.activities.list, { limit: 50 });
  const weeklyActivities = useQuery(api.activities.weekly);
  const [filter, setFilter] = useState<ActivityType | "all">("all");
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const [prevCount, setPrevCount] = useState<number>(0);
  const [newCount, setNewCount] = useState<number>(0);
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [animatingIds, setAnimatingIds] = useState<Set<string>>(new Set());

  // Track new activities
  useEffect(() => {
    if (activities) {
      setLastUpdateTime(new Date());
      if (prevCount > 0 && activities.length > prevCount) {
        const diff = activities.length - prevCount;
        if (isScrolledDown) {
          setNewCount((c) => c + diff);
        }
        // Mark new items for animation
        const newIds = new Set(activities.slice(0, diff).map((a) => a._id));
        setAnimatingIds(newIds);
        setTimeout(() => setAnimatingIds(new Set()), 600);
      }
      setPrevCount(activities.length);
    }
  }, [activities, prevCount, isScrolledDown]);

  // Scroll tracking
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const { scrollTop } = containerRef.current;
      setIsScrolledDown(scrollTop > 200);
      if (scrollTop < 50) {
        setNewCount(0);
      }
    }
  }, []);

  const scrollToTop = useCallback(() => {
    containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    setNewCount(0);
  }, []);

  const filteredActivities = useMemo(() => {
    if (!activities) return [];
    if (filter === "all") return activities;
    return activities.filter((a) => a.type === filter);
  }, [activities, filter]);

  // Compute chart data
  const chartData = useMemo(() => {
    if (!weeklyActivities) return null;
    return computeWeeklyChart(weeklyActivities);
  }, [weeklyActivities]);

  const hourlyData = useMemo(() => {
    if (!weeklyActivities) return null;
    return computeHourlyDistribution(weeklyActivities);
  }, [weeklyActivities]);

  if (!activities) {
    return <LoadingState />;
  }

  if (activities.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      {/* Activity Chart */}
      {chartData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <WeeklyChart data={chartData} />
          {hourlyData && <HourlyChart data={hourlyData} />}
        </div>
      )}

      {/* Header with filters */}
      <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-white">Son Aktiviteler</h2>
            <span className="text-sm text-gray-500 bg-[#1a1a25] px-3 py-1 rounded-full">
              {filteredActivities.length} kayıt
            </span>
          </div>
          
          {/* Auto-refresh indicator */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Canlı</span>
            <span className="text-gray-600">•</span>
            <span>Son güncelleme: {lastUpdateTime.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          </div>
        </div>
        
        {/* Type Filters */}
        <div className="flex flex-wrap gap-2">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-2 rounded-xl text-sm flex items-center gap-2 transition-all border ${
                filter === f.value
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/25"
                  : "bg-[#0d0d15] text-gray-400 border-[#1e1e2e] hover:border-[#2a2a3a] hover:text-gray-300"
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
              {f.value !== "all" && (
                <span className="text-xs opacity-70">
                  ({activities.filter((a) => a.type === f.value).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* New activities toast */}
      {newCount > 0 && (
        <button
          onClick={scrollToTop}
          className="w-full py-3 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-xl text-indigo-400 text-sm font-medium hover:from-indigo-500/30 hover:to-purple-500/30 transition-all animate-fade-in"
        >
          ⬆️ {newCount} yeni aktivite var — görmek için tıkla
        </button>
      )}

      {/* Activity List */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="space-y-3 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin"
      >
        {filteredActivities.map((activity) => (
          <ActivityItem
            key={activity._id}
            activity={activity}
            isNew={animatingIds.has(activity._id)}
          />
        ))}
      </div>
    </div>
  );
}

function ActivityItem({ activity, isNew }: { activity: Activity; isNew: boolean }) {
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
    <div
      className={`bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all duration-300 group ${
        isNew ? "animate-fade-in" : ""
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#1a1a25] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
          {typeIcons[activity.type] ?? "📋"}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="font-semibold text-white">{activity.action}</span>
            <span className={`text-xs px-3 py-1 rounded-full border ${statusStyles[activity.status] || statusStyles.pending}`}>
              {activity.status}
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-[#1a1a25] text-gray-500">
              {activity.type}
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

// ——— CHARTS ———

interface DayData {
  label: string;
  count: number;
  date: string;
}

interface HourData {
  hour: number;
  count: number;
}

function computeWeeklyChart(activities: Activity[]): DayData[] {
  const days: DayData[] = [];
  const now = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString("tr-TR", { weekday: "short" });
    
    const count = activities.filter((a) => {
      const aDate = new Date(a.timestamp).toISOString().slice(0, 10);
      return aDate === dateStr;
    }).length;
    
    days.push({ label: dayLabel, count, date: dateStr });
  }
  
  return days;
}

function computeHourlyDistribution(activities: Activity[]): HourData[] {
  const hours: HourData[] = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
  
  activities.forEach((a) => {
    const h = new Date(a.timestamp).getHours();
    hours[h].count++;
  });
  
  return hours;
}

function WeeklyChart({ data }: { data: DayData[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const barWidth = 36;
  const gap = 16;
  const chartHeight = 140;
  const chartWidth = data.length * (barWidth + gap) - gap;

  return (
    <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e]">
      <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
        <span>📊</span> Son 7 Gün
      </h3>
      <div className="flex justify-center overflow-x-auto">
        <svg width={chartWidth + 20} height={chartHeight + 40} className="overflow-visible">
          {data.map((d, i) => {
            const barHeight = (d.count / maxCount) * chartHeight;
            const x = i * (barWidth + gap) + 10;
            const y = chartHeight - barHeight;
            
            return (
              <g key={d.date}>
                {/* Bar background */}
                <rect
                  x={x}
                  y={0}
                  width={barWidth}
                  height={chartHeight}
                  rx={8}
                  fill="#1a1a25"
                />
                {/* Bar fill */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={8}
                  fill="url(#barGradient)"
                  className="transition-all duration-500"
                />
                {/* Count label */}
                {d.count > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-gray-400 text-xs"
                    fontSize={11}
                  >
                    {d.count}
                  </text>
                )}
                {/* Day label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  className="fill-gray-500 text-xs"
                  fontSize={11}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function HourlyChart({ data }: { data: HourData[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const cellSize = 18;
  const gap = 3;
  const cols = 24;
  const chartWidth = cols * (cellSize + gap) - gap;

  return (
    <div className="bg-[#12121a] rounded-2xl p-5 border border-[#1e1e2e]">
      <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
        <span>🕐</span> Saatlik Dağılım
      </h3>
      <div className="flex justify-center overflow-x-auto">
        <svg width={chartWidth + 10} height={cellSize + 50} className="overflow-visible">
          {data.map((d, i) => {
            const x = i * (cellSize + gap) + 5;
            const intensity = d.count / maxCount;
            const color = intensity === 0 
              ? "#1a1a25" 
              : `rgba(99, 102, 241, ${0.2 + intensity * 0.8})`;
            
            return (
              <g key={d.hour}>
                <rect
                  x={x}
                  y={0}
                  width={cellSize}
                  height={cellSize}
                  rx={4}
                  fill={color}
                  className="transition-all duration-300"
                >
                  <title>{`${d.hour}:00 — ${d.count} aktivite`}</title>
                </rect>
                {/* Hour label - show every 3 hours */}
                {d.hour % 3 === 0 && (
                  <text
                    x={x + cellSize / 2}
                    y={cellSize + 16}
                    textAnchor="middle"
                    className="fill-gray-600"
                    fontSize={9}
                  >
                    {d.hour.toString().padStart(2, "0")}
                  </text>
                )}
                {/* Count on hover area */}
                {d.count > 0 && (
                  <text
                    x={x + cellSize / 2}
                    y={cellSize + 34}
                    textAnchor="middle"
                    className="fill-gray-500"
                    fontSize={8}
                  >
                    {d.count}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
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
