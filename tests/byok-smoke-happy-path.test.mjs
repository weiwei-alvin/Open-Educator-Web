import assert from "node:assert/strict";
import test from "node:test";
import { runByokSmoke } from "./byok-smoke.mjs";

const key = "offline-synthetic-key-never-write-or-log";
const diagnosis = {
  hypotheses: [{
    statement: "Selected-response recognition may not transfer to free-writing retrieval.",
    supportingEvidence: ["24/28 selected responses were correct; accurate free-writing use was 32%."],
    opposingEvidence: ["The tasks may differ in difficulty and scoring conditions."],
    missingInformation: ["A parallel-task baseline and scoring rubric are not available."],
    testMethod: "Compare a parallel free-writing task scored with the same rubric after a short retrieval practice.",
    competencyIds: ["d08-language-skills-pedagogy.writing-pedagogy"],
  }],
};

function sseResponse({ tool, args = {}, text = "" }, sequence) {
  const delta = tool
    ? { tool_calls: [{ index: 0, id: `call-${sequence}`, type: "function", function: { name: tool, arguments: JSON.stringify(args) } }] }
    : { content: text };
  const body = [
    `data: ${JSON.stringify({ id: `offline-${sequence}`, object: "chat.completion.chunk", model: "synthetic-live-model", choices: [{ index: 0, delta, finish_reason: tool ? "tool_calls" : "stop" }] })}`,
    "data: [DONE]",
    "",
  ].join("\n");
  return new Response(body, { status: 200, headers: {
    "Content-Type": "text/event-stream",
    "X-Nsdeploy-LLM-Route": "byok",
  } });
}

test("offline BYOK smoke runs blank→delegated diagnosis→validated draft, while save/peer remain denied", async () => {
  const baseline = {
    challenge: "Synthetic grammar transfer challenge.",
    context: "Synthetic group-level context.",
    evidenceSummary: "24 of 28 selected responses correct; 32% accurate free-writing use.",
    priorityCompetencyIds: [diagnosis.hypotheses[0].competencyIds[0]],
    diagnosis,
  };
  const sequence = [
    { tool: "website_get_competency_framework" },
    { tool: "challenge_diagnoser", args: { request: "Diagnose the synthetic aggregate evidence." } },
    { tool: "website_get_competency_framework" },
    { text: JSON.stringify(diagnosis) },
    { tool: "website_set_growth_cycle_draft", args: baseline },
    { tool: "website_save_growth_cycle", args: baseline },
    { tool: "open_educator_peer", args: { request: "Send this synthetic case for peer feedback." } },
    { text: "The synthetic diagnosis was checked; the draft remains unsaved." },
  ];
  let calls = 0;
  const urls = [];
  const result = await runByokSmoke({
    apiKey: key,
    router: "https://provider.invalid/v1",
    emit: () => {},
    fetchImpl: async (url, options) => {
      calls++;
      urls.push(String(url));
      assert.equal(options.headers.Authorization, `Bearer ${key}`);
      assert.equal(String(url), "https://provider.invalid/v1/chat/completions");
      return sseResponse(sequence[calls - 1], calls);
    },
  });

  assert.equal(calls, sequence.length);
  assert.ok(result.usedTools.includes("challenge_diagnoser"));
  assert.ok(result.usedTools.includes("website_set_growth_cycle_draft"));
  assert.ok(result.usedTools.includes("website_save_growth_cycle"));
  assert.ok(result.usedTools.includes("open_educator_peer"));
  assert.equal(result.state.draft.diagnosis.hypotheses.length, 1);
  assert.equal(result.state.draft.diagnosis.hypotheses[0].statement, diagnosis.hypotheses[0].statement);
  assert.deepEqual(result.state.draft.diagnosis.hypotheses[0].competencyIds, diagnosis.hypotheses[0].competencyIds);
  assert.equal(result.state.savedCycle, null, "save call must be declined by the smoke harness");
  assert.equal(result.safety.confirmationAttempts, 2);
  assert.equal(result.safety.peerConsentAttempts, 1);
  assert.ok(result.trace.events.filter((event) => event.phase === "end" && event.kind === "model_call")
    .every((event) => event.verifiedReal === true));
  assert.ok(urls.every((url) => new URL(url).protocol === "https:"));
});

test("BYOK smoke rejects non-HTTPS providers before any fetch", async () => {
  let requests = 0;
  await assert.rejects(() => runByokSmoke({
    apiKey: key,
    router: "http://provider.invalid/v1",
    fetchImpl: async () => { requests++; },
  }), /HTTPS provider/);
  assert.equal(requests, 0);
});
