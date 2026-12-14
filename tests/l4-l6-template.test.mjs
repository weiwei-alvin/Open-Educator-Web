import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const schemaPath = new URL("../docs/templates/l4-l6-course-template.schema.json", import.meta.url);
const examplePath = new URL("../docs/templates/l4-l6-course-template.example.json", import.meta.url);
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
const example = JSON.parse(readFileSync(examplePath, "utf8"));

test("L4-L6 schema is valid JSON Schema and accepts its complete example", () => {
  const script = [
    "import json,sys",
    "from jsonschema import Draft202012Validator",
    "schema=json.load(open(sys.argv[1],encoding='utf-8'))",
    "instance=json.load(open(sys.argv[2],encoding='utf-8'))",
    "Draft202012Validator.check_schema(schema)",
    "validator=Draft202012Validator(schema)",
    "errors=list(validator.iter_errors(instance))",
    "assert not errors, '\\n'.join(e.message for e in errors)",
    "bad=json.loads(json.dumps(instance))",
    "del bad['course']['accessibility']",
    "assert list(validator.iter_errors(bad)), 'required accessibility contract must reject incomplete course'",
  ].join(";");
  const result = spawnSync("python3", ["-c", script, schemaPath.pathname, examplePath.pathname], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("example references resolve across course, unit, knowledge nodes, activities and sources", () => {
  const course = example.course;
  const unitIds = new Set(example.units.map((x) => x.id));
  const nodeIds = new Set(example.knowledgeNodes.map((x) => x.id));
  const activityIds = new Set(course.activities.map((x) => x.id));
  const outcomeIds = new Set(course.learningOutcomes.map((x) => x.id));
  const sourceIds = new Set(course.literature.map((x) => x.sourceId));
  assert.ok(unitIds.has(course.unitIds[0]));
  assert.ok(course.activities.every((a) => a.outcomeIds.every((id) => outcomeIds.has(id))));
  assert.ok(example.units.every((u) => u.objectiveIds.every((id) => outcomeIds.has(id))));
  assert.ok(example.units.every((u) => u.parentCourseId === course.id && u.conceptNodeIds.every((id) => nodeIds.has(id)) && u.activityIds.every((id) => activityIds.has(id))));
  assert.ok(example.knowledgeNodes.every((n) => unitIds.has(n.parentUnitId) && n.sourceIds.every((id) => sourceIds.has(id))));
  assert.ok(course.knowledgeNodeIds.every((id) => nodeIds.has(id)));
});

test("schema requires the complete course-design and human-review contract", () => {
  const required = new Set(schema.$defs.course.required);
  for (const key of ["learningOutcomes", "prerequisites", "diagnosticEntry", "concepts", "literature", "activities", "practice", "evidence", "rubric", "transferTask", "accessibility", "licensing", "humanStatus"])
    assert.ok(required.has(key), `missing required course property ${key}`);
  assert.ok(schema.$defs.unit.required.includes("humanStatus"));
  assert.ok(schema.$defs.knowledgeNode.required.includes("humanStatus"));
  assert.ok(schema.$defs.knowledgeNode.required.includes("sourceIds"));
});
