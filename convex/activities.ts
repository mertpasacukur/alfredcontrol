import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Tüm aktiviteleri getir (son 100)
export const list = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 100;
    return await ctx.db
      .query("activities")
      .withIndex("by_timestamp")
      .order("desc")
      .take(limit);
  },
});

// Bugünün aktivitelerini getir
export const today = query({
  handler: async (ctx) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    return await ctx.db
      .query("activities")
      .withIndex("by_timestamp")
      .filter((q) => q.gte(q.field("timestamp"), startOfDay.getTime()))
      .order("desc")
      .collect();
  },
});

// Yeni aktivite ekle
export const add = mutation({
  args: {
    type: v.string(),
    action: v.string(),
    description: v.string(),
    details: v.optional(v.string()),
    status: v.string(),
    tokens: v.optional(v.number()),
    cost: v.optional(v.number()),
    sessionKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activities", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

// İstatistikler
export const stats = query({
  handler: async (ctx) => {
    const activities = await ctx.db.query("activities").collect();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();
    
    const todayActivities = activities.filter(a => a.timestamp >= todayTimestamp);
    
    const totalTokens = activities.reduce((sum, a) => sum + (a.tokens ?? 0), 0);
    const todayTokens = todayActivities.reduce((sum, a) => sum + (a.tokens ?? 0), 0);
    
    const successCount = activities.filter(a => a.status === "success").length;
    const errorCount = activities.filter(a => a.status === "error").length;
    
    return {
      total: activities.length,
      today: todayActivities.length,
      totalTokens,
      todayTokens,
      successRate: activities.length > 0 ? (successCount / activities.length * 100).toFixed(1) : 0,
      errorCount,
    };
  },
});
