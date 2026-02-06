import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// POST /api/activity - Add new activity (for Alfred to call)
http.route({
  path: "/api/activity",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      
      const { type, action, description, details, status, tokens, cost, sessionKey } = body;
      
      if (!type || !action || !description || !status) {
        return new Response(
          JSON.stringify({ error: "Missing required fields: type, action, description, status" }),
          { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
        );
      }

      const id = await ctx.runMutation(api.activities.add, {
        type,
        action,
        description,
        details,
        status,
        tokens,
        cost,
        sessionKey,
      });

      return new Response(
        JSON.stringify({ success: true, id }),
        { status: 200, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    } catch (error: any) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }
  }),
});

// CORS preflight
http.route({
  path: "/api/activity",
  method: "OPTIONS",
  handler: httpAction(async () => {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }),
});

// POST /api/memory - Add new memory entry
http.route({
  path: "/api/memory",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      
      const { source, path, title, content, tags, sessionKey } = body;
      
      if (!source || !title || !content) {
        return new Response(
          JSON.stringify({ error: "Missing required fields: source, title, content" }),
          { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
        );
      }

      const id = await ctx.runMutation(api.memories.add, {
        source,
        path,
        title,
        content,
        tags,
        sessionKey,
      });

      return new Response(
        JSON.stringify({ success: true, id }),
        { status: 200, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    } catch (error: any) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }
  }),
});

http.route({
  path: "/api/memory",
  method: "OPTIONS",
  handler: httpAction(async () => {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }),
});

// GET /api/health - Health check endpoint
http.route({
  path: "/api/health",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(
      JSON.stringify({ 
        status: "ok", 
        service: "AlfredControl",
        timestamp: Date.now(),
      }),
      { status: 200, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
    );
  }),
});

export default http;
