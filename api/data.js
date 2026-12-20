import { put, list } from "@vercel/blob";
import { createHash } from "node:crypto";

const ADMIN_HASH = "ab249923bac84ea0c597be03af1b8179b5ba4a67af6b2e7af6d035762a19a5c9";
const PATH = "data.json";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const { blobs } = await list({ prefix: PATH, limit: 1 });
      if (!blobs.length) return res.status(200).json({ data: null });
      const r = await fetch(blobs[0].url + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return res.status(200).json({ data: null });
      return res.status(200).json({ data: await r.json() });
    }
    if (req.method === "POST") {
      const { password, data } = req.body || {};
      const hash = createHash("sha256").update(String(password || "").trim()).digest("hex");
      if (hash !== ADMIN_HASH) return res.status(401).json({ error: "密碼錯誤" });
      if (!data || !Array.isArray(data.chapters) || !data.meta) {
        return res.status(400).json({ error: "資料格式錯誤" });
      }
      await put(PATH, JSON.stringify(data), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        cacheControlMaxAge: 60,
      });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: String(e && e.message || e) });
  }
}
