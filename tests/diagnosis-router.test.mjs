import assert from "node:assert/strict";
import test from "node:test";
import {
  FREE_AI_BADGE,
  buildAlternativeViewpoint,
  createLearningMapState,
  mountLearningMap,
  resolveDiagnosis,
  routeBottleneck,
} from "../learning-map.js";
import { experimentPrefill } from "../experiment-designer.js";
import { handleRequest, parseDiagnosis } from "../workers/oew-free-ai/worker.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";

const collectText = (node) =>
  [node?.textContent || "", ...(node?.children || []).map(collectText)].join(" ");

const syntheticDiagnosis = {
  shortTitle: "Parent message load",
  hypotheses: [
    { statement: "Parents message daily because no predictable progress update exists for them.", testMethod: "Count repeat questions this week." },
    { statement: "Reply length varies, so short replies read as dismissal and trigger follow-ups.", testMethod: "Compare reply length with follow-up rate." },
    { statement: "No agreed reply window exists, so every message feels urgent to both sides.", testMethod: "Announce a reply window and count messages." },
  ],
  alternativeViewpoint: "Frequent messages may signal trust and investment, not distrust — the load is a channel design problem.",
  practice: { title: "Fixed update rhythm", description: "One scheduled progress note replaces many ad-hoc replies.", context: "Classes with heavy parent messaging." },
  experiment: {
    title: "Scheduled update instead of ad-hoc replies",
    steps: ["Send one group progress note on a fixed day.", "Reply to individual messages with a pointer to the note.", "Count individual messages this week."],
    noAiTransferCheck: "Next month, check whether parents use the scheduled note without AI drafting help.",
  },
};

test("Chinese keyword routing hits distinct trees, never the grammar default", () => {
  const cases = [
    ["學生不開口，口說練習全班沉默", "speaking"],
    ["文法考試很好但寫作寫不出句子", "grammar"],
    ["我的學生背不起來單字", "vocabulary"],
    ["學生詞彙記不住，背誦完就忘記單字", "vocabulary"],
    ["My students cannot memorize vocabulary", "vocabulary"],
    ["我批改作業寫很多評語，學生只看分數不訂正", "feedback"],
    ["備課花太多時間，教案教材一直重做", "lesson-prep"],
    ["班上程度落差大，有人跟不上有人覺得太簡單", "level-gap"],
    ["班級經營很難，學生一直滑手機吵鬧", "classroom-management"],
    ["學生沒興趣不想學，學習動機很低", "motivation"],
  ];
  const seen = new Set();
  for (const [input, expected] of cases) {
    const routed = routeBottleneck(input);
    assert.equal(routed.presetId, expected, input);
    assert.equal(routed.routingMode, "keyword-routed");
    assert.ok(routed.matchedKeywords.length > 0);
    assert.match(routed.routingLabel, /no AI was called/i);
    seen.add(routed.preset.hypotheses[0].id);
  }
  assert.equal(seen.size, new Set(cases.map((c) => c[1])).size, "different trees give different diagnoses");
  const unmatched = routeBottleneck("家長每天傳訊息問進度，我回覆花很多時間");
  assert.equal(unmatched.presetId, null);
  assert.equal(unmatched.routingMode, "unmatched");
});

test("unmatched input uses free AI (synthetic response) and quotes the input", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) });
    return { ok: true, status: 200, json: async () => ({ ok: true, diagnosis: syntheticDiagnosis }) };
  };
  const input = "家長每天傳訊息問進度，我回覆花很多時間";
  const state = await resolveDiagnosis(input, { fetchImpl, storage: { getItem: () => null } });
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /oew-free-ai\.alvinthisis\.workers\.dev\/diagnose/);
  assert.equal(calls[0].body.bottleneck, input);
  assert.equal(state.routingMode, "free-ai");
  assert.match(state.routingLabel, /AI-generated diagnosis \(free Cloudflare Workers AI\)/);
  assert.ok(state.routingLabel.includes(input), "routing label quotes the input");
  assert.equal(state.hypotheses.length, 3);
  assert.match(state.hypotheses[0].statement, /Parents message daily/);
  assert.ok(state.evidenceHighlights[0].includes(input));
  const viewpoint = buildAlternativeViewpoint({}, state.presetId, { tree: state.tree, routingMode: state.routingMode });
  assert.equal(viewpoint.modeBadge, FREE_AI_BADGE);
  // Experiment prefill quotes the bottleneck too.
  state.result = { cards: { experiment: state.tree.experiment } };
  const prefill = experimentPrefill(state);
  assert.ok(prefill.observation.includes(input.slice(0, 40)), "experiment prefill quotes input");
});

test("BYOK key routes unmatched input to the teacher's own AI first", async () => {
  const storage = { getItem: (k) => (k === "nsweb-byok-tab-key" ? "sk-live-test" : null) };
  let freeCalls = 0;
  const fetchImpl = async () => { freeCalls += 1; throw new Error("should not be called"); };
  const state = await resolveDiagnosis("家長每天傳訊息問進度", {
    fetchImpl, storage,
    byokDiagnose: async () => syntheticDiagnosis,
  });
  assert.equal(state.routingMode, "byok-ai");
  assert.match(state.routingLabel, /your own AI \(BYOK\)/);
  assert.equal(freeCalls, 0);

  // BYOK failure falls back to free AI, labeled.
  const fallback = await resolveDiagnosis("家長每天傳訊息問進度", {
    storage,
    byokDiagnose: async () => { throw new Error("provider down"); },
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ diagnosis: syntheticDiagnosis }) }),
  });
  assert.equal(fallback.routingMode, "free-ai");
  assert.match(fallback.routingLabel, /Your AI was unavailable, so the free AI was used/);
});

test("AI failure falls back to generic diagnosis with honest label and self-select", async () => {
  const state = await resolveDiagnosis("家長每天傳訊息問進度", {
    storage: { getItem: () => null },
    fetchImpl: async () => ({ ok: false, status: 502, json: async () => ({}) }),
  });
  assert.equal(state.routingMode, "generic-fallback");
  assert.equal(state.presetId, "generic");
  assert.match(state.routingLabel, /AI diagnosis was unavailable/);
  assert.match(state.routingLabel, /pick the closest type/);

  // Self-selected type re-routes deterministically.
  const picked = createLearningMapState(state.bottleneck, "classroom-management");
  assert.equal(picked.routingMode, "self-selected");
  assert.match(picked.routingLabel, /no AI was called/i);
});

test("mount: unmatched input shows loading, then AI hypotheses and type picker", async () => {
  globalThis.document = StubDocument.homepage();
  try {
    const root = new StubElement("div");
    const input = new StubElement("textarea");
    input.value = "家長每天傳訊息問進度，我回覆花很多時間";
    const submit = new StubElement("button");
    const app = mountLearningMap(root, {
      doc: globalThis.document, textarea: input, submitBtn: submit, presetButtons: [],
      storage: { getItem: () => null },
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ diagnosis: syntheticDiagnosis }) }),
    });
    await app.startFlow(input.value, null);
    assert.equal(app.getState(), null, "no model call until explicit consent");
    root.querySelectorAll("button").find(b => b.textContent.includes("Allow once")).dispatch("click");
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(app.getState().routingMode, "free-ai");
    const text = collectText(root);
    assert.ok(text.includes(input.value), "step 1 quotes the typed bottleneck");
    assert.match(text, /Parents message daily/);
    assert.match(text, /None of these fit\? Pick another type:/);
  } finally { delete globalThis.document; }
});

test("free-AI worker: origin gate, CORS, synthetic AI, identifier block", async () => {
  const env = { AI: { run: async () => ({ response: JSON.stringify(syntheticDiagnosis) }) } };
  const post = (origin, bottleneck) => new Request("https://oew-free-ai.alvinthisis.workers.dev/diagnose", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.9" },
    body: JSON.stringify({ bottleneck }),
  });
  const ok = await handleRequest(post("https://open-educator-web.pages.dev", "家長每天傳訊息"), env);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Access-Control-Allow-Origin"), "https://open-educator-web.pages.dev");
  assert.equal((await ok.json()).diagnosis.shortTitle, "Parent message load");

  const badOrigin = await handleRequest(post("https://evil.example", "x"), env);
  assert.equal(badOrigin.status, 403);

  const preflight = await handleRequest(new Request("https://oew-free-ai.alvinthisis.workers.dev/diagnose", {
    method: "OPTIONS", headers: { Origin: "https://open-educator-web.pages.dev" },
  }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");

  const identifier = await handleRequest(
    post("https://open-educator-web.pages.dev", "contact student@school.edu"), env);
  assert.equal(identifier.status, 400);

  assert.throws(() => parseDiagnosis({ response: "no json here" }), /did not return JSON/);
  assert.equal(parseDiagnosis({ choices: [{ message: { content: JSON.stringify(syntheticDiagnosis) } }] }).hypotheses.length, 3);
});
