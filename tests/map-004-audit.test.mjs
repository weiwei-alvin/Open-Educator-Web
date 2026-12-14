import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), "utf8"));

test("MAP-004 audit traces every untagged competency to approved text and its cited source", async () => {
  const [matrix, collection, audit] = await Promise.all([
    readJson("curriculum-coverage-matrix.json"), readJson("micro-modules.json"),
    readFile(new URL("../docs/audits/MAP-004-untagged-competencies.md", import.meta.url), "utf8")
  ]);
  const modules = new Map(collection.modules.map((module) => [module.id, module]));
  const rows = audit.split("\n").filter((line) => line.startsWith("| `d") && !line.includes("能力 ID（簡稱）"));
  const auditedIds = rows.map((line) => line.match(/\| `([^`]+)`/)?.[1]);
  assert.deepEqual(auditedIds, matrix.untaggedCompetencyIds);
  for (const row of rows) {
    const moduleIds = [...row.matchAll(/`(micro-[^`]+)`/g)].map((match) => match[1]);
    assert.ok(moduleIds.length > 0, `missing content reference: ${row}`);
    for (const id of moduleIds) {
      const module = modules.get(id);
      assert.ok(module, `unknown module ${id}`);
      assert.equal(module.status, "approved", `${id} must be approved per course register`);
      assert.ok(module.guidedPractice || module.authenticTask, `${id} has no task evidence`);
      assert.ok(module.rubric && module.assessmentIndicators, `${id} has no rubric/indicator evidence`);
      for (const reference of module.references ?? []) {
        assert.ok(audit.includes(reference.title), `missing source title for ${id}: ${reference.title}`);
        assert.ok(audit.includes(reference.url), `missing source URL for ${id}: ${reference.url}`);
        assert.equal(reference.role, "reference-only", `${id} source role changed; recheck audit`);
      }
    }
    assert.match(row, /批次 \d/, "row must include batch priority");
  }
});
