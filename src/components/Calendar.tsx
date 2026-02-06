"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useMemo } from "react";

export function Calendar() {
  const tasks = useQuery(api.tasks.list);
  
  const weekDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push(date);
    }
    return days;
  }, []);

  const tasksByDay = useMemo(() => {
    if (!tasks) return {};
    
    const grouped: Record<string, typeof tasks> = {};
    
    tasks.forEach(task => {
      if (task.nextRun) {
        const date = new Date(task.nextRun).toDateString();
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(task);
      }
    });
    
    return grouped;
  }, [tasks]);

  const dayNames = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  if (!tasks) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">📅 Haftalık Takvim</h2>
        <span className="text-sm text-gray-500 bg-[#12121a] px-4 py-2 rounded-xl border border-[#1e1e2e]">
          {tasks.length} zamanlanmış görev
        </span>
      </div>

      {/* Week View */}
      <div className="grid grid-cols-7 gap-3">
        {weekDays.map((day, index) => {
          const isToday = day.toDateString() === new Date().toDateString();
          const dayTasks = tasksByDay[day.toDateString()] ?? [];
          
          return (
            <div 
              key={index}
              className={`bg-[#12121a] rounded-2xl border ${
                isToday ? "border-indigo-500/50 shadow-lg shadow-indigo-500/10" : "border-[#1e1e2e]"
              } p-4 min-h-[220px] transition-all hover:border-[#2a2a3a]`}
            >
              <div className={`text-center mb-4 ${isToday ? "text-indigo-400" : "text-gray-500"}`}>
                <div className="text-xs font-semibold uppercase tracking-wide">{dayNames[index]}</div>
                <div className={`text-3xl font-bold mt-1 ${isToday ? "text-white" : "text-gray-400"}`}>
                  {day.getDate()}
                </div>
              </div>
              
              <div className="space-y-2">
                {dayTasks.map((task) => (
                  <TaskItem key={task._id} task={task} />
                ))}
                
                {dayTasks.length === 0 && (
                  <div className="text-center text-gray-600 text-xs py-6">
                    —
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task List */}
      <div className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-6">
        <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
          <span>📋</span>
          Tüm Zamanlanmış Görevler
        </h3>
        
        {tasks.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div 
                key={task._id}
                className="flex items-center justify-between p-4 bg-[#0d0d15] rounded-xl border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#1a1a25] flex items-center justify-center text-xl">
                    {task.scheduleType === "cron" ? "🔄" : "📌"}
                  </div>
                  <div>
                    <div className="font-medium text-white">{task.name}</div>
                    {task.description && (
                      <div className="text-sm text-gray-500">{task.description}</div>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className={`text-xs px-3 py-1.5 rounded-full border ${
                    task.status === "active" 
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                      : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                  }`}>
                    {task.status}
                  </div>
                  {task.nextRun && (
                    <div className="text-xs text-gray-500 mt-2">
                      {new Date(task.nextRun).toLocaleDateString("tr-TR")}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TaskItem({ task }: { task: any }) {
  const time = task.nextRun 
    ? new Date(task.nextRun).toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="bg-[#0d0d15] rounded-xl p-3 text-xs border border-[#1e1e2e]">
      <div className="flex items-center gap-2 mb-1.5">
        <span>{task.scheduleType === "cron" ? "🔄" : "📌"}</span>
        <span className="text-gray-500">{time}</span>
      </div>
      <div className="text-white font-medium truncate">{task.name}</div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-7 gap-3">
      {[...Array(7)].map((_, i) => (
        <div key={i} className="bg-[#12121a] rounded-2xl border border-[#1e1e2e] p-4 min-h-[220px] animate-pulse">
          <div className="h-14 bg-[#1a1a25] rounded-xl mb-4" />
          <div className="h-10 bg-[#1a1a25] rounded-xl" />
        </div>
      ))}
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
      <p className="text-gray-500 text-sm">Cron görevleri eklendiğinde burada görünecek</p>
    </div>
  );
}
