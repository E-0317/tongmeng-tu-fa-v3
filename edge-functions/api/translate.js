// Server-side translation proxy: zh-TW -> en-GB, batched for speed.
// Joins many strings into one request with a separator, falls back to
// per-string parallel requests, then to MyMemory.
const SEP = "\n@@@\n";

async function viaGoogle(text) {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-TW&tl=en-GB&dt=t&q=" +
    encodeURIComponent(text);
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return "";
  const j = await r.json();
  return (j[0] || []).map((x) => x[0]).join("");
}

async function viaMyMemory(text) {
  const url =
    "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(text) +
    "&langpair=zh-TW|en-GB";
  const r = await fetch(url);
  if (!r.ok) return "";
  const j = await r.json();
  return j?.responseData?.translatedText || "";
}

async function translateOne(text) {
  let out = "";
  try { out = await viaGoogle(text); } catch {}
  if (!out) {
    try { out = await viaMyMemory(text); } catch {}
  }
  return out;
}

export async function onRequest(context) {
  const req = context.request;
  const res = { status(c){this._c=c;return this}, json(o){return new Response(JSON.stringify(o),{status:this._c||200,headers:{"Content-Type":"application/json"}})} };
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const body = await req.json().catch(() => ({}));
  const texts = (Array.isArray(body?.texts) ? body.texts : [])
    .map((t) => String(t || ""))
    .filter(Boolean)
    .slice(0, 300);
  const out = {};
  let failed = 0;

  // Batch: join strings into chunks under ~3500 chars, one request each, in parallel.
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (const t of texts) {
    if (curLen + t.length > 3500 && cur.length) {
      chunks.push(cur);
      cur = [];
      curLen = 0;
    }
    cur.push(t);
    curLen += t.length + SEP.length;
  }
  if (cur.length) chunks.push(cur);

  await Promise.all(
    chunks.map(async (chunk) => {
      let parts = null;
      try {
        const joined = await viaGoogle(chunk.join(SEP));
        const split = joined.split(/\s*@@@\s*/);
        if (split.length === chunk.length) parts = split;
      } catch {}
      if (parts) {
        chunk.forEach((t, i) => {
          const v = (parts[i] || "").trim();
          if (v && v !== t) out[t] = v;
          else failed++;
        });
      } else {
        // Fallback: parallel per-string
        await Promise.all(
          chunk.map(async (t) => {
            const v = await translateOne(t);
            if (v && v !== t) out[t] = v;
            else failed++;
          })
        );
      }
    })
  );

  return res.status(200).json({ translations: out, failed });
}
