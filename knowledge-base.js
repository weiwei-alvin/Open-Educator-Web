// Knowledge base search: pure logic, no DOM. The page (knowledge-page.js)
// joins three same-origin files: knowledge-graph.json (concept ids, titles,
// disciplines, links), knowledge-base.json (the teacher-facing wording in
// both languages), and core-disciplines.json (discipline names).
//
// Search accepts a teacher's own words ("學生背了就忘", "students forget words
// the next day"), a concept name, or both languages. Nothing is sent
// anywhere: matching runs in the browser. When nothing matches, search
// returns no results rather than the nearest unrelated concept; close-but-
// not-good-enough entries come back separately as suggestions.

export const TYPES = ["concept", "practice", "assessment"];
export const LEVELS = ["basic", "advanced"];
// How many discipline tags show before "More". The row never grows past
// this, so 21 or 50 disciplines use the same layout.
export const VISIBLE_TAGS = 8;
// Past this many tags, the expanded list gets its own "find a discipline" box.
export const TAG_FILTER_THRESHOLD = 24;

const HAN = /[\u3400-\u9fff\uf900-\ufaff]/;
const MATCH = 0.6;      // share of the query that must match a title or saying
const MATCH_TEXT = 0.75; // stricter for longer explanation text
const SUGGEST = 0.3;

// Words that carry no meaning for matching in a teacher's sentence.
const EN_STOP = new Set(("a an and are as at be but by can cant can't class do does dont don't " +
  "for from get gets got how i in is it its just keep keeps me my not of on or our so " +
  "student students teacher teachers that the their them they this to too very was we what " +
  "when why will with won't wont you your").split(" "));
// Two-character chunks that appear in nearly every teacher sentence.
const ZH_STOP = new Set(["學生", "老師", "我的", "他們", "上課", "課堂", "一直", "總是", "還是",
  "怎麼", "什麼", "為什", "麼辦", "可以", "就是", "不會", "沒有", "我們", "大家", "班上", "的時"]);

export function normalize(text) {
  return String(text ?? "").normalize("NFKC").toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{N}']+/gu, " ").trim();
}

function stem(word) {
  let w = word.replace(/'s$/, "");
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("es") && !w.endsWith("ses")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

function latinTokens(text) {
  return normalize(text).replace(HAN, " ").split(/\s+/)
    .filter((w) => w && !HAN.test(w) && !EN_STOP.has(w) && (w.length > 1 || /\d/.test(w)))
    .map(stem);
}

function hanRun(text) {
  return [...normalize(text)].filter((c) => HAN.test(c)).join("");
}

function bigrams(run) {
  const out = new Set();
  for (let i = 0; i < run.length - 1; i += 1) out.add(run.slice(i, i + 2));
  return out;
}

// Share of the query found in one piece of text, 0..1.
export function coverage(query, text) {
  const qHan = hanRun(query);
  const tHan = hanRun(text);
  const qLat = latinTokens(query);
  let parts = 0;
  let score = 0;
  if (qHan.length) {
    parts += 1;
    if (tHan.includes(qHan) || (tHan.length >= 2 && qHan.includes(tHan))) score += 1;
    else {
      let qb = [...bigrams(qHan)].filter((b) => !ZH_STOP.has(b));
      if (!qb.length) qb = [...bigrams(qHan)];
      const tb = bigrams(tHan);
      if (qHan.length === 1) score += tHan.includes(qHan) ? 1 : 0;
      else if (qb.length) score += qb.filter((b) => tb.has(b)).length / qb.length;
    }
  }
  if (qLat.length) {
    parts += 1;
    const tLat = new Set(latinTokens(text));
    const hit = qLat.filter((w) => tLat.has(w) ||
      (w.length >= 4 && [...tLat].some((t) => t.length >= 4 && (t.startsWith(w) || w.startsWith(t)))));
    score += hit.length / qLat.length;
  }
  return parts ? score / parts : 0;
}

// Join the three data files into one list of searchable entries.
export function buildIndex(graph, base, disciplines) {
  const wording = new Map((base?.entries || []).map((e) => [e.id, e]));
  const discNames = new Map((disciplines?.disciplines || []).map((d) =>
    [d.id, { zh: d.titleZh, en: d.titleEn }]));
  const startHere = base?.startHere || [];
  const entries = [];
  for (const node of graph?.nodes || []) {
    const w = wording.get(node.id);
    if (!w) continue;
    const discs = [node.primaryDisciplineId,
      ...node.referencedByDisciplineIds.filter((d) => d !== node.primaryDisciplineId)];
    entries.push({
      id: node.id,
      title: { zh: node.titleZh, en: node.titleEn },
      graphDefinitionZh: node.definitionZh,
      type: w.type,
      level: w.level,
      disciplineIds: discs.filter((d) => discNames.has(d)),
      courseIds: node.courseIds || [],
      zh: w.zh,
      en: w.en,
      start: startHere.indexOf(node.id),
    });
  }
  const byId = new Map(entries.map((e) => [e.id, e]));
  const related = new Map(entries.map((e) => [e.id, []]));
  for (const edge of graph?.edges || []) {
    if (!byId.has(edge.from) || !byId.has(edge.to)) continue;
    related.get(edge.from).push(edge.to);
    related.get(edge.to).push(edge.from);
  }
  for (const e of entries) e.relatedIds = [...new Set(related.get(e.id))];
  // Tags: every discipline with at least one concept, most concepts first.
  const counts = new Map();
  for (const e of entries) for (const d of e.disciplineIds) counts.set(d, (counts.get(d) || 0) + 1);
  const tags = [...discNames.entries()]
    .filter(([id]) => counts.has(id))
    .map(([id, name]) => ({ id, name, count: counts.get(id) }))
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
  return { entries, byId, tags, discNames };
}

function scoreEntry(entry, query) {
  const strong = [entry.title.zh, entry.title.en, ...entry.zh.says, ...entry.en.says];
  const text = [entry.zh.plain, entry.en.plain];
  const best = Math.max(0, ...strong.map((s) => coverage(query, s)));
  const bestText = Math.max(0, ...text.map((s) => coverage(query, s)));
  const matched = best >= MATCH || bestText >= MATCH_TEXT;
  return { matched, score: Math.max(best, bestText * 0.8), near: Math.max(best, bestText) };
}

const byStart = (a, b) =>
  (a.start < 0) - (b.start < 0) || a.start - b.start ||
  LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.id.localeCompare(b.id);

// mode: "start" (nothing typed, no filter), "filter", "search", "none".
export function search(index, { query = "", disciplineIds = [] } = {}) {
  const q = String(query).trim();
  const picked = new Set(disciplineIds.filter((d) => index.discNames.has(d)));
  const inPicked = (e) => !picked.size || e.disciplineIds.some((d) => picked.has(d));
  if (!q) {
    if (!picked.size) {
      const results = index.entries.filter((e) => e.start >= 0).sort(byStart);
      return { mode: "start", results, suggestions: [], outsideFilter: 0 };
    }
    return { mode: "filter", results: index.entries.filter(inPicked).sort(byStart),
      suggestions: [], outsideFilter: 0 };
  }
  const scored = index.entries.map((e) => ({ e, ...scoreEntry(e, q) }));
  const order = (a, b) => b.score - a.score ||
    LEVELS.indexOf(a.e.level) - LEVELS.indexOf(b.e.level) || a.e.id.localeCompare(b.e.id);
  const hits = scored.filter((s) => s.matched).sort(order);
  const results = hits.filter((s) => inPicked(s.e)).map((s) => s.e);
  if (results.length) return { mode: "search", results, suggestions: [], outsideFilter: 0 };
  const outsideFilter = hits.length;
  const suggestions = scored
    .filter((s) => !s.matched && s.near >= SUGGEST && inPicked(s.e))
    .sort((a, b) => b.near - a.near || order(a, b)).slice(0, 3).map((s) => s.e);
  return { mode: "none", results: [], suggestions, outsideFilter };
}

// Which tags show in the collapsed row: the busiest ones, plus any the
// teacher has already picked so a choice never disappears behind "More".
export function visibleTags(tags, selected = [], limit = VISIBLE_TAGS) {
  const chosen = new Set(selected);
  const top = tags.slice(0, limit);
  const extra = tags.slice(limit).filter((t) => chosen.has(t.id));
  return { shown: [...top, ...extra], hidden: tags.length - top.length - extra.length };
}

export function readState(searchString = "") {
  const p = new URLSearchParams(searchString);
  return {
    query: p.get("q") || "",
    disciplineIds: (p.get("d") || "").split(",").filter(Boolean),
    concept: p.get("concept") || "",
  };
}

export function writeState({ query = "", disciplineIds = [], concept = "" } = {}) {
  const p = new URLSearchParams();
  if (query.trim()) p.set("q", query.trim());
  if (disciplineIds.length) p.set("d", disciplineIds.join(","));
  if (concept) p.set("concept", concept);
  const s = p.toString();
  return s ? `?${s}` : "";
}
