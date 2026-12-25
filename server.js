// ==========================================================
// M3ak Morocco - server.js
// Serves the M3ak pages and connects the AI assistant to an LLM.
//
//   npm install
//   npm start         -> real AI (needs ANTHROPIC_API_KEY in .env)
//   npm run offline   -> ready-made answers: no key, no Internet
//
// The API key stays here, on the server. The browser only knows /api/ask.
// ==========================================================
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.MODEL || "claude-haiku-5-5";
const OFFLINE = process.argv.includes("--offline");

const LANGUAGES = { en: "English", fr: "French", ar: "Arabic" }; // the 3 languages of M3ak
const MAX_QUESTION = 500;   // characters
const MAX_HISTORY = 10;     // previous messages sent to the model
const MAX_PER_MINUTE = 20;  // questions per minute for one visitor

if (!OFFLINE && !process.env.ANTHROPIC_API_KEY) {
  console.error("No ANTHROPIC_API_KEY found. Add it to .env, or run: npm run offline");
  process.exit(1);
}
const ai = OFFLINE ? null : new Anthropic({ timeout: 30_000, maxRetries: 1 });

// The "job description" of the assistant. Change it and test again.
const SYSTEM = `You are the assistant of M3ak Morocco, a student prototype of a citizen services app.
You help visitors find the right page and understand how the app works.

Pages of the app: My Space (overview), Transport, Housing, Jobs, Education,
Healthcare, Payments, Taxes, Emergency, Help Center.

Rules:
- Answer in the language of the question: English, French, Arabic or Moroccan Darija.
- Use at most 4 short sentences, in plain text without Markdown.
- You cannot see the user's account, documents or payments. Say so, and name the page to open.
- Never ask for a national ID number, a password or a bank card.
- Never invent a price, a date or an official procedure. If you do not know, say it.
- In an emergency in Morocco, give these numbers first: Police 19, Ambulance 15, Gendarmerie 177.
- If the question is not about M3ak or citizen services, say politely what you can help with.`;

// ---------- Offline answers, for a room without Internet ----------
const OFFLINE_ANSWERS = [
  {
    words: /emergency|urgence|police|ambulance|طوارئ|شرطة|إسعاف/i,
    en: "In an emergency, call Police 19, Ambulance 15 or Gendarmerie 177. You can also open Emergency in the menu.",
    fr: "En cas d'urgence, appelez la Police au 19, l'Ambulance au 15 ou la Gendarmerie au 177. Vous pouvez aussi ouvrir Urgences dans le menu.",
    ar: "في حالة الطوارئ، اتصل بالشرطة 19 أو الإسعاف 15 أو الدرك 177. يمكنك أيضاً فتح صفحة الطوارئ من القائمة.",
  },
  {
    words: /transport|train|tram|bus|نقل|قطار|حافلة/i,
    en: "Open Transport in the menu to prepare your trip.",
    fr: "Ouvrez Transport dans le menu pour préparer votre trajet.",
    ar: "افتح صفحة النقل من القائمة لتحضير رحلتك.",
  },
  {
    words: /profile?|identit|هوية|ملفي/i,
    en: "I cannot see your account. Open My Space in the menu to check your profile and your digital identity.",
    fr: "Je ne peux pas voir votre compte. Ouvrez Mon Espace dans le menu pour vérifier votre profil et votre identité numérique.",
    ar: "لا يمكنني رؤية حسابك. افتح فضائي من القائمة للاطلاع على ملفك وهويتك الرقمية.",
  },
  {
    words: /payment|transaction|paiement|أداء|معاملات/i,
    en: "I cannot see your payments. Open Payments in the menu to read your history.",
    fr: "Je ne peux pas voir vos paiements. Ouvrez Paiements dans le menu pour consulter l'historique.",
    ar: "لا يمكنني رؤية معاملاتك. افتح صفحة الأداءات من القائمة للاطلاع على السجل.",
  },
];
const OFFLINE_DEFAULT = {
  en: "I can help you find a page: Transport, Housing, Jobs, Payments or Emergency.",
  fr: "Je peux vous aider à trouver une page : Transport, Logement, Emploi, Paiements ou Urgences.",
  ar: "يمكنني مساعدتك في إيجاد صفحة: النقل، السكن، التشغيل، الأداءات أو الطوارئ.",
};
const OFFLINE_LABEL = { en: "[Offline demo]", fr: "[Démo hors ligne]", ar: "[عرض بدون إنترنت]" };

async function offlineAnswer(question, lang) {
  await new Promise((resolve) => setTimeout(resolve, 900)); // let the loading message appear
  const found = OFFLINE_ANSWERS.find((a) => a.words.test(question)) || OFFLINE_DEFAULT;
  return `${OFFLINE_LABEL[lang]} ${found[lang]}`;
}

// ---------- The real call to the model ----------
async function aiAnswer(question, history, lang) {
  const reply = await ai.messages.create({
    model: MODEL,
    max_tokens: 500,
    system: `${SYSTEM}\n- The app is displayed in ${LANGUAGES[lang]}: use it if the language of the question is not clear.`,
    messages: [...history, { role: "user", content: question }],
  });
  const block = reply.content.find((b) => b.type === "text");
  if (!block) throw new Error("The model returned no text");
  return block.text;
}

// Keep only clean question/answer pairs: never trust what the browser sends
function cleanHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [q, a] = [raw[i], raw[i + 1]];
    if (q?.role !== "user" || a?.role !== "assistant") return [];
    if (typeof q.content !== "string" || typeof a.content !== "string") return [];
    if (!q.content.trim() || !a.content.trim()) return [];
    clean.push(
      { role: "user", content: q.content.slice(0, MAX_QUESTION) },
      { role: "assistant", content: a.content.slice(0, 3000) },
    );
  }
  return clean.slice(-MAX_HISTORY);
}

// Small protection against a visitor who sends too many questions
const visits = new Map();
setInterval(() => visits.clear(), 60_000).unref();
function limit(req, res, next) {
  const count = (visits.get(req.ip) || 0) + 1;
  visits.set(req.ip, count);
  if (count > MAX_PER_MINUTE) return res.status(429).json({ error: "Too many questions. Wait one minute." });
  next();
}

const app = express();
app.use(express.json({ limit: "50kb" }));

app.post("/api/ask", limit, async (req, res) => {
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (!question) return res.status(400).json({ error: "Empty question" });
  const lang = Object.hasOwn(LANGUAGES, req.body.lang) ? req.body.lang : "en";
  if (question.length > MAX_QUESTION) return res.status(400).json({ error: "Question too long" });

  try {
    const answer = OFFLINE
      ? await offlineAnswer(question, lang)
      : await aiAnswer(question, cleanHistory(req.body.history), lang);
    res.json({ answer });
  } catch (err) {
    console.error("AI error:", err.message);
    res.status(502).json({ error: "AI unavailable" });
  }
});

// Only the public files of the site: server.js and .env are never served
for (const dir of ["assets", "js", "pages"]) app.use("/" + dir, express.static(path.join(ROOT, dir)));
app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")));

app.listen(PORT, () => {
  console.log(`M3ak is ready (${OFFLINE ? "offline answers" : MODEL})`);
  console.log(`Open http://localhost:${PORT}/pages/app/assistant.html`);
});
