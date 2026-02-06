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
      .filter((q) => q.eq(q.field("status"), "active"))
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

// Yeni görev ekle
export const add = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    scheduleType: v.string(),
    scheduleExpression: v.optional(v.string()),
    scheduledAt: v.optional(v.number()),
    payload: v.optional(v.string()),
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
