import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateCurriculumModuleIndex } from "../scripts/validate-curriculum-module-index.mjs";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), "utf8"));

test("L3 index has exactly one stable pending outline per discipline", async () => {
  const [index, core, graph, courses, schema] = await Promise.all([
    readJson("curriculum-module-index.json"), readJson("core-disciplines.json"),
    readJson("knowledge-graph.json"), readJson("micro-modules.json"),
    readJson("schemas/curriculum-module-index.schema.json")
  ]);
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(index.$schema, "schemas/curriculum-module-index.schema.json");
  assert.deepEqual(await validateCurriculumModuleIndex(index, { core, graph, courses }), []);
  assert.equal(new Set(index.modules.map((m) => m.id)).size, 21);
  assert.equal(new Set(index.modules.map((m) => m.parentId)).size, 21);
  assert.equal(index.policy.courseProductionAllowed, false);
  assert.equal(index.policy.pendingItemsRecommendationEligible, false);
  for (const m of index.modules) {
    assert.equal(m.recommendationEligible, false, m.id);
    assert.equal(m.humanReviewRequired, true, m.id);
    assert.ok(m.teacherProblem && m.focus && m.scopeExclusions.length, m.id);
  }
  assert.equal(index.modules.find((m) => m.parentId === "DISC-09").id, "L3-DISC09-01");
});

test("L3 validator rejects dangling courses and recommendation leakage", async () => {
  const [index, core, graph, courses] = await Promise.all([
    readJson("curriculum-module-index.json"), readJson("core-disciplines.json"),
    readJson("knowledge-graph.json"), readJson("micro-modules.json")
  ]);
  const broken = structuredClone(index);
  broken.modules[0].relatedExistingCourseIds.push("not-a-course");
  broken.modules[1].recommendationEligible = true;
  const errors = await validateCurriculumModuleIndex(broken, { core, graph, courses });
  assert.ok(errors.some((e) => e.includes("unknown related course")));
  assert.ok(errors.some((e) => e.includes("pending outline must not be recommendation eligible")));
});
