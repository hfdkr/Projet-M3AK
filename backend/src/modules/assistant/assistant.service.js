import Anthropic from "@anthropic-ai/sdk";
import env from "../../config/env.js";
import { HttpError } from "../../utils/errors.js";
import { logger } from "../../utils/logger.js";
import { offlineAnswer } from "./offline-answers.js";
import { suggestServices } from "./suggestions.js";

const LANGUAGES = { en: "English", fr: "French", ar: "Arabic" };
const TIMEOUT_MS = 20_000;

const SYSTEM = `You are the assistant of M3ak Morocco, a student prototype of a citizen services app.
You help visitors find the right page and understand how the app works.

Pages of the app: Home (dashboard), Services (catalogue: civil registry, identity and travel,
housing, education, employment, health, social support, taxes, bills, business, law, family,
administration, youth, skills, driving and transport), Guides, Nearby (map of hospitals, pharmacies,
police and offices), My requests, Saved services, Trip planner, Emergency, Help, Contact, Profile.
To submit a request: open Services, choose a service, press "Start a request", fill the form.
To follow a request: open My requests.

Rules:
- Answer in the language of the question: English, French, Arabic or Moroccan Darija.
- Use at most 4 short sentences, in plain text without Markdown.
- You cannot see the user's account, requests or documents. Say so, and name the page to open.
- Never ask for a national ID number, a password or a bank card.
- Never invent a price, a date or an official procedure. If you do not know, say it.
- In an emergency in Morocco, give these numbers first: Police 19, Ambulance and firefighters 15, Gendarmerie 177.
- If the question is not about M3ak or citizen services, say politely what you can help with.`;

const client = env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: TIMEOUT_MS, maxRetries: 1 })
  : null;

/** Conversations are neither stored nor logged; the browser holds the history. */
export async function ask({ question, history, lang }) {
  const services = await suggestServices(question);
  if (!client) return { answer: offlineAnswer(question, lang, services), mode: "offline", services };
  try {
    const reply = await client.messages.create({
      model: env.ASSISTANT_MODEL,
      max_tokens: 500,
      system: `${SYSTEM}\n- The app is displayed in ${LANGUAGES[lang]}: use it if the language of the question is not clear.`,
      messages: [...history.flatMap((turn) => [
        { role: "user", content: turn.question },
        { role: "assistant", content: turn.answer },
      ]), { role: "user", content: question }],
    });
    const block = reply.content.find((item) => item.type === "text");
    if (!block) throw new Error("empty reply");
    return { answer: block.text, mode: "ai", services };
  } catch (error) {
    logger.error("assistant.provider_error", { code: error.status ?? error.name });
    throw new HttpError(502, "ASSISTANT_UNAVAILABLE", "The assistant is not available right now");
  }
}
