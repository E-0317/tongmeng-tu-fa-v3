// Server-side translation proxy: zh-TW -> en-GB.
// Tries Google Translate's public endpoint, then MyMemory as fallback.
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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const texts = Array.isArray(req.body?.texts) ? req.body.texts.slice(0, 200) : [];
  const out = {};
  let failed = 0;
  for (const t of texts) {
    const text = String(t || "");
    if (!text) continue;
    let translated = "";
    try { translated = await viaGoogle(text); } catch {}
    if (!translated) {
      try { translated = await viaMyMemory(text); } catch {}
    }
    if (translated && translated !== text) out[text] = translated;
    else failed++;
  }
  return res.status(200).json({ translations: out, failed });
}
