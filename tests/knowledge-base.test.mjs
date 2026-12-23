import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  buildIndex, search, visibleTags, readState, writeState, coverage,
  TYPES, LEVELS, VISIBLE_TAGS, TAG_FILTER_THRESHOLD,
} from "../knowledge-base.js";

const json = async (f) => JSON.parse(await readFile(new URL(`../${f}`, import.meta.url), "utf8"));
const graph = await json("knowledge-graph.json");
const base = await json("knowledge-base.json");
const discs = await json("core-disciplines.json");
const index = buildIndex(graph, base, discs);
const top = (query, d = []) => search(index, { query, disciplineIds: d }).results[0]?.id;

test("every knowledge-graph concept has teacher wording in both languages", () => {
  assert.equal(index.entries.length, graph.nodes.length);
  for (const e of base.entries) {
    assert.ok(TYPES.includes(e.type), `${e.id} type`);
    assert.ok(LEVELS.includes(e.level), `${e.id} level`);
    for (const lang of ["zh", "en"]) {
      for (const field of ["plain", "example", "tryNext"])
        assert.ok(e[lang][field]?.length > 10, `${e.id} ${lang}.${field}`);
      assert.ok(e[lang].says.length >= 2, `${e.id} ${lang}.says`);
    }
    assert.match(e.zh.plain, /[\u4e00-\u9fff]/, `${e.id} zh is Chinese`);
    assert.doesNotMatch(e.en.plain, /[\u4e00-\u9fff]/, `${e.id} en has no Chinese`);
  }
});

test("teacher copy avoids engineer and paper wording, and stays honest", () => {
  const text = JSON.stringify(base.entries);
  for (const banned of ["以證據為本", "假設", "瓶頸", "evidence-based", "hypothes", "bottleneck"])
    assert.ok(!text.toLowerCase().includes(banned.toLowerCase()), banned);
  assert.equal(base.status, "draft-not-expert-reviewed");
  assert.equal(base.teacherReports, 0, "no claimed teacher use until there is some");
});

test("teachers' own words find the right concept, in Chinese and English", () => {
  assert.equal(top("學生背了就忘"), "KN-RETRIEVAL-PRACTICE");
  assert.equal(top("記憶提取"), "KN-RETRIEVAL-PRACTICE");
  assert.equal(top("students forget words the next day"), "KN-RETRIEVAL-PRACTICE");
  assert.equal(top("分組活動不開口"), "KN-PARTICIPATION-STRUCTURES");
  assert.equal(top("quiet in group work"), "KN-PARTICIPATION-STRUCTURES");
  assert.equal(top("回饋沒人看"), "KN-ACTIONABLE-FEEDBACK");
  assert.equal(top("They pass the grammar test, but can't use it in writing"), "KN-DECLARATIVE-PROCEDURAL");
  assert.equal(top("支架"), "KN-SCAFFOLDING");
  assert.equal(top("scaffolding"), "KN-SCAFFOLDING");
});

test("nothing found means nothing shown, not unrelated results", () => {
  for (const q of ["pizza recipe", "xyzzy", "天氣很冷"]) {
    const r = search(index, { query: q });
    assert.equal(r.mode, "none", q);
    assert.equal(r.results.length, 0, q);
  }
  const filtered = search(index, { query: "學生背了就忘", disciplineIds: ["DISC-20"] });
  assert.equal(filtered.mode, "none");
  assert.ok(filtered.outsideFilter >= 1, "offers to search all disciplines instead");
  assert.ok(coverage("學生背了就忘", "背了就忘") === 1);
});

test("start state shows only a few picked concepts, never the whole list", () => {
  const r = search(index, {});
  assert.equal(r.mode, "start");
  assert.ok(r.results.length > 0 && r.results.length <= 8);
  assert.deepEqual(r.results.map((e) => e.id), base.startHere);
});

test("discipline tags filter with OR, multi-select, and unknown ids are ignored", () => {
  const one = search(index, { disciplineIds: ["DISC-03"] }).results;
  const two = search(index, { disciplineIds: ["DISC-03", "DISC-06"] }).results;
  assert.ok(one.length && two.length > one.length);
  assert.ok(two.every((e) => e.disciplineIds.some((d) => d === "DISC-03" || d === "DISC-06")));
  assert.equal(search(index, { disciplineIds: ["DISC-99"] }).mode, "start");
  assert.equal(index.tags.length, 21);
});

test("tag row stays the same size from 21 to 50 disciplines", () => {
  const fifty = Array.from({ length: 50 }, (_, i) => ({ id: `D${i}`, count: 50 - i }));
  const collapsed = visibleTags(fifty, []);
  assert.equal(collapsed.shown.length, VISIBLE_TAGS);
  assert.equal(collapsed.hidden, 50 - VISIBLE_TAGS);
  const picked = visibleTags(fifty, ["D40"]);
  assert.ok(picked.shown.some((t) => t.id === "D40"), "a picked tag never hides behind More");
  assert.ok(50 > TAG_FILTER_THRESHOLD && 21 < TAG_FILTER_THRESHOLD, "find-a-discipline box only once the list is long");
});

test("search state round-trips through the URL", () => {
  const s = { query: "背了就忘", disciplineIds: ["DISC-03", "DISC-06"], concept: "KN-TRANSFER" };
  assert.deepEqual(readState(writeState(s)), s);
  assert.equal(writeState({}), "");
});

test("knowledge page is search-first, uses the homepage poster look, and drops the list wall", async () => {
  const page = await readFile(new URL("../knowledge.html", import.meta.url), "utf8");
  assert.match(page, /<body class="home-poster kb-page">/);
  assert.ok(page.includes('src="knowledge-page.js"') && page.includes('href="knowledge.css"'));
  assert.ok(page.includes("Free · no sign-up needed"), "free and no sign-up in the first screen");
  assert.ok(!page.includes('class="area-head"'), "no category wall of all disciplines");
  const css = await readFile(new URL("../knowledge.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /#[0-9a-f]{3,6}\b/i, "no new raw colours");
  const js = await readFile(new URL("../knowledge-page.js", import.meta.url), "utf8");
  assert.ok(js.includes("notReviewed") && js.includes("noReports"), "honest labels on concept pages");
});
