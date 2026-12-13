import assert from "node:assert/strict";
import test from "node:test";
import { App } from "../script.js";
import { registerActions } from "../bridge/bridge-actions.js";

const expectedPublicReads = [
  "get_competency_framework",
  "get_demo_growth_cycle",
  "get_curriculum_map",
  "get_core_disciplines",
  "get_knowledge_graph",
  "get_learning_system",
  "get_instructional_system",
  "get_pilot_module",
  "get_micro_modules",
];

test("bridge exposes exactly nine public reads and no private cycle state", async () => {
  const original = {
    draft: App.page.draft,
    savedCycle: App.page.savedCycle,
    liveDiagnosis: App.page.liveDiagnosis,
  };
  const marker = "private-cycle-must-not-cross-bridge";
  App.page.draft = { challenge: marker };
  App.page.savedCycle = { challenge: marker };
  App.page.liveDiagnosis = { draft: { challenge: marker } };
  try {
    const actions = [];
    registerActions({ register: (action) => actions.push(action) });
    assert.deepEqual(actions.map((action) => action.name).sort(), expectedPublicReads.sort());
    for (const action of actions) {
      assert.equal(action.effect, "read", action.name);
      assert.equal(action.availability, "bridge", action.name);
      const result = await action.execute({});
      assert.equal(JSON.stringify(result).includes(marker), false, action.name);
    }
  } finally {
    App.page.draft = original.draft;
    App.page.savedCycle = original.savedCycle;
    App.page.liveDiagnosis = original.liveDiagnosis;
  }
});

test("published configuration contains no credential literals or local filesystem paths", async () => {
  const { readFile } = await import("node:fs/promises");
  const files = [
    "agent-manifest.json",
    "open_educator_web.network.json",
    "open_educator_web.hocon",
    "agent-mcp.json",
    ".well-known/nsdeploy-agent.json",
    "bridge/agent-manifest.json",
  ];
  const content = (await Promise.all(files.map((file) => readFile(new URL(`../${file}`, import.meta.url), "utf8")))).join("\n");
  assert.doesNotMatch(content, /(?:sk-[A-Za-z0-9_-]{16,}|Bearer\s+[A-Za-z0-9._~-]{16,})/i);
  assert.doesNotMatch(content, /(?:[A-Z]:\\Users\\|\/Users\/[^\s"']+|\/home\/[^\s"']+|\/workspace\/[^\s"']+)/i);
});
