// EdgeOne Pages version of /api/data. KV namespace bound as global TUFA_KV.
const ADMIN_HASH = "ab249923bac84ea0c597be03af1b8179b5ba4a67af6b2e7af6d035762a19a5c9";
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
export async function onRequest(context) {
  const req = context.request;
  try {
    if (req.method === "GET") {
      let raw = null;
      try { raw = await TUFA_KV.get("data"); } catch {}
      if (raw) return json({ data: JSON.parse(raw) });
      // first run: seed from the Vercel copy so existing edits carry over
      try {
        const r = await fetch("https://tongmeng-tu-fa-v3.vercel.app/api/data", { cache: "no-store" });
        if (r.ok) { const j = await r.json(); if (j.data) { try { await TUFA_KV.put("data", JSON.stringify(j.data)); } catch {} return json({ data: j.data }); } }
      } catch {}
      return json({ data: null });
    }
    if (req.method === "POST") {
      const { password, data } = await req.json().catch(() => ({}));
      if (await sha256(String(password || "").trim()) !== ADMIN_HASH) return json({ error: "密碼錯誤" }, 401);
      if (!data || !Array.isArray(data.chapters) || !data.meta) return json({ error: "資料格式錯誤" }, 400);
      await TUFA_KV.put("data", JSON.stringify(data));
      return json({ ok: true });
    }
    return json({ error: "Method not allowed" }, 405);
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
}
