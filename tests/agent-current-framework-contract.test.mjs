import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const readJson = async (name) =>
  JSON.parse(await readFile(new URL(name, root), "utf8"));

test("agent-facing contracts use the current discipline and graph counts", async () => {
  const [disciplines, graph, manifest, network, hocon, actions] = await Promise.all([
    readJson("core-disciplines.json"),
    readJson("knowledge-graph.json"),
    readJson("agent-manifest.json"),
    readJson("open_educator_web.network.json"),
    readFile(new URL("open_educator_web.hocon", root), "utf8"),
    readFile(new URL("site-actions.js", root), "utf8"),
  ]);
  assert.equal(disciplines.disciplines.length, 21);
  assert.equal(disciplines.knowledgeAreas.length, 5);
  assert.equal(graph.nodes.length, 63);

  const activeContracts = [manifest, network, hocon, actions]
    .map((value) => typeof value === "string" ? value : JSON.stringify(value))
    .join("\n");
  for (const staleCount of [
    /\b16\s+(?:core\s+)?disciplines?\b/i,
    /\b4\s+(?:knowledge\s+)?areas?\b/i,
    /\b48\s+(?:knowledge\s+)?nodes?\b/i,
  ]) {
    assert.doesNotMatch(activeContracts, staleCount);
  }
  assert.match(activeContracts, /21 disciplines in 5 areas/i);
});

test("agent contracts keep pending learning assets out of recommendations", async () => {
  const modules = await readJson("micro-modules.json");
  const resources = await readJson("resources.json");
  const network = await readFile(new URL("open_educator_web.network.json", root), "utf8");
  assert.equal(modules.approvalStatus, "approved");
  assert.ok(resources.resources.every((item) => item.approvalStatus === "pending-human-approval"));
  assert.match(network, /future pending modules are review-only/i);
  assert.match(network, /Approved modules may be recommended/i);
});
