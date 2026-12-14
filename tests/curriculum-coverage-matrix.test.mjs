import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), "utf8"));

test("coverage matrix enumerates all 21 × 45 pairs without claiming detailed validation", async () => {
  const [matrix, core, framework, micro] = await Promise.all([
    readJson("curriculum-coverage-matrix.json"), readJson("core-disciplines.json"),
    readJson("competency-framework.json"), readJson("micro-modules.json")
  ]);
  const competencies = framework.domains.flatMap((d) => d.competencies.map((c) => ({ id: c.id, code: d.code })));
  const compactJson = await readFile(new URL("../curriculum-coverage-matrix.json", import.meta.url));
  assert.ok(compactJson.byteLength < 120_000, "matrix must stay below 120 KB");
  assert.equal(matrix.dimensions.disciplineCount, 21);
  assert.equal(matrix.dimensions.siteCompetencyCount, 45);
  assert.equal(matrix.dimensions.pairCount, 945);
  assert.equal(matrix.batches.length, 9);
  assert.equal(matrix.disciplines.length * matrix.competencies.length, 945);
  assert.equal(new Set(matrix.competencies.map((c) => c.id)).size, 45);
  const matrixDisciplineIds = new Set(matrix.disciplines.map((d) => d.id));
  const matrixCompetencyIds = new Set(matrix.competencies.map((c) => c.id));
  assert.equal(matrixDisciplineIds.size, 21);
  for (const d of core.disciplines) {
    const row = matrix.disciplines.find((item) => item.id === d.id);
    assert.ok(row, d.id);
    assert.equal(row.teacherProblem, d.coreQuestions[0]);
    assert.deepEqual(row.prerequisiteDisciplineIds, d.prerequisiteDisciplineIds);
    assert.deepEqual(row.domainCoverage, Object.fromEntries(d.competencyDomains.map((m) => [m.code, m.relation])));
    assert.equal(row.crosswalkReview, "human-review-pending");
    assert.equal(row.recommendationsAllowed, false);
    for (const c of matrix.competencies) {
      const pairRelation = row.domainCoverage[c.domainCode] ?? "none";
      assert.ok(["primary", "supporting", "none"].includes(pairRelation), `${d.id}/${c.id}`);
      assert.ok(matrixCompetencyIds.has(c.id));
    }
  }
  for (const c of competencies) {
    const mapped = matrix.competencies.find((x) => x.id === c.id);
    assert.ok(mapped, c.id);
    assert.equal(mapped.domainCode, c.code);
  }
  const batches = new Map(matrix.disciplines.map((d) => [d.id, d.batchOrder]));
  for (const d of core.disciplines) for (const pre of d.prerequisiteDisciplineIds) {
    assert.ok(batches.get(d.id) > batches.get(pre), `${d.id} must follow prerequisite ${pre}`);
  }
  const approvedIds = new Set(micro.modules.filter((m) => m.status === "approved").map((m) => m.id));
  const classes = new Map(core.assetClassification.map((a) => [a.assetId, a.parentDisciplineId]));
  for (const row of matrix.disciplines) for (const [competencyId, moduleIds] of Object.entries(row.directCompetencyCourseEvidence)) {
    assert.ok(matrixCompetencyIds.has(competencyId), `${row.id}/${competencyId}`);
    for (const moduleId of moduleIds) {
      const module = micro.modules.find((m) => m.id === moduleId);
      assert.ok(module && approvedIds.has(moduleId), `${moduleId} must be an approved micro-module`);
      assert.equal(classes.get(moduleId), row.id, `${moduleId} must be owned by ${row.id}`);
      assert.ok(module.competencyIds.includes(competencyId), `${moduleId} missing tag ${competencyId}`);
    }
  }
  assert.ok(Object.values(matrix.disciplines).some((row) => Object.keys(row.directCompetencyCourseEvidence).length > 0),
    "direct competency tags from approved micro-modules must be represented separately");
  assert.equal(matrix.productionPolicy.courseProductionAllowed, false);
  assert.equal(matrix.productionPolicy.recommendationsAllowed, false);
});

test("gap list uses exact approved tags from all 14 modules and MOD-C01", async () => {
  const [matrix, micro, pilot] = await Promise.all([
    readJson("curriculum-coverage-matrix.json"), readJson("micro-modules.json"), readJson("backward-design-module.json")
  ]);
  const tags = new Set([...micro.modules.filter(m => m.status === "approved").flatMap(m => m.competencyIds),
    ...pilot.stage1DesiredResults.competencyIds]);
  assert.deepEqual(matrix.pilot.competencyIds, pilot.stage1DesiredResults.competencyIds);
  assert.deepEqual(matrix.untaggedCompetencyIds, matrix.competencies.map(c => c.id).filter(id => !tags.has(id)));
});
