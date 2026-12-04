const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" }
});
const item = (row) => ({ ...row, payload: JSON.parse(row.payload) });

export default {
  async fetch(request, env) {
    if (request.method !== "GET") return json({ ok: false, error: "method-not-allowed" }, 405);
    if (!env.DB) return json({ ok: false, error: "no-db" }, 503);

    const url = new URL(request.url);
    const prefix = "/api/catalog";
    const handle = url.pathname === prefix ? null : decodeURIComponent(url.pathname.slice(prefix.length + 1));
    try {
      if (handle !== null) {
        if (!handle || handle.includes("/")) return json({ ok: false, error: "not-found" }, 404);
        const { results } = await env.DB.prepare(
          "SELECT source_table, source_id, handle, title, payload FROM catalog_items WHERE handle = ? ORDER BY source_table, source_id LIMIT 1"
        ).bind(handle).all();
        if (!results.length) return json({ ok: false, error: "not-found" }, 404);
        return json({ ok: true, data: item(results[0]) });
      }

      const limit = Math.max(1, Math.min(100, Number.parseInt(url.searchParams.get("limit") || "50", 10) || 50));
      const cursor = Math.max(0, Number.parseInt(url.searchParams.get("offset") || "0", 10) || 0);
      const { results } = await env.DB.prepare(
        "SELECT source_table, source_id, handle, title, payload FROM catalog_items ORDER BY source_table, source_id LIMIT ? OFFSET ?"
      ).bind(limit, cursor).all();
      return json({ ok: true, data: results.map(item), limit, offset: cursor });
    } catch (error) {
      return json({ ok: false, error: "database-error", detail: String(error.message || error).slice(0, 200) }, 500);
    }
  }
};
