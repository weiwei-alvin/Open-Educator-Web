import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { PEER_CONTRACT, buildPublicCatalog, searchPublicCatalog } from "../peer/catalog.js";
import { registerActions as registerBridge } from "../peer/bridge/bridge-actions.js";
import { buildPeerPayloadPreview, PeerCallSession, validatePeerResponse } from "../peer-consent.js";
import { createPeerViewpoint } from "../peer/peer.js";

const root = new URL("../", import.meta.url);
async function json(path) {
  return JSON.parse(await readFile(new URL(path, root), "utf8"));
}

test("public catalog exposes framework, modules, resources with source and licence", async () => {
  const catalog = buildPublicCatalog({
    framework: await json("competency-framework.json"),
    resources: await json("resources.json"),
    curriculum: await json("curriculum-map.json").catch(() => null),
    demo: await json("demo-growth-cycle.json"),
    generatedAt: "2026-12-11T00:00:00.000Z",
  });
  assert.equal(catalog.counts.frameworks, 1);
  assert.ok(catalog.counts.resources >= 14);
  for (const entry of catalog.entries) {
    assert.ok(entry.source?.publisher, entry.id);
    assert.ok(entry.source?.url?.startsWith("https://"), entry.id);
    assert.ok(entry.license?.status, entry.id);
  }
  const pending = catalog.entries.filter((e) => e.approvalStatus === "pending-human-approval");
  assert.ok(pending.length > 0);
  assert.match(pending[0].license.note, /must not be recommended/i);

  const found = searchPublicCatalog(catalog, { query: "backward design", kind: "learning-module" });
  assert.ok(found.entries.some((e) => e.id === "MOD-C01"));
  const byDomain = searchPublicCatalog(catalog, { domain: "D05" });
  assert.ok(byDomain.count > 0);
});

test("peer bridge shares only public reads to any caller", async () => {
  const registered = [];
  registerBridge({ register: (def) => registered.push(def) });
  assert.deepEqual(
    registered.map((d) => d.name).sort(),
    ["get_peer_contract", "get_public_catalog", "search_public_catalog"],
  );
  for (const def of registered) {
    assert.equal(def.effect, "read");
    assert.equal(def.availability, "bridge");
    assert.deepEqual(def.callerOrigins, ["*"]);
  }
  assert.equal(registered.find((d) => d.name === "get_peer_contract").execute(), PEER_CONTRACT);
});

test("peer manifest and network are discovery-ready and read-only", async () => {
  const manifest = await json("peer/agent-manifest.json");
  assert.equal(manifest.networks[0].name, "open_educator_peer");
  assert.deepEqual(manifest.actions.agentTools, [
    "get_peer_contract",
    "get_public_catalog",
    "search_public_catalog",
  ]);
  const network = await json("peer/open_educator_peer.network.json");
  const text = JSON.stringify(network);
  assert.match(text, /peer_companion/);
  assert.match(text, /viewpoint_specialist/);
  assert.match(text, /Cannot|does not rank|modify teacher records/i);
  const headers = await readFile(new URL("peer/_headers", root), "utf8");
  for (const path of ["/agent-manifest.json", "/open_educator_peer.network.json", "/public-catalog.json"]) {
    assert.ok(headers.includes(path), path);
  }
  assert.match(headers, /Access-Control-Allow-Origin: \*/);
});

test("consented payload contains no key or private context; response stays bounded", async () => {
  const preview = buildPeerPayloadPreview({
    destination: "https://peer.example.edu/open_stack",
    summary: {
      challenge: "Grammar multiple-choice success does not transfer to free writing.",
      teachingSetting: "group",
      learnerContext: "Junior-high English, CEFR A2, 28 learners",
      aggregateEvidence: "24 of 28 selected-response correct; accurate free-writing use 32%.",
      priorityCompetencyIds: ["d05-curriculum-design.backward-design"],
    },
  });
  assert.doesNotMatch(preview.previewText, /apiKey|draft|savedCycle|studentName|school/i);
  const session = new PeerCallSession(preview);
  await assert.rejects(() => session.execute(async () => createPeerViewpoint(preview.payload)), /consent/i);
  session.grantConsent();
  const result = await session.execute(async (payload) => createPeerViewpoint(payload));
  assert.equal(result.ok, true);
  const validated = validatePeerResponse(result.response);
  assert.equal(validated.kind, "alternative-viewpoint");
  assert.match(validated.alternativeViewpoint, /cueing|procedural/i);
});
