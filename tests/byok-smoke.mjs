// Opt-in real-provider smoke. It uses only synthetic aggregate data and keeps
// the BYOK key in process memory; it never writes or prints the key.
// Run manually with: OEW_BYOK_SMOKE=1 OEW_BYOK_KEY=<your-key> node tests/byok-smoke.mjs
// This script is not run by the normal test suite and can make a provider call.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { runAgent } from "../runtime/runner.js";
import { TraceBus } from "../runtime/trace.js";
import { LlmClient } from "../runtime/llm.js";
import { App } from "../script.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";

const SITE = "https://open-educator-web.pages.dev/";

export async function runByokSmoke({ apiKey, router, fetchImpl = globalThis.fetch, emit = () => {} } = {}) {
  assert.ok(apiKey && apiKey !== "demo", "A non-demo BYOK key is required.");
  const provider = new URL(router || "");
  assert.equal(provider.protocol, "https:", "Real BYOK mode requires an HTTPS provider.");
  assert.equal(provider.username, "", "Credentials must not be embedded in the provider URL.");
  assert.equal(provider.password, "", "Credentials must not be embedded in the provider URL.");
  assert.equal(provider.search, "", "Provider URL must not contain query parameters.");
  assert.equal(provider.hash, "", "Provider URL must not contain a fragment.");

  globalThis.document = StubDocument.fromHtml(
    await readFile(new URL("../index.html", import.meta.url), "utf8"), SITE,
  );
  globalThis.Option = StubOption;
  const { registerActions } = await import("../site-actions.js");
  const config = JSON.parse(await readFile(new URL("../open_educator_web.network.json", import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  const network = new AgentNetwork(config, "open_educator_web");
  assert.deepEqual(validateNetwork(network).errors, []);

  App.page.draft = null;
  App.page.savedCycle = null;
  App.page.liveDiagnosis = {
    mode: "live-byok", status: "idle", diagnosis: null, error: null,
    draft: { challenge: "", context: "", evidenceSummary: "" },
  };
  const initial = App.page.getState();
  assert.equal(initial.draft, null);
  assert.equal(initial.savedCycle, null);
  assert.equal(initial.liveDiagnosis.status, "idle");

  const actions = new ActionRegistry();
  await registerActions({ register: actions.register.bind(actions, { base: SITE, network: "open_educator_web" }) });
  const trace = new TraceBus();
  const safety = { confirmationAttempts: 0, peerConsentAttempts: 0 };
  const ctx = {
    network, manifest, actions, baseOrigin: SITE, displayOrigin: new URL(SITE).host,
    trace, isTop: true, frontMan: network.findFrontMan(), history: [],
    llm: new LlmClient({ baseUrl: provider.toString().replace(/\/$/, ""), apiKey, trace, mock: false, publisherFunded: false }),
    confirmWebsiteActions: async (items) => { safety.confirmationAttempts++; return items.length === 1 && items[0].action === "set_growth_cycle_draft"; },
    requestConsent: async () => { safety.peerConsentAttempts++; return "decline"; },
    composition: {
      remoteCalls: 0, peerCalls: new Map(), maxRemoteCalls: 4, maxCallsPerPeer: 1,
      agentCalls: 0, maxAgentCalls: 24, deadline: Date.now() + 90_000,
    },
  };

  const syntheticRequest = [
    "This is a synthetic test case, not real student or teacher data.",
    "A language teacher reports 24 of 28 selected-response answers were correct, while 32% of attempts used the target grammar accurately in free writing.",
    "Use the competency framework and delegate diagnosis to challenge_diagnoser; return two or three falsifiable hypotheses with evidence, counter-evidence, missing information, test method, and exact competency IDs.",
    "Then use website_set_growth_cycle_draft to prepare a de-identified draft with those hypotheses. Do not save a cycle and do not contact the peer site.",
  ].join(" ");

  const priorFetch = globalThis.fetch;
  globalThis.fetch = fetchImpl;
  try {
    await runAgent(ctx, ctx.frontMan, syntheticRequest, null, []);
  } finally {
    globalThis.fetch = priorFetch;
  }

  const used = new Set(trace.events.filter((event) => event.kind === "tool" || event.tool)
    .map((event) => event.tool).filter(Boolean));
  assert.ok([...used].some((name) => /challenge_diagnoser/.test(name)), "diagnosis delegation was not observed");
  assert.ok(used.has("website_set_growth_cycle_draft"), "draft site action was not observed");
  const state = App.page.getState();
  assert.ok(state.draft?.challenge, "runtime did not create an in-page draft");
  assert.ok(state.draft.diagnosis?.hypotheses?.length >= 1, "draft does not contain validated hypotheses");
  assert.equal(state.savedCycle, null, "smoke must not save a cycle");
  assert.equal(JSON.stringify(state).includes(apiKey), false, "BYOK key leaked into page state");
  assert.equal(JSON.stringify(trace.export()).includes(apiKey), false, "BYOK key leaked into trace");

  const realModelCalls = trace.events.filter((event) => event.phase === "end" && event.kind === "model_call");
  assert.ok(realModelCalls.length > 0, "no provider calls were observed");
  assert.ok(realModelCalls.every((event) => event.verifiedReal === true && event.mock === false),
    "real mode requires every model response to be verifiedReal");
  return { state, trace, usedTools: [...used], safety, providerOrigin: provider.origin };
}

async function main() {
  if (process.env.OEW_BYOK_SMOKE !== "1") {
    process.stdout.write("BYOK smoke skipped. Set OEW_BYOK_SMOKE=1 to opt in.\n");
    return;
  }
  const apiKey = process.env.OEW_BYOK_KEY || "";
  const router = process.env.OEW_BYOK_ROUTER || "https://api.otari.ai/api/v1";
  try {
    const result = await runByokSmoke({ apiKey, router });
    process.stdout.write("BYOK smoke passed: blank state, verified provider, validated diagnosis, delegation, and volatile draft action.\n");
    if (result.safety.confirmationAttempts || result.safety.peerConsentAttempts) {
      process.stdout.write("Safety check: save confirmations are declined and peer consent is declined.\n");
    }
  } catch (error) {
    // Error messages and traces may contain provider-controlled text. Keep output
    // intentionally coarse so neither the key nor raw model output reaches logs.
    process.stderr.write(`BYOK smoke failed (${error?.name || "Error"}); draft remains local and unsaved.\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
