import catalog from "./catalog.js";
import bundle from "./bundle.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/catalog" || url.pathname.startsWith("/api/catalog/")) {
      return catalog.fetch(request, env, ctx);
    }
    if (url.pathname === "/api/bundle" || url.pathname.startsWith("/api/bundle/")) {
      return bundle.fetch(request, env, ctx);
    }
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "spacevanta-api", time: new Date().toISOString() });
    }
    if (url.pathname === "/api/contacts" && request.method === "GET") {
      const { results } = await env.DB.prepare("SELECT * FROM contacts ORDER BY created_at DESC LIMIT 20").all();
      return Response.json({ ok: true, data: results });
    }
    if (url.pathname === "/api/contact" && request.method === "POST") {
      const body = await request.json();
      await env.DB.prepare("INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)").bind(body.name, body.email, body.message).run();
      return Response.json({ ok: true, msg: "saved" });
    }
    return new Response("SpaceVanta API", { status: 200 });
  }
};
