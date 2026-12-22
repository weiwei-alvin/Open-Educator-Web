import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getLang, setLang, translateText, translateTree, ZH } from "../i18n.js";

const PAGES = ["index.html", "academy.html", "knowledge.html", "studio.html",
  "growth.html", "about.html", "settings.html"];
const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("default is English: homepage main flow has no Chinese, every page loads i18n", async () => {
  const home = await read("index.html");
  const main = home.slice(home.indexOf('id="main"'), home.indexOf('class="site-footer"'));
  assert.doesNotMatch(main, /[\u4e00-\u9fff]/, "default English homepage");
  for (const page of PAGES)
    assert.ok((await read(page)).includes('src="i18n.js"'), `${page} loads i18n`);
  const storage = new Map();
  const fake = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) };
  assert.equal(getLang(fake, "en-US"), "en", "English browser fallback");
});

test("language choice persists in localStorage across pages", () => {
  const storage = new Map();
  const fake = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) };
  assert.equal(setLang("zh-Hant", fake), "zh-Hant");
  assert.equal(storage.get("oew-lang"), "zh-Hant");
  assert.equal(getLang(fake), "zh-Hant", "next page reads the stored choice");
  assert.equal(setLang("en", fake), "en");
  assert.equal(getLang(fake), "en");
  assert.equal(setLang("fr", fake), "en", "unknown values fall back to English");
});

test("zh-Hant covers nav, main flow, consent card, three cards, experiment designer", () => {
  const cases = {
    "Home": "首頁", "Academy": "學院", "Knowledge": "知識庫", "My Growth": "我的成長",
    "AI Settings": "AI 設定",
    "Show me one small step": "給我下一堂課的一小步",
    "Stuck in class? Tell us where, and try one small step in your next lesson.":
      "課卡住了？說說卡在哪，下一堂課先試這一小步。",
    "Step 2 of 3 · Before anything is sent": "第 2／3 步 · 送出前先確認",
    "What will be used to search the materials library": "會用來去教材庫查的",
    "Yes, look in the library": "好，去教材庫找",
    "No, I'll look myself": "不要，我自己找",
    "Card 1 · A ready-made resource": "卡片 1 · 一份現成教材",
    "Card 2 · From our materials library": "卡片 2 · 教材庫裡找到的",
    "Card 3 · Try this next lesson": "卡片 3 · 下一堂課先試這個",
    "One Small Step Next Lesson | Experiment Design": "下一堂課的一小步｜實驗設計",
    "What I think might be going on": "我覺得問題可能出在", "After-Class Report": "課後紀錄",
  };
  for (const [en, zh] of Object.entries(cases)) assert.equal(translateText(en), zh, en);
  assert.equal(translateText("3 courses found."), "找到 3 門課程。");
  assert.equal(translateText("Step 2 of 5: Evidence"), "第 2／5 步：證據");
  assert.ok(Object.keys(ZH).length > 500, "dictionary is substantial");
  assert.equal(translateText("My own classroom note"), "My own classroom note",
    "teacher text is left alone");
});

test("translateTree rewrites text, placeholders, and prefilled values only", () => {
  const textNode = (value, parent) => ({ nodeValue: value, parentElement: parent });
  const body = { tagName: "BODY", closest: () => null };
  const nodes = [textNode("  Academy  ", body), textNode("My own note", body)];
  const textarea = { value: "What I think might be going on" };
  const input = { value: "teacher typed this" };
  const search = {
    getAttribute: (a) => (a === "placeholder" ? "Search courses" : null),
    setAttribute(a, v) { this[a] = v; },
  };
  const root = {
    ownerDocument: { createTreeWalker: () => {
      let i = -1;
      return { nextNode: () => ++i < nodes.length, get currentNode() { return nodes[i]; } };
    } },
    querySelectorAll: (sel) => sel.startsWith("textarea") ? [textarea, input] : [search],
  };
  translateTree(root);
  assert.equal(nodes[0].nodeValue, "  學院  ");
  assert.equal(nodes[1].nodeValue, "My own note");
  assert.equal(textarea.value, "我覺得問題可能出在");
  assert.equal(input.value, "teacher typed this");
  assert.equal(search.placeholder, "搜尋課程");
});

test("no bilingual side-by-side titles: pages are English source, dictionary gives one zh title", async () => {
  for (const page of PAGES)
    assert.doesNotMatch(await read(page), /[\u4e00-\u9fff]/, `${page} has no hard-coded Chinese`);
  const knowledge = await read("knowledge.html");
  assert.ok(!knowledge.includes('class="area-head"><h3>Foundations of Education</h3><p'),
    "area head has no duplicate subtitle");
  for (const en of ["Foundations of Education", "Educational Foundations", "Structured",
    "Competency-based", "Just-in-time", "Project-based", "Self-directed inquiry", "Collaborative"])
    assert.ok(ZH[en], `dictionary covers ${en}`);
  assert.notEqual(ZH["Foundations of Education"], ZH["Educational Foundations"],
    "area and discipline zh titles differ, no repeated Chinese");
  const kg = await read("knowledge-graph-ui.js");
  assert.ok(!kg.includes("titleZh} · ${esc(n.titleEn"), "graph list shows one language");
});

test("nav current-page underline survives clean URLs", async () => {
  const nav = await read("nav.js");
  const norm = new Function(`${nav.match(/const norm = [^;]+;/)[0]} return norm;`)();
  assert.equal(norm("/academy"), norm("academy.html"));
  assert.equal(norm("/"), norm("index.html"));
  assert.equal(norm("/index.html"), norm("index.html"));
  assert.notEqual(norm("/growth"), norm("academy.html"));
});
