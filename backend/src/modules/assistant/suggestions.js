import { normalizeSearch } from "../../utils/search.js";
import { listForMatching } from "../services/services.service.js";

const MAX_SUGGESTIONS = 3;
const MIN_WORD = 4;
const FILLER = new Set(normalizeSearch(
  "want need have with what where when which this that from your about does make " +
  "veux voudrais besoin avec quoi quel quelle comment pour dans vous mon obtenir faire demande demander service services " +
  "اريد كيف اين ماذا يمكنني الحصول على هذا هذه خدمة طلب request get how",
).split(" "));

/** Services whose names share the most words with the question. Works without any AI provider. */
export async function suggestServices(question) {
  const words = [...new Set(normalizeSearch(question).split(" "))]
    .map((word) => word.replace(/^(?:ال|لل)(?=.{3})/u, ""))
    .filter((word) => word.length >= MIN_WORD && !FILLER.has(word));
  if (words.length === 0) return [];
  return (await listForMatching())
    .map(({ searchText, nameText, ...service }) => ({
      service,
      score: words.reduce((sum, word) => sum + (nameText.includes(word) ? 3 : searchText.includes(word) ? 1 : 0), 0),
    }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, MAX_SUGGESTIONS)
    .map(({ service }) => service);
}
