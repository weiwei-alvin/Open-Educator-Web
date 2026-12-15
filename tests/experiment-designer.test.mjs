import assert from "node:assert/strict";
import test from "node:test";
import { experimentMarkdown, renderExperimentDesigner, requestExperimentSuggestion, validateExperimentSuggestion } from "../experiment-designer.js";
import { StubDocument } from "./stub_document.mjs";

const original = { hypothesis: "hyp", change: "change", observation: "observe", report: "", transfer: "transfer" };
const suggestion = { hypothesis: "h-ai", change: "c-ai", observation: "o-ai", transfer: "t-ai" };
const settle = () => new Promise(resolve => setImmediate(resolve));

test("a BYOK failure retains the deterministic prefill, report and edits made during the request", async () => {
  globalThis.document = new StubDocument();
  try {
    let reject;
    let sent;
    const draft = { values: {...original}, challenge: "Speaking stalls", edited: new Set() };
    const { section } = renderExperimentDesigner(draft, {
      back() {}, download() {}, byok: true, makeSuggestion(input) {
        sent = input;
        return new Promise((_, no) => { reject = no; });
      },
    });
    const [h, , , report] = section.querySelectorAll("textarea");
    h.value = "edited hypothesis";
    h.dispatch("input");
    section.querySelectorAll("button").find(b => b.textContent.includes("Generate suggestions with my AI")).dispatch("click");
    assert.deepEqual(sent, { bottleneck: "Speaking stalls", hypothesis: "edited hypothesis" });
    report.value = "my actual report";
    report.dispatch("input");
    reject(new Error("provider unavailable"));
    await settle();
    assert.deepEqual(draft.values, { ...original, hypothesis: h.value, report: report.value });
    assert.match(section.querySelectorAll("p").map(n => n.textContent).join(" "), /fields and answers are unchanged/);
  } finally { delete globalThis.document; }
});

test("valid real suggestions fill only untouched planning fields, never classroom outcomes", async () => {
  globalThis.document = new StubDocument();
  try {
    const draft = { values: {...original}, challenge: "Speaking stalls", edited: new Set() };
    const { section } = renderExperimentDesigner(draft, {
      back() {}, download() {}, byok: true, makeSuggestion: async () => suggestion,
    });
    const change = section.querySelectorAll("textarea")[1];
    change.value = "teacher change";
    change.dispatch("input");
    section.querySelectorAll("button").find(b => b.textContent.includes("Generate suggestions with my AI")).dispatch("click");
    await settle();
    assert.deepEqual(draft.values, { ...suggestion, change: "teacher change", report: "" });
  } finally { delete globalThis.document; }
});

test("model contract rejects fabricated reporting and markdown keeps teacher-entered HTML inert", () => {
  assert.deepEqual(validateExperimentSuggestion(JSON.stringify(suggestion)), suggestion);
  assert.throws(() => validateExperimentSuggestion(JSON.stringify({ ...suggestion, report: "invented" })));
  assert.throws(() => validateExperimentSuggestion(JSON.stringify({ ...suggestion, change: "student@example.com" })));
  assert.match(experimentMarkdown({ ...original, hypothesis: "<img src=foo>" }), /&lt;img src=foo&gt;/);
});

test("configured BYOK makes exactly one tool-free request and rejects a mock route", async () => {
  const originalFetch = globalThis.fetch;
  const body = 'data: ' + JSON.stringify({ model: "example-real-model", choices: [{ delta: {content: JSON.stringify(suggestion)}, finish_reason: "stop" }] }) + '\n\ndata: [DONE]\n\n';
  const received = [];
  let route = "live";
  globalThis.fetch = async (url, init) => {
    received.push({url, json: JSON.parse(init.body)});
    return new Response(body, {headers: {"Content-Type": "text/event-stream", "X-Nsdeploy-LLM-Route": route}});
  };
  try {
    const engine = { byokKey: "fixture-provider-token", modelOverride: "example-real-model",
      top: {llm: { baseUrl: "https://provider.example/v1", apiKey: "fixture-provider-token" }} };
    const input = { bottleneck: "Speech stalls", hypothesis: "Try rehearsal" };
    assert.deepEqual(await requestExperimentSuggestion(engine, input), suggestion);
    assert.equal(received.length, 1);
    assert.equal(received[0].url, "https://provider.example/v1/chat/completions");
    assert.equal(received[0].json.tools, undefined);
    assert.equal(JSON.parse(received[0].json.messages[1].content).hypothesis, input.hypothesis);
    route = "mock";
    await assert.rejects(requestExperimentSuggestion(engine, input), /live model/);
    await assert.rejects(requestExperimentSuggestion({ ...engine, byokKey: "demo" }, input), /not ready/);
  } finally { globalThis.fetch = originalFetch; }
});

test("main flow sources contain no Chinese text", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const file of ["experiment-designer.js", "learning-map.js", "guided-demo.js"]) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /[\u4e00-\u9fff]/, `${file} must contain no Chinese characters`);
  }
});
