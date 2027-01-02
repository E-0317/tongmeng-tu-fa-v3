// EdgeOne Pages /api/data: proxies to the Vercel copy so both links share
// one source of truth. Edits made on either link appear on both.
const ORIGIN = "https://tongmeng-tu-fa-v3.vercel.app/api/data";
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
export async function onRequest(context) {
  const req = context.request;
  try {
    if (req.method === "GET") {
      const r = await fetch(ORIGIN, { cache: "no-store" });
      if (!r.ok) return json({ data: null });
      return json(await r.json());
    }
    if (req.method === "POST") {
      const body = await req.text();
      const r = await fetch(ORIGIN, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      return json(await r.json().catch(() => ({})), r.status);
    }
    return json({ error: "Method not allowed" }, 405);
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
}
