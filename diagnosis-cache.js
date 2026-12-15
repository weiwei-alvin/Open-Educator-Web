// On-device, opt-in candidate pool. No external embeddings, accounts or raw
// classroom notes. A match is a suggestion, never an automatic diagnosis.
import { assertNoIdentifierText } from "./packages/oaw-privacy-guard/index.js";
import { readLocal, writeLocal } from "./local-store.js";
export const DIAGNOSIS_CACHE_KEY = "oew-diagnosis-cache-v1";
export const LEARNING_DRAFT_KEY = "oew-learning-input-v1";
const LIMIT = 30;
const TTL = 90 * 86400000;
const aliases = [
  [/家長|父母|parents?|guardians?/giu, " parent "],
  [/訊息|信息|聯繫|聯絡|messages?|texts?|contact/giu, " message "],
  [/回覆|回复|回應|respond|repl(?:y|ies|ying)/giu, " reply "],
  [/進度|進展|progress|updates?/giu, " progress "],
  [/時間|耗時|time|hours?/giu, " time "],
  [/每天|每日|頻繁|daily|every day|frequent/giu, " daily "],
  [/學生|學習者|learners?|students?/giu, " learner "],
  [/背不起來|記不住|忘記|忘了|cannot remember|forget|memorize|memorise/giu, " recall "],
  [/單字|詞彙|字彙|生字|vocabulary|words?/giu, " vocabulary "],
];
function tokens(text) {
  let normalized = String(text).normalize("NFKC").toLowerCase();
  for (const [pattern, replacement] of aliases) normalized = normalized.replace(pattern, replacement);
  const out = new Set(normalized.match(/[a-z0-9]{2,}/g) || []);
  for (const segment of normalized.match(/[\p{Script=Han}]+/gu) || []) {
    for (let i = 0; i < segment.length - 1; i++) out.add(segment.slice(i, i + 2));
  }
  return out;
}
export function similarity(a, b) {
  if (String(a).trim().toLowerCase() === String(b).trim().toLowerCase()) return 1;
  const x = tokens(a), y = tokens(b);
  if (!x.size || !y.size) return 0;
  const common = [...x].filter(t => y.has(t)).length;
  return common / Math.sqrt(x.size * y.size);
}
function safeText(text) {
  const value = String(text || "").trim().slice(0, 500);
  if (!value) throw Error("Empty cache input.");
  assertNoIdentifierText(value);
  return value;
}
function entries(storage, now) {
  const list = readLocal(storage, DIAGNOSIS_CACHE_KEY, []);
  return (Array.isArray(list) ? list : []).filter(item => item &&
    typeof item.input === "string" && Number.isFinite(item.savedAt) &&
    item.savedAt <= now && now - item.savedAt < TTL &&
    ["en", "zh-Hant"].includes(item.lang)).slice(0, LIMIT);
}
export function saveDiagnosisCandidate(storage, { input, diagnosis, lang, consent }, validate, now = Date.now()) {
  if (consent !== true) return false;
  const safeInput = safeText(input);
  const safeDiagnosis = validate(diagnosis);
  assertNoIdentifierText(safeDiagnosis);
  if (!["en", "zh-Hant"].includes(lang)) throw Error("Unsupported cache language.");
  const list = entries(storage, now).filter(x => x.input !== safeInput || x.lang !== lang);
  return writeLocal(storage, DIAGNOSIS_CACHE_KEY,
    [{ input: safeInput, diagnosis: safeDiagnosis, lang, savedAt: now }, ...list].slice(0, LIMIT));
}
export function diagnosisCandidates(storage, input, lang, validate, now = Date.now()) {
  let query;
  try { query = safeText(input); } catch { return []; }
  const candidates = [];
  for (const item of entries(storage, now)) {
    if (item.lang !== lang) continue;
    try {
      const previous = safeText(item.input), diagnosis = validate(item.diagnosis);
      const score = similarity(query, previous);
      if (score >= 0.55) candidates.push({ input: previous, diagnosis, score });
    } catch { /* malformed or unsafe saved entry: ignore */ }
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 3);
}
