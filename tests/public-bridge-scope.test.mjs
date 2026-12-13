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

test("documented public reads match both registries and exclude private local actions", async () => {
  const { readFile } = await import("node:fs/promises");
  const { registerActions: registerPeer } = await import("../peer/bridge/bridge-actions.js");
  const { registerActions: registerLocal } = await import("../site-actions.js");
  const docs = await readFile(new URL("../docs/interoperability.md", import.meta.url), "utf8");
  const privateNames = ["get_growth_cycle_state", "set_growth_cycle_draft", "save_growth_cycle"];
  const local = [];
  registerLocal({ register: action => local.push(action.name) });
  assert.deepEqual(local.filter(name => !expectedPublicReads.includes(name)).sort(), privateNames.sort());
  for (const [site, register] of [["Main", registerActions], ["Peer", registerPeer]]) {
    const entries = [];
    register({ register: action => entries.push(action) });
    const row = docs.split("\n").find(line => line.startsWith(`| ${site} |`));
    const documented = Array.from(row.split("|").at(-2).matchAll(/`([a-z_]+)`/g), match => match[1]);
    assert.deepEqual(documented.sort(), entries.map(entry => entry.name).sort());
    for (const entry of entries) {
      assert.deepEqual(entry.callerOrigins, ["*"]);
      assert.equal(entry.inputSchema.additionalProperties, false);
      assert.equal(privateNames.includes(entry.name), false);
    }
  }
});
