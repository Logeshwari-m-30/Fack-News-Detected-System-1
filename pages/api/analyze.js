// pages/api/analyze.js
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SENSATIONAL = [
  "shocking","you won't believe","miracle","breakthrough","exposed",
  "urgent","must see","doctors hate","click here","exclusive"
];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { text = "", url = "" } = req.body || {};
  if (!text && !url) return res.status(400).json({ error: "No input provided" });

  // Basic heuristics checks
  const inputText = (text || "").trim();
  const checks = [];

  // 1) sensational keywords
  const lower = inputText.toLowerCase();
  const foundSens = SENSATIONAL.filter(k => lower.includes(k));
  checks.push({
    id: "sensational",
    ok: foundSens.length === 0,
    reason: foundSens.length ? `Sensational keywords found: ${foundSens.join(", ")}` : "No sensational keywords"
  });

  // 2) all-caps ratio
  const words = inputText.split(/\s+/).filter(Boolean);
  const allCaps = words.filter(w => w.length > 2 && w === w.toUpperCase());
  const capsRatio = words.length ? (allCaps.length / words.length) : 0;
  checks.push({
    id: "caps",
    ok: capsRatio < 0.05,
    reason: capsRatio >= 0.05 ? `High ALL-CAPS word ratio (${(capsRatio*100).toFixed(1)}%)` : `Caps usage low (${(capsRatio*100).toFixed(1)}%)`
  });

  // 3) short/low wordcount
  checks.push({
    id: "length",
    ok: words.length > 40,
    reason: words.length <= 40 ? `Very short text (${words.length} words)` : `Sufficient length (${words.length} words)`
  });

  // 4) optionally call OpenAI for deeper analysis (if text exists)
  let aiVerdict = null;
  try {
    if (inputText) {
      // Using the Chat Completions / Responses endpoint
      const prompt = [
        { role: "system", content: "You are a fact-check assistant. Classify the following article text into categories: Likely Real, Possibly Misleading, Likely Fake. Provide a short explanation and list top 3 reasons." },
        { role: "user", content: `Article text:\n\n${inputText.substring(0, 6000)}` } // truncate a bit for safety
      ];

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: prompt
      });

      const aiMsg = completion.choices?.[0]?.message?.content || "";
      aiVerdict = aiMsg;
    }
  } catch (e) {
    // If OpenAI call fails, don't fail entire endpoint
    console.error("OpenAI error:", e?.message || e);
  }

  // Aggregate simple score
  const failCount = checks.filter(c => !c.ok).length;
  const simpleLabel = failCount === 0 ? "Likely Real" : (failCount === 1 ? "Possibly Misleading" : "Likely Fake");

  return res.status(200).json({
    simpleLabel,
    checks,
    aiVerdict
  });
}
