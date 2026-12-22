import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { PRESETS, routeBottleneck, mountLearningMap, validateDiagnosisPayload, buildConsentPreviewFromState, CACHE_BADGE, buildAlternativeViewpoint } from "../learning-map.js";
import { diagnosisCandidates, saveDiagnosisCandidate, DIAGNOSIS_CACHE_KEY, LEARNING_DRAFT_KEY, similarity } from "../diagnosis-cache.js";
import { getLang, translateText, ZH } from "../i18n.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";

const store = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
};
const input = "家長每天傳訊息問進度，我回覆花很多時間";
const candidate = {
  shortTitle: "家長溝通", hypotheses: [
    { statement: "缺少固定回覆時段", testMethod: "記錄一週回覆時間" },
    { statement: "缺少共用進度摘要", testMethod: "試行週報" },
    { statement: "通知管道分散", testMethod: "統一聯繫方式" },
  ],
  alternativeViewpoint: "先確認家長最常詢問的內容",
  practice: { title: "週報", description: "每週提供共同摘要", context: "課堂進度溝通" },
  experiment: { title: "固定回覆時段", steps: ["記錄原先時間", "安排固定時段", "比較一週紀錄"], noAiTransferCheck: "下週比較耗時" }
};
const collect = node => [node.textContent || "", ...(node.children || []).map(collect)].join(" ");
const click = (root, value) => {
  const b = root.querySelectorAll("button").find(x => x.textContent.includes(value));
  assert.ok(b, value);
  b.dispatch("click");
};

test("literal user sentence selects independent vocabulary tree, never grammar or invented class data", async () => {
  const doc = StubDocument.homepage(); globalThis.document = doc;
  const textarea = new StubElement("textarea"); textarea.value = "我的學生背不起來單字";
  const root = new StubElement("div"), submit = new StubElement("button"), draft = store();
  let calls = 0;
  const app = mountLearningMap(root, { doc, textarea, submitBtn: submit, presetButtons: [], draftStorage: draft,
    cacheStorage: store(), fetchImpl: async () => { calls++; throw Error("unexpected"); } });
  submit.dispatch("click");
  assert.equal(app.getState().presetId, "vocabulary");
  assert.deepEqual(app.getState().hypotheses.map(h=>h.id), ["vocabulary-retrieval","vocabulary-spacing","vocabulary-context"]);
  assert.ok(!PRESETS.grammar.keywords.includes("vocabulary"));
  assert.equal(calls, 0);
  assert.match(collect(root), /common causes we wrote in advance — no AI was called/);
  assert.doesNotMatch(collect(root), /24\/28|86%|32%/);
  const preview = buildConsentPreviewFromState(app.getState());
  assert.doesNotMatch(preview.previewText, /24\/28|86%|32%/);
  click(root, "Look for ready-made materials →");
  assert.match(collect(root), /Privacy check: passed. Your data has not been sent/);
  assert.match(collect(root), /Open Stack is our open materials library/);
  assert.equal(root.querySelectorAll("details").length, 2);
  for (const d of root.querySelectorAll("details")) assert.notEqual(d.open, true);
  click(root, "Describe it again");
  assert.equal(app.getState(), null);
  assert.equal(textarea.value, "我的學生背不起來單字");
  assert.equal(JSON.parse(draft.getItem(LEARNING_DRAFT_KEY)).input, textarea.value);
  const another = new StubElement("textarea");
  mountLearningMap(new StubElement("div"), { doc, textarea: another, presetButtons: [], draftStorage: draft });
  assert.equal(another.value, textarea.value);
  assert.equal(calls, 0);
  delete globalThis.document;
});

test("opt-in de-identified bounded cache, ranked similar candidates, expiry and no credential persistence", () => {
  const db = store(), now = 1_000_000;
  assert.equal(saveDiagnosisCandidate(db, { input, diagnosis: candidate, lang:"zh-Hant", consent: false }, validateDiagnosisPayload, now), false);
  assert.equal(db.getItem(DIAGNOSIS_CACHE_KEY), null);
  assert.throws(() => saveDiagnosisCandidate(db, { input:"student@school.edu", diagnosis:candidate, lang:"zh-Hant", consent:true }, validateDiagnosisPayload, now));
  assert.equal(db.getItem(DIAGNOSIS_CACHE_KEY), null);
  assert.equal(saveDiagnosisCandidate(db, { input, diagnosis:candidate, lang:"zh-Hant", consent:true }, validateDiagnosisPayload, now), true);
  assert.ok(similarity(input, "父母每日聯絡詢問進展，回應很耗時") >= 0.55);
  assert.equal(diagnosisCandidates(db, input, "zh-Hant", validateDiagnosisPayload, now).length, 1);
  assert.equal(diagnosisCandidates(db, "月考要怎麼出題", "zh-Hant", validateDiagnosisPayload, now).length, 0);
  assert.equal(diagnosisCandidates(db, input, "en", validateDiagnosisPayload, now).length, 0);
  assert.equal(diagnosisCandidates(db, input, "zh-Hant", validateDiagnosisPayload, now + 100*86400000).length, 0);
});

test("UI candidate reuse is explicit and sends no AI requests", async () => {
  const doc = StubDocument.homepage(); globalThis.document = doc;
  const db = store(), draft = store();
  // Node's language is English by default; candidate uses the same site language.
  saveDiagnosisCandidate(db, { input, diagnosis:candidate, lang:getLang(), consent:true }, validateDiagnosisPayload);
  let calls = 0;
  const root = new StubElement("div");
  const app = mountLearningMap(root, { doc, presetButtons: [], cacheStorage:db, draftStorage:draft,
    fetchImpl: async()=>{ calls++; throw Error("unexpected fetch"); } });
  await app.startFlow(input);
  assert.equal(app.getState(), null);
  assert.match(collect(root), /Similar saved suggestions/);
  assert.equal(calls,0);
  click(root, "Use saved suggestion");
  assert.equal(app.getState().routingMode, "cache-hit");
  assert.match(collect(root), /Cache hit/);
  const viewpoint = buildAlternativeViewpoint({}, app.getState().presetId, { tree: app.getState().tree, routingMode: "cache-hit" });
  assert.equal(viewpoint.modeBadge, CACHE_BADGE);
  assert.equal(calls,0);
  delete globalThis.document;
});

test("browser locale and all 56 short-course core headings have Traditional Chinese UI translations", async () => {
  const db=store();
  assert.equal(getLang(db,"zh-TW"),"zh-Hant");
  assert.equal(getLang(db,"en-US"),"en");
  db.setItem("oew-lang","en");
  assert.equal(getLang(db,"zh-TW"),"en");
  const data = JSON.parse(await readFile(new URL("../micro-modules.json", import.meta.url)));
  const headings = data.modules.flatMap(m=>m.coreConcepts.map(c=>c.heading));
  assert.ok(headings.length >= 56);
  for (const h of headings) assert.ok(ZH[h] && /[\u4e00-\u9fff]/.test(translateText(h)), h);
  assert.equal(translateText("Example only — not your classroom data."),"示範數據，不是你的班級。");
  assert.equal(translateText("Privacy check: passed. Your data has not been sent."),"隱私檢查：通過，你的資料沒有送出");
  assert.equal(translateText("Continue →"), "繼續 →");
  assert.equal(translateText("group"), "團體課堂");
  assert.match(translateText("Focus skills: d03-learning-sciences.memory-retrieval"), /^重點教學能力：[^a-z]+$/);
  assert.match(translateText(data.modules[1].title), /看見沉默背後的學習者/);
  assert.match(translateText("Next unit: Evidence before activities →"), /下一單元：先想證據/);
});
