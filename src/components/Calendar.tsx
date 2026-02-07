"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useMemo, useState } from "react";
import type { Id } from "../../convex/_generated/dataModel";

// ────────────────────────────────────────
// Types
// ────────────────────────────────────────
interface Task {
  _id: Id<"scheduledTasks">;
  _creationTime: number;
  name: string;
  description?: string;
  scheduleType: string;
  scheduleExpression?: string;
  scheduledAt?: number;
  nextRun?: number;
  lastRun?: number;
  status: string;
  payload?: string;
  color?: string;
  project?: string;
  createdAt: number;
}

interface Project {
  name: string;
  emoji: string;
  status: "active" | "paused" | "planning";
  lastActivity: string;
  description: string;
}

// ────────────────────────────────────────
// Color helpers
// ────────────────────────────────────────
function getTypeColor(type: string) {
  switch (type) {
    case "cron":
      return { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-500/30", dot: "bg-blue-400" };
    case "recurring":
      return { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-500/30", dot: "bg-orange-400" };
    case "once":
      return { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30", dot: "bg-emerald-400" };
    default:
      return { bg: "bg-gray-500/15", text: "text-gray-400", border: "border-gray-500/30", dot: "bg-gray-400" };
  }
}

function getStatusConfig(status: string) {
  switch (status) {
    case "active":
      return { label: "Aktif", bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", icon: "●" };
    case "paused":
      return { label: "Duraklatıldı", bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/20", icon: "⏸" };
    case "completed":
      return { label: "Tamamlandı", bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", icon: "✓" };
    default:
      return { label: status, bg: "bg-gray-500/10", text: "text-gray-400", border: "border-gray-500/20", icon: "○" };
  }
}

function getTypeEmoji(type: string) {
  switch (type) {
    case "cron": return "🔄";
    case "recurring": return "🔁";
    case "once": return "📌";
    default: return "📋";
  }
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function formatRelativeTime(ts: number): string {
  const now = Date.now();
  const diff = now - ts;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "az önce";
  if (minutes < 60) return `${minutes}dk önce`;
  if (hours < 24) return `${hours}sa önce`;
  return `${days}g önce`;
}

// ────────────────────────────────────────
// Hardcoded Projects
// ────────────────────────────────────────
const PROJECTS: Project[] = [
  {
    name: "AlfredControl",
    emoji: "🎯",
    status: "active",
    lastActivity: "Şimdi",
    description: "Mission Control Dashboard — Activity, Calendar, Memory, Apps Hub",
  },
  {
    name: "WealthOwl",
    emoji: "🦉",
    status: "active",
    lastActivity: "Şimdi",
    description: "Finansal Varlık Takip Platformu — Kripto, BIST100, Altın, Döviz",
  },
  {
    name: "TaskOwl",
    emoji: "🦉",
    status: "active",
    lastActivity: "Bugün",
    description: "İş takip uygulaması — Görevler, öncelikler, deadline takibi",
  },
];

function getProjectStatusConfig(status: Project["status"]) {
  switch (status) {
    case "active":
      return { label: "Aktif", bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" };
    case "paused":
      return { label: "Duraklatıldı", bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/20" };
    case "planning":
      return { label: "Planlama", bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" };
  }
}

// ════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════
export function Calendar() {
  const tasks = useQuery(api.tasks.list);
  const todayTasks = useQuery(api.tasks.today);
  const recentCompleted = useQuery(api.tasks.recentCompleted, { limit: 5 });
  const updateStatus = useMutation(api.tasks.updateStatus);
  const removeTask = useMutation(api.tasks.remove);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday start
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push(date);
    }
    return days;
  }, []);

  const tasksByDay = useMemo(() => {
    if (!tasks) return {};
    const grouped: Record<string, Task[]> = {};

    tasks.forEach((task) => {
      // Recurring/cron tasks appear every day of the week
      if (task.scheduleType === "recurring" || task.scheduleType === "cron") {
        weekDays.forEach((day) => {
          const key = day.toDateString();
          if (!grouped[key]) grouped[key] = [];
          // Avoid duplicating: check if already added
          if (!grouped[key].find((t) => t._id === task._id)) {
            grouped[key].push(task as Task);
          }
        });
      } else if (task.nextRun) {
        const key = new Date(task.nextRun).toDateString();
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(task as Task);
      }
    });

    return grouped;
  }, [tasks, weekDays]);

  const dayNames = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  if (!tasks) {
    return <LoadingState />;
  }

  const handleDelete = async (id: string) => {
    await removeTask({ id: id as Id<"scheduledTasks"> });
    setShowDeleteConfirm(null);
    setSelectedTask(null);
  };

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === "active" ? "paused" : "active";
    await updateStatus({ id: task._id, status: newStatus });
  };

  return (
    <div className="space-y-8">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-2xl">📅</span>
          Haftalık Takvim
        </h2>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> Cron</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400 inline-block" /> Recurring</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Once</span>
          </div>
          <span className="text-sm text-gray-500 bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e]">
            {tasks.length} görev
          </span>
        </div>
      </div>

      {/* ── WEEK VIEW ── */}
      {/* Mobile: horizontal scroll, each day card fixed width */}
      {/* Desktop: 7 column grid */}
      <div className="overflow-x-auto -mx-4 px-4 pb-2 md:overflow-visible md:mx-0 md:px-0 md:pb-0 scrollbar-hide">
        <div className="flex gap-2 sm:gap-3 md:grid md:grid-cols-7 min-w-[640px] md:min-w-0">
          {weekDays.map((day, index) => {
            const isToday = day.toDateString() === new Date().toDateString();
            const isPast = day < new Date(new Date().toDateString());
            const dayTasks = tasksByDay[day.toDateString()] ?? [];

            return (
              <div
                key={index}
                className={`rounded-xl md:rounded-2xl border p-2.5 md:p-4 min-h-[160px] md:min-h-[240px] w-[88px] min-w-[88px] md:w-auto md:min-w-0 flex-1 transition-all relative ${
                  isToday
                    ? "bg-[#12121a] border-indigo-500/60 shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                    : isPast
                      ? "bg-[#0d0d14] border-[#181828] opacity-60"
                      : "bg-[#12121a] border-[#1e1e2e] hover:border-[#2a2a3a]"
                }`}
              >
                {/* Today indicator glow bar */}
                {isToday && (
                  <div className="absolute top-0 left-4 right-4 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent rounded-full" />
                )}

                <div className={`text-center mb-3 md:mb-4 ${isToday ? "text-indigo-400" : isPast ? "text-gray-600" : "text-gray-500"}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide">{dayNames[index]}</div>
                  <div className={`text-2xl md:text-3xl font-bold mt-1 ${
                    isToday ? "text-white" : isPast ? "text-gray-600" : "text-gray-400"
                  }`}>
                    {day.getDate()}
                  </div>
                  {isToday && (
                    <div className="text-[10px] mt-1 text-indigo-400 font-medium tracking-wider uppercase">Bugün</div>
                  )}
                </div>

                {/* Mobile: show dots for tasks, Desktop: show task cards */}
                {/* Dot indicators for mobile */}
                <div className="flex flex-wrap justify-center gap-1 mb-2 md:hidden">
                  {dayTasks.slice(0, 6).map((task) => {
                    const colors = getTypeColor(task.scheduleType);
                    return (
                      <span
                        key={task._id}
                        className={`w-2 h-2 rounded-full ${colors.dot} cursor-pointer`}
                        onClick={() => setSelectedTask(task)}
                        title={task.name}
                      />
                    );
                  })}
                  {dayTasks.length > 6 && (
                    <span className="text-[9px] text-gray-500">+{dayTasks.length - 6}</span>
                  )}
                </div>
                {/* Task count label for mobile */}
                {dayTasks.length > 0 && (
                  <div className="text-center text-[10px] text-gray-500 md:hidden">
                    {dayTasks.length} görev
                  </div>
                )}

                {/* Full task cards for desktop */}
                <div className="hidden md:block space-y-2 max-h-[140px] overflow-y-auto custom-scrollbar">
                  {dayTasks.slice(0, 4).map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      isPast={isPast}
                      onClick={() => setSelectedTask(task)}
                    />
                  ))}
                  {dayTasks.length > 4 && (
                    <div className="text-center text-[10px] text-gray-500 py-1">
                      +{dayTasks.length - 4} daha
                    </div>
                  )}
                  {dayTasks.length === 0 && (
                    <div className="text-center text-gray-700 text-xs py-6">—</div>
                  )}
                </div>

                {/* Empty state for mobile */}
                {dayTasks.length === 0 && (
                  <div className="text-center text-gray-700 text-xs py-4 md:hidden">—</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── TODAY'S PLAN + ACTIVE PROJECTS (2 columns) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Plan */}
        <TodayPlan
          tasks={(todayTasks ?? []) as Task[]}
          onTaskClick={setSelectedTask}
          onToggleStatus={handleToggleStatus}
        />

        {/* Active Projects */}
        <ActiveProjects />
      </div>

      {/* ── RECENT COMPLETED ── */}
      {recentCompleted && recentCompleted.length > 0 && (
        <RecentCompleted tasks={recentCompleted as Task[]} onTaskClick={setSelectedTask} />
      )}

      {/* ── ALL TASKS LIST ── */}
      <AllTasksList
        tasks={tasks as Task[]}
        onTaskClick={setSelectedTask}
        onDeleteClick={(id) => setShowDeleteConfirm(id)}
        showDeleteConfirm={showDeleteConfirm}
        onDeleteConfirm={handleDelete}
        onDeleteCancel={() => setShowDeleteConfirm(null)}
      />

      {/* ── TASK DETAIL MODAL ── */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onToggleStatus={() => handleToggleStatus(selectedTask)}
          onDelete={() => setShowDeleteConfirm(selectedTask._id)}
          showDeleteConfirm={showDeleteConfirm === selectedTask._id}
          onDeleteConfirm={() => handleDelete(selectedTask._id)}
          onDeleteCancel={() => setShowDeleteConfirm(null)}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════
// Task Card (in weekly view)
// ════════════════════════════════════════
function TaskCard({ task, isPast, onClick }: { task: Task; isPast: boolean; onClick: () => void }) {
  const colors = getTypeColor(task.scheduleType);
  const time = task.nextRun ? formatTime(task.nextRun) : "";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl p-2.5 text-xs border transition-all cursor-pointer hover:scale-[1.02] ${
        isPast
          ? "bg-[#0a0a10] border-[#151520] opacity-70"
          : `${colors.bg} ${colors.border}`
      }`}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
        <span className={`${isPast ? "text-gray-600" : "text-gray-500"} text-[10px]`}>{time}</span>
      </div>
      <div className={`font-medium truncate ${isPast ? "text-gray-500" : "text-white"}`}>
        {task.name}
      </div>
    </button>
  );
}

// ════════════════════════════════════════
// Today's Plan
// ════════════════════════════════════════
function TodayPlan({ tasks, onTaskClick, onToggleStatus }: {
  tasks: Task[];
  onTaskClick: (t: Task) => void;
  onToggleStatus: (t: Task) => void;
}) {
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => (a.nextRun ?? 0) - (b.nextRun ?? 0));
  }, [tasks]);

  return (
    <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
      <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
        <span className="text-xl">📋</span>
        Bugünün Planı
        <span className="ml-auto text-xs text-gray-500 bg-[#0d0d15] px-3 py-1.5 rounded-full border border-[#1e1e2e]">
          {sortedTasks.length} görev
        </span>
      </h3>

      {sortedTasks.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-3xl mb-2">☀️</div>
          <p className="text-gray-500 text-sm">Bugün için planlanmış görev yok</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedTasks.map((task) => {
            const colors = getTypeColor(task.scheduleType);
            const statusCfg = getStatusConfig(task.status);
            const time = task.nextRun ? formatTime(task.nextRun) : "";

            return (
              <div
                key={task._id}
                className="flex items-center gap-3 p-3 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all group cursor-pointer"
                onClick={() => onTaskClick(task)}
              >
                {/* Status toggle button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStatus(task);
                  }}
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    task.status === "completed"
                      ? "bg-emerald-500/30 border-emerald-500/50 text-emerald-400"
                      : task.status === "paused"
                        ? "bg-yellow-500/20 border-yellow-500/40 text-yellow-400"
                        : "border-[#2a2a3a] hover:border-indigo-500/50 text-transparent hover:text-indigo-400"
                  }`}
                >
                  <span className="text-[10px]">{statusCfg.icon}</span>
                </button>

                {/* Type indicator */}
                <span className={`text-sm`}>{getTypeEmoji(task.scheduleType)}</span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-sm truncate ${
                    task.status === "completed" ? "text-gray-500 line-through" : "text-white"
                  }`}>
                    {task.name}
                  </div>
                  {task.description && (
                    <div className="text-xs text-gray-600 truncate">{task.description}</div>
                  )}
                </div>

                {/* Time + badges */}
                <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
                  {task.project && (
                    <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {task.project}
                    </span>
                  )}
                  <span className={`hidden sm:inline text-[10px] px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} ${colors.border} border`}>
                    {task.scheduleType}
                  </span>
                  {time && (
                    <span className="text-[10px] md:text-xs text-gray-500">{time}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════
// Active Projects
// ════════════════════════════════════════
function ActiveProjects() {
  return (
    <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
      <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
        <span className="text-xl">🎯</span>
        Aktif Projeler
      </h3>

      <div className="space-y-3">
        {PROJECTS.map((project) => {
          const statusCfg = getProjectStatusConfig(project.status);

          return (
            <div
              key={project.name}
              className="p-4 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1a1a2e] to-[#12121a] border border-[#1e1e2e] flex items-center justify-center text-xl">
                    {project.emoji}
                  </div>
                  <div>
                    <div className="font-medium text-white">{project.name}</div>
                    <div className="text-xs text-gray-500">{project.description}</div>
                  </div>
                </div>
                <span className={`text-[10px] px-2.5 py-1 rounded-full border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}>
                  {statusCfg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                Son aktivite: {project.lastActivity}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// Recent Completed
// ════════════════════════════════════════
function RecentCompleted({ tasks, onTaskClick }: { tasks: Task[]; onTaskClick: (t: Task) => void }) {
  return (
    <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
      <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
        <span className="text-xl">✅</span>
        Son Tamamlanan Görevler
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {tasks.map((task) => (
          <button
            key={task._id}
            onClick={() => onTaskClick(task)}
            className="text-left p-3 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all"
          >
            <div className="text-sm font-medium text-gray-400 truncate">{task.name}</div>
            {task.lastRun && (
              <div className="text-[10px] text-gray-600 mt-1">{formatRelativeTime(task.lastRun)}</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// All Tasks List
// ════════════════════════════════════════
function AllTasksList({
  tasks,
  onTaskClick,
  onDeleteClick,
  showDeleteConfirm,
  onDeleteConfirm,
  onDeleteCancel,
}: {
  tasks: Task[];
  onTaskClick: (t: Task) => void;
  onDeleteClick: (id: string) => void;
  showDeleteConfirm: string | null;
  onDeleteConfirm: (id: string) => void;
  onDeleteCancel: () => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
        <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
          <span>📋</span>
          Tüm Zamanlanmış Görevler
        </h3>
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
      <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
        <span>📋</span>
        Tüm Zamanlanmış Görevler
      </h3>

      <div className="space-y-3">
        {tasks.map((task) => {
          const colors = getTypeColor(task.scheduleType);
          const statusCfg = getStatusConfig(task.status);

          return (
            <div
              key={task._id}
              className="flex items-center justify-between p-4 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all group"
            >
              <div
                className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                onClick={() => onTaskClick(task)}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colors.bg} border ${colors.border}`}>
                  {getTypeEmoji(task.scheduleType)}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-white truncate">{task.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    {task.description && (
                      <span className="text-xs text-gray-500 truncate">{task.description}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-3 flex-shrink-0 flex-wrap justify-end">
                {task.project && (
                  <span className="hidden sm:inline text-[10px] px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {task.project}
                  </span>
                )}
                <span className={`hidden sm:inline text-[10px] px-2.5 py-1 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
                  {task.scheduleType}
                </span>
                <span className={`text-[10px] md:text-xs px-2 md:px-3 py-1 md:py-1.5 rounded-full border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}>
                  {statusCfg.icon} <span className="hidden sm:inline">{statusCfg.label}</span>
                </span>
                {task.nextRun && (
                  <span className="text-[10px] md:text-xs text-gray-500 text-right">
                    {new Date(task.nextRun).toLocaleDateString("tr-TR")}
                  </span>
                )}

                {/* Delete button */}
                {showDeleteConfirm === task._id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDeleteConfirm(task._id)}
                      className="text-[10px] px-2 py-1 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all"
                    >
                      Sil
                    </button>
                    <button
                      onClick={onDeleteCancel}
                      className="text-[10px] px-2 py-1 rounded-lg bg-[#1a1a25] text-gray-400 border border-[#2a2a3a] hover:border-[#3a3a4a] transition-all"
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onDeleteClick(task._id)}
                    className="opacity-0 group-hover:opacity-100 text-xs text-gray-600 hover:text-red-400 transition-all p-1"
                    title="Görevi sil"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// Task Detail Modal
// ════════════════════════════════════════
function TaskDetailModal({
  task,
  onClose,
  onToggleStatus,
  onDelete,
  showDeleteConfirm,
  onDeleteConfirm,
  onDeleteCancel,
}: {
  task: Task;
  onClose: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
  showDeleteConfirm: boolean;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
}) {
  const colors = getTypeColor(task.scheduleType);
  const statusCfg = getStatusConfig(task.status);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6 w-full max-w-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors.bg} border ${colors.border}`}>
              {getTypeEmoji(task.scheduleType)}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{task.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
                  {task.scheduleType}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}>
                  {statusCfg.icon} {statusCfg.label}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-lg">✕</button>
        </div>

        {/* Details */}
        <div className="space-y-4 mb-6">
          {task.description && (
            <div>
              <div className="text-xs text-gray-500 mb-1">Açıklama</div>
              <div className="text-sm text-gray-300">{task.description}</div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {task.scheduleExpression && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Zamanlama</div>
                <div className="text-sm text-white font-mono bg-[#0d0d15] px-3 py-2 rounded-lg border border-[#1e1e2e]">
                  {task.scheduleExpression}
                </div>
              </div>
            )}
            {task.project && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Proje</div>
                <div className="text-sm text-indigo-400">{task.project}</div>
              </div>
            )}
            {task.nextRun && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Sonraki Çalışma</div>
                <div className="text-sm text-white">
                  {new Date(task.nextRun).toLocaleString("tr-TR")}
                </div>
              </div>
            )}
            {task.lastRun && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Son Çalışma</div>
                <div className="text-sm text-white">
                  {new Date(task.lastRun).toLocaleString("tr-TR")}
                </div>
              </div>
            )}
            <div>
              <div className="text-xs text-gray-500 mb-1">Oluşturulma</div>
              <div className="text-sm text-white">
                {new Date(task.createdAt).toLocaleString("tr-TR")}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-[#1e1e2e]">
          <button
            onClick={onToggleStatus}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              task.status === "active"
                ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20"
                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
            }`}
          >
            {task.status === "active" ? "⏸ Duraklat" : "▶ Etkinleştir"}
          </button>

          {showDeleteConfirm ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onDeleteConfirm}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all"
              >
                Eminim, Sil
              </button>
              <button
                onClick={onDeleteCancel}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#1a1a25] text-gray-400 border border-[#2a2a3a] hover:border-[#3a3a4a] transition-all"
              >
                İptal
              </button>
            </div>
          ) : (
            <button
              onClick={onDelete}
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
            >
              🗑 Sil
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// Utility Components
// ════════════════════════════════════════
function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-7 gap-3">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-4 min-h-[240px] animate-pulse">
            <div className="h-14 bg-[#1a1a25] rounded-xl mb-4" />
            <div className="space-y-2">
              <div className="h-10 bg-[#1a1a25] rounded-xl" />
              <div className="h-10 bg-[#1a1a25] rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6 h-[300px] animate-pulse" />
        <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6 h-[300px] animate-pulse" />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
        <span className="text-3xl">📅</span>
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">Henüz zamanlanmış görev yok</h3>
      <p className="text-gray-500 text-sm">Alfred cron görevleri oluşturduğunda burada görünecek</p>
    </div>
  );
}
