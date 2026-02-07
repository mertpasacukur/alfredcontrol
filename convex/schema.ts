import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Activity Feed - Her OpenClaw aksiyonunu kaydeder
  activities: defineTable({
    type: v.string(), // "tool_call", "message", "cron", "error"
    action: v.string(), // "exec", "web_search", "message_send", etc.
    description: v.string(),
    details: v.optional(v.string()), // JSON string for extra data
    status: v.string(), // "success", "error", "pending"
    tokens: v.optional(v.number()),
    cost: v.optional(v.number()),
    timestamp: v.number(),
    sessionKey: v.optional(v.string()),
  }).index("by_timestamp", ["timestamp"]),

  // Calendar - Zamanlanmış görevler
  scheduledTasks: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    scheduleType: v.string(), // "cron", "once", "recurring"
    scheduleExpression: v.optional(v.string()), // cron expression
    scheduledAt: v.optional(v.number()), // timestamp for one-time
    nextRun: v.optional(v.number()),
    lastRun: v.optional(v.number()),
    status: v.string(), // "active", "paused", "completed"
    payload: v.optional(v.string()), // JSON string
    color: v.optional(v.string()), // renk kodu
    project: v.optional(v.string()), // hangi projeye ait
    createdAt: v.number(),
  }).index("by_nextRun", ["nextRun"])
    .index("by_status", ["status"]),

  // Memory/Documents for Global Search
  memories: defineTable({
    source: v.string(), // "memory_file", "conversation", "document"
    path: v.optional(v.string()), // file path if applicable
    title: v.string(),
    content: v.string(),
    tags: v.optional(v.array(v.string())),
    timestamp: v.number(),
    sessionKey: v.optional(v.string()),
  }).searchIndex("search_content", {
    searchField: "content",
    filterFields: ["source"],
  }),

  // Settings
  settings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),
});
