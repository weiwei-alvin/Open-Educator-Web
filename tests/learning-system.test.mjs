import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const ls = read("learning-system.json");
const disciplines = new Set(read("core-disciplines.json").disciplines.map((d) => d.id));
const domains = new Set(read("competency-framework.json").domains.map((d) => d.id));
const courses = new Set([
  ...read("micro-modules.json").modules.map((m) => m.id),
  "MOD-C01",
]);
const nodes = existsSync(new URL("../knowledge-graph.json", import.meta.url))
  ? new Set(read("knowledge-graph.json").nodes.map((n) => n.id))
  : null;

test("six learning modes with required fields", () => {
  assert.equal(ls.modes.length, 6);
  const ids = ls.modes.map((m) => m.id);
  assert.equal(new Set(ids).size, 6);
  for (const m of ls.modes) {
    for (const f of ["titleZh","titleEn","suitableFor","entryPoint","pathwayLogic","typicalCycle","evidenceProduced","agentSupport","peerSupport","exampleJourney"])
      assert.ok(m[f] && m[f].length, `${m.id} missing ${f}`);
  }
});

test("referenced discipline/competency/course/node ids exist", () => {
  for (const m of ls.modes) {
    for (const id of m.references.disciplineIds) assert.ok(disciplines.has(id), id);
    for (const id of m.references.competencyDomainIds) assert.ok(domains.has(id), id);
    for (const id of m.references.courseIds) assert.ok(courses.has(id), id);
    if (nodes) for (const id of m.references.knowledgeNodeIds) assert.ok(nodes.has(id), id);
  }
});

test("mode selection is diagnosis-based and teacher chooses", () => {
  assert.ok(ls.modeSelectionRules.length >= 6);
  assert.ok(ls.sharedMaterialsPrinciple.includes("不重製教材"));
  assert.ok(ls.principles.some((p) => p.includes("不是固定修課順序")));
});

test("professional learning cycle has eight stages with evidence and exit criteria", () => {
  const stages = ls.professionalLearningCycle.stages;
  assert.deepEqual(stages.map((s) => s.id),
    ["diagnose","explore","understand","practice","apply","assess","reflect","share"]);
  for (const s of stages) {
    for (const f of ["titleZh","purpose","teacherBehavior","systemAgentSupport","evidence","exitCriteria","growthCycleMapping","microModuleMapping"])
      assert.ok(s[f], `${s.id} missing ${f}`);
  }
});

test("progression consumer to practitioner to contributor", () => {
  assert.deepEqual(ls.professionalLearningCycle.progression.map((p) => p.id),
    ["knowledge-consumer","knowledge-practitioner","knowledge-contributor"]);
});

test("each mode traverses cycle differently", () => {
  const t = ls.professionalLearningCycle.modeTraversal;
  for (const m of ls.modes) {
    assert.ok(t[m.id], m.id);
    assert.ok(t[m.id].entryStage && t[m.id].speed && t[m.id].collaboration);
  }
  const entries = new Set(Object.values(t).map((v) => v.entryStage));
  assert.ok(entries.size >= 3);
});

test("pathway contract protects teacher choice, prerequisite alternatives, and longitudinal evidence", () => {
  const c = ls.pathwayContract;
  assert.equal(c.steps.length, 6);
  assert.match(c.recommendationPolicy, /teacher may accept, modify, decline/);
  assert.deepEqual(c.prerequisitePolicy.types, ["required", "recommended"]);
  for (const option of ["offer-shortest-remediation", "accept-teacher-confirmed-equivalent-evidence", "allow-defer"])
    assert.ok(c.prerequisitePolicy.requiredMissing.includes(option));
  assert.match(c.switchPolicy, /not failure/);
  for (const field of ["method", "baseline", "followUpSameMethod", "timepoint", "confounders", "teacherDecision"])
    assert.ok(c.longitudinalEvidence.minimum.includes(field));
  assert.match(c.longitudinalEvidence.privacy, /not causal evidence/);
  assert.ok(c.acceptanceCases.includes("self-directed-inquiry-source-quality"));
});
