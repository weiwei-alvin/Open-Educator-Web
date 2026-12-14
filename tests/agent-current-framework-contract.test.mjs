import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { App } from "../script.js";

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

  const contracts = new Map([
    ["README", await readFile(new URL("README.md", root), "utf8")],
    ["site actions", actions],
    ["bridge", await readFile(new URL("bridge/bridge-actions.js", root), "utf8")],
    ["HOCON", hocon],
    ["network", network.tools.find(t => t.name === "growth_companion").instructions],
  ]);
  for (const [name, text] of contracts) {
    assert.match(text, /21 core disciplines \(L2\) under 5 knowledge areas \(L1\)/, name);
    assert.match(text, /DISC-17–21 outlines/, name);
  }
  // The four System 03 presentation levels are unrelated to the five L1 areas.
  for (const [name, text] of [...contracts, ["manifest", JSON.stringify(manifest)],
                              ["generated network", JSON.stringify(network)]]) {
    assert.doesNotMatch(text, /\b(?:16|sixteen)[ -]+(?:L2 )?(?:core )?disciplines?\b/i, name);
    assert.doesNotMatch(text, /\b(?:4|four)[ -]+(?:L1 )?(?:knowledge )?areas?\b/i, name);
    assert.doesNotMatch(text, /(?:16|十六)\s*門(?:核心)?學科|(?:4|四)(?:大|個)知識領域/, name);
    assert.doesNotMatch(text, /\b48\s+(?:knowledge\s+)?nodes?\b/i, name);
  }
});

test("agent summaries preserve area membership, display order and content approval by stable ID", async () => {
  const canonical = await readJson("core-disciplines.json");
  const summary = App.page.getCoreDisciplines();
  const area = ({id, titleZh, titleEn, disciplineIds}) => ({id, titleZh, titleEn, disciplineIds});
  const discipline = ({id, number, parentId, titleZh, titleEn, status}) =>
    ({id, number, parentId, titleZh, titleEn, status});
  assert.deepEqual(summary.knowledgeAreas.map(area), canonical.knowledgeAreas.map(area));
  assert.deepEqual(summary.disciplines.map(discipline), canonical.disciplines.map(discipline));
  for (const map of [App.page.getCurriculum(), await readJson("curriculum-map.json")]) {
    assert.deepEqual(map.coreDisciplines.disciplineIds, canonical.disciplines.map(d => d.id));
    assert.deepEqual(map.coreDisciplines.knowledgeAreaIds, canonical.knowledgeAreas.map(a => a.id));
  }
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
