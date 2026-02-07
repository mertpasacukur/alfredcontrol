import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Tüm zamanlanmış görevleri getir
export const list = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("scheduledTasks")
      .withIndex("by_nextRun")
      .order("asc")
      .collect();
  },
});

// Aktif görevleri getir
export const active = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("scheduledTasks")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
  },
});

// Bu hafta için görevleri getir (Calendar view)
export const thisWeek = query({
  handler: async (ctx) => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    
    const tasks = await ctx.db
      .query("scheduledTasks")
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();
    
    return tasks.filter(t => {
      const nextRun = t.nextRun ?? 0;
      return nextRun >= startOfWeek.getTime() && nextRun < endOfWeek.getTime();
    });
  },
});

// Bugünün görevleri
export const today = query({
  handler: async (ctx) => {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const tasks = await ctx.db
      .query("scheduledTasks")
      .collect();

    return tasks.filter(t => {
      // Once tasks: scheduled for today
      if (t.scheduleType === "once" && t.scheduledAt) {
        return t.scheduledAt >= startOfDay.getTime() && t.scheduledAt <= endOfDay.getTime();
      }
      // Recurring tasks: always show (they run every day or more frequently)
      if (t.scheduleType === "recurring" || t.scheduleType === "cron") {
        return t.status === "active";
      }
      // Fallback: check nextRun
      if (t.nextRun) {
        return t.nextRun >= startOfDay.getTime() && t.nextRun <= endOfDay.getTime();
      }
      return false;
    });
  },
});

// Son tamamlanan görevler
export const recentCompleted = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 5;
    const tasks = await ctx.db
      .query("scheduledTasks")
      .collect();

    return tasks
      .filter(t => t.lastRun != null)
      .sort((a, b) => (b.lastRun ?? 0) - (a.lastRun ?? 0))
      .slice(0, limit);
  },
});

// Yeni görev ekle
export const add = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    scheduleType: v.string(),
    scheduleExpression: v.optional(v.string()),
    scheduledAt: v.optional(v.number()),
    payload: v.optional(v.string()),
    color: v.optional(v.string()),
    project: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("scheduledTasks", {
      ...args,
      status: "active",
      nextRun: args.scheduledAt ?? Date.now(),
      createdAt: Date.now(),
    });
  },
});

// Görev durumunu güncelle
export const updateStatus = mutation({
  args: {
    id: v.id("scheduledTasks"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, { status: args.status });
  },
});

// Görevi sil
export const remove = mutation({
  args: {
    id: v.id("scheduledTasks"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});
