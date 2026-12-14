import assert from "node:assert/strict";
import test from "node:test";
import { App } from "../script.js";
import { createDiagnosisFailureState, classifyDiagnosisFailure } from "../diagnosis-validation.js";
import { LlmClient } from "../runtime/llm.js";

const draft = Object.freeze({
  challenge: "Synthetic: accurate grammar use is lower in free writing than selected response.",
  context: "Synthetic group-level example only.",
  evidenceSummary: "24/28 selected responses correct; 32% accurate use in free writing.",
});

async function providerAttempt({ apiKey, fetchImpl }) {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = fetchImpl;
  try {
    const client = new LlmClient({ baseUrl: "https://provider.invalid/v1", apiKey });
    await client.chat({ model: "test-model", messages: [{ role: "user", content: "synthetic" }] });
    return { state: "unexpected-success" };
  } catch (error) {
    const failure = classifyDiagnosisFailure({
      apiKey,
      status: error.status,
      message: error.message,
      code: error.code,
    });
    App.page.liveDiagnosis = createDiagnosisFailureState(failure, draft);
    return App.page.liveDiagnosis;
  } finally {
    globalThis.fetch = previousFetch;
  }
}

test("runtime refuses a missing BYOK key before making a provider request and preserves draft", async () => {
  let requests = 0;
  const state = await providerAttempt({ apiKey: "", fetchImpl: async () => { requests++; } });
  assert.equal(requests, 0);
  assert.equal(state.error.code, "missing-api-key");
  assert.deepEqual(state.draft, draft);
  assert.equal(state.diagnosis, null);
});

test("runtime classifies an invalid BYOK key without losing synthetic draft", async () => {
  const apiKey = "synthetic-invalid-key-never-log";
  let authorization = "";
  const state = await providerAttempt({
    apiKey,
    fetchImpl: async (_url, options) => {
      authorization = options.headers.Authorization;
      return new Response("unauthorized", { status: 401 });
    },
  });
  assert.equal(authorization, `Bearer ${apiKey}`);
  assert.equal(state.error.code, "invalid-api-key");
  assert.deepEqual(state.draft, draft);
  assert.equal(state.diagnosis, null);
  assert.equal(JSON.stringify(state).includes(apiKey), false);
});

test("connection loss and malformed diagnosis both retain the draft and reject output", async () => {
  const connection = await providerAttempt({
    apiKey: "synthetic-network-test-key",
    fetchImpl: async () => { throw new TypeError("Failed to fetch"); },
  });
  assert.equal(connection.error.code, "connection-failure");
  assert.deepEqual(connection.draft, draft);
  assert.equal(connection.diagnosis, null);

  const result = App.page.submitLiveDiagnosis({ draft, output: "{ malformed" });
  assert.equal(result.ok, false);
  assert.equal(result.liveDiagnosis.error.code, "invalid-model-output");
  assert.deepEqual(result.liveDiagnosis.draft, draft);
  assert.equal(result.liveDiagnosis.diagnosis, null);
});
