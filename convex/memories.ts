import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Global arama
export const search = query({
  args: {
    query: v.string(),
    source: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    
    let results = await ctx.db
      .query("memories")
      .withSearchIndex("search_content", (q) => {
        let search = q.search("content", args.query);
        if (args.source) {
          search = search.eq("source", args.source);
        }
        return search;
      })
      .take(limit);
    
    return results;
  },
});

// Tüm hafızaları getir
export const list = query({
  args: {
    source: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    
    let q = ctx.db.query("memories");
    
    if (args.source) {
      q = q.filter((query) => query.eq(query.field("source"), args.source));
    }
    
    return await q.order("desc").take(limit);
  },
});

// Yeni hafıza ekle
export const add = mutation({
  args: {
    source: v.string(),
    path: v.optional(v.string()),
    title: v.string(),
    content: v.string(),
    tags: v.optional(v.array(v.string())),
    sessionKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memories", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

// Hafıza güncelle
export const update = mutation({
  args: {
    id: v.id("memories"),
    content: v.string(),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    return await ctx.db.patch(id, {
      ...updates,
      timestamp: Date.now(),
    });
  },
});

// Hafıza sil
export const remove = mutation({
  args: {
    id: v.id("memories"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

// Tüm hafızaları listele (Memory Viewer için)
export const listAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("memories").order("desc").collect();
  },
});

// Kaynak bazlı istatistikler
export const stats = query({
  handler: async (ctx) => {
    const memories = await ctx.db.query("memories").collect();
    
    const bySource: Record<string, number> = {};
    memories.forEach(m => {
      bySource[m.source] = (bySource[m.source] ?? 0) + 1;
    });
    
    return {
      total: memories.length,
      bySource,
    };
  },
});
