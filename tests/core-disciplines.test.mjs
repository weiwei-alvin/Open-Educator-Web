import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { CORE_DISCIPLINES } from "../core-disciplines.js";
import { App } from "../script.js";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), "utf8"));

test("core disciplines: 5 knowledge areas (L1) and 21 disciplines (L2), stable ids", async () => {
  const data = await readJson("core-disciplines.json");
  assert.equal(data.knowledgeAreas.length, 5);
  assert.equal(data.disciplines.length, 21);
  // Display numbers 01-21 in order; stable ids preserved across renumbering.
  assert.deepEqual(data.disciplines.map((d) => d.number),
    Array.from({ length: 21 }, (_, i) => i + 1));
  assert.deepEqual(data.disciplines.map((d) => d.id),
    ["DISC-01","DISC-02","DISC-03","DISC-04","DISC-05","DISC-06","DISC-07","DISC-08",
     "DISC-17","DISC-18","DISC-09","DISC-10","DISC-11","DISC-12","DISC-19",
     "DISC-13","DISC-14","DISC-16","DISC-15","DISC-20","DISC-21"]);
  assert.deepEqual(data.knowledgeAreas.map((a) => a.disciplineIds.length), [4, 6, 5, 3, 3]);
  assert.deepEqual(data.knowledgeAreas.map((a) => a.titleZh),
    ["教育基礎", "語言教育專精", "課程與教學", "課室與教育實踐", "教師專業與教育治理"]);
  for (const area of data.knowledgeAreas) {
    assert.equal(area.level, 1);
    assert.equal(area.parentId, null);
    for (const id of area.disciplineIds) {
      assert.equal(data.disciplines.find((d) => d.id === id).parentId, area.id, id);
    }
  }
  // New disciplines: honest course gaps in data.
  for (const id of ["DISC-17", "DISC-18", "DISC-19", "DISC-20", "DISC-21"]) {
    const d = data.disciplines.find((x) => x.id === id);
    assert.equal(d.courseCoverage, "no-dedicated-course-yet", id);
    assert.equal(d.status, "structure-adopted-content-pending-review", id);
  }
  const byNumber = new Map(data.disciplines.map((d) => [d.number, d]));
  assert.equal(byNumber.get(9).competencyDomains[0].code, "D04");
  assert.equal(byNumber.get(10).competencyDomains[0].code, "D10");
  assert.equal(byNumber.get(15).competencyDomains[0].code, "D14");
  assert.deepEqual(byNumber.get(20).competencyDomains.map((c) => c.code), ["D15", "D13", "D12"]);
  assert.equal(byNumber.get(21).competencyDomains[0].code, "D15");
  for (const disc of data.disciplines) {
    assert.equal(disc.level, 2);
    assert.ok(data.knowledgeAreas.some((a) => a.id === disc.parentId), disc.id);
    assert.ok(disc.titleZh && disc.titleEn && disc.definition, disc.id);
    assert.ok(disc.coreQuestions.length >= 3, disc.id);
    assert.ok(disc.keyConcepts.length >= 4, disc.id);
    assert.ok(disc.observableOutcomes.length >= 3, disc.id);
    assert.ok(["approved", "structure-adopted-content-pending-review"].includes(disc.status), disc.id);
  }
  const sequences = data.disciplines.map((d) => d.suggestedSequence).sort((a, b) => a - b);
  assert.deepEqual(sequences, Array.from({ length: 21 }, (_, i) => i + 1));
});

test("discipline competency mapping uses valid D01-D15 ids; prerequisites acyclic", async () => {
  const data = await readJson("core-disciplines.json");
  const framework = await readJson("competency-framework.json");
  const micro = await readJson("micro-modules.json");
  const domainIds = new Set(framework.domains.map((d) => d.id));
  const domainCodes = new Set(framework.domains.map((d) => d.code));
  const moduleIds = new Set([...micro.modules.map((m) => m.id), "MOD-C01"]);
  const discIds = new Set(data.disciplines.map((d) => d.id));
  for (const disc of data.disciplines) {
    assert.ok(disc.competencyDomains.length >= 1, disc.id);
    assert.equal(disc.competencyDomains[0].relation, "primary", disc.id);
    for (const c of disc.competencyDomains) {
      assert.ok(domainIds.has(c.id), `${disc.id} ${c.id}`);
      assert.ok(domainCodes.has(c.code), `${disc.id} ${c.code}`);
    }
    for (const id of disc.relatedModuleIds) assert.ok(moduleIds.has(id), `${disc.id} ${id}`);
    for (const pre of disc.prerequisiteDisciplineIds) assert.ok(discIds.has(pre), `${disc.id} ${pre}`);
  }
  // Every D01-D15 domain is mapped by at least one discipline.
  const mapped = new Set(data.disciplines.flatMap((d) => d.competencyDomains.map((c) => c.code)));
  assert.deepEqual([...mapped].sort(), [...domainCodes].sort());
  // Acyclic prerequisites (DFS).
  const byId = new Map(data.disciplines.map((d) => [d.id, d]));
  const state = new Map();
  const visit = (id) => {
    assert.notEqual(state.get(id), "visiting", `cycle at ${id}`);
    if (state.get(id) === "done") return;
    state.set(id, "visiting");
    for (const pre of byId.get(id).prerequisiteDisciplineIds) visit(pre);
    state.set(id, "done");
  };
  for (const id of discIds) visit(id);
});

test("six-level hierarchy: levels, parents, Backward Design branch, asset classification", async () => {
  const data = await readJson("core-disciplines.json");
  assert.deepEqual(data.hierarchy.levels.map((l) => l.level), [1, 2, 3, 4, 5, 6]);
  assert.match(data.hierarchy.competencyLayer, /cross-cutting/);
  const nodes = data.hierarchy.exampleBranch.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const pilot = byId.get("MOD-C01");
  assert.equal(pilot.level, 4);
  assert.equal(pilot.parentDisciplineId, "DISC-09");
  assert.equal(byId.get(pilot.parentId).level, 3);
  assert.equal(byId.get(pilot.parentId).parentId, "DISC-09");
  const units = nodes.filter((n) => n.level === 5);
  assert.equal(units.length, 3);
  for (const unit of units) assert.equal(unit.parentId, "MOD-C01");
  const knodes = nodes.filter((n) => n.level === 6);
  assert.ok(knodes.some((n) => n.titleEn === "Transfer Goals"));
  assert.ok(knodes.some((n) => n.titleEn === "Essential Questions"));
  assert.ok(knodes.some((n) => n.titleEn === "Understanding"));
  for (const kn of knodes) assert.equal(byId.get(kn.parentId).level, 5, kn.id);
  // All 14 micro-modules classified as L4 courses with a discipline parent.
  const micro = await readJson("micro-modules.json");
  assert.equal(data.assetClassification.length, micro.modules.length);
  const discIds = new Set(data.disciplines.map((d) => d.id));
  for (const asset of data.assetClassification) {
    assert.equal(asset.level, 4, asset.assetId);
    assert.ok(discIds.has(asset.parentDisciplineId), asset.assetId);
    assert.ok(micro.modules.some((m) => m.id === asset.assetId), asset.assetId);
  }
});

test("site action data and curriculum-map cross-reference", async () => {
  const summary = App.page.getCoreDisciplines();
  assert.equal(summary.disciplines.length, 21);
  assert.equal(summary.knowledgeAreas.length, 5);
  assert.equal(CORE_DISCIPLINES.dataUrl, "core-disciplines.json");
  const map = await readJson("curriculum-map.json");
  assert.equal(map.coreDisciplines.disciplineIds.length, 21);
  assert.equal(map.coreDisciplines.knowledgeAreaIds.length, 5);
  assert.equal(App.page.getCurriculum().coreDisciplines.id, "oew-core-disciplines");
  const manifest = await readJson("agent-manifest.json");
  assert.ok(manifest.actions.agentTools.includes("get_core_disciplines"));
});

test("DISC-17–DISC-21 content remains review-pending and has graph references", async () => {
  const disciplines = await readJson("core-disciplines.json");
  const graph = await readJson("knowledge-graph.json");
  const status = "structure-adopted-content-pending-review";
  const byNode = new Map(graph.nodes.map((node) => [node.id, node]));
  for (const id of ["DISC-17", "DISC-18", "DISC-19", "DISC-20", "DISC-21"]) {
    const discipline = disciplines.disciplines.find((item) => item.id === id);
    assert.equal(discipline.status, status, id);
    assert.ok(discipline.definition && discipline.coreQuestions.length >= 3, id);
    assert.ok(discipline.keyConcepts.length >= 4 && discipline.observableOutcomes.length >= 3, id);
    for (const nodeId of discipline.knowledgeNodeIds) {
      const node = byNode.get(nodeId);
      assert.ok(node, `${id} missing ${nodeId}`);
      assert.ok(node.referencedByDisciplineIds.includes(id), `${id} not referenced by ${nodeId}`);
      assert.ok(node.presentationLevels["L1-quick-understanding"].knowledgeCard.disciplines.includes(id),
        `${id} presentation card missing ${nodeId}`);
    }
  }
});
