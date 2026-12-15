import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { App } from "../script.js";

const root = new URL("../", import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, root), "utf8"));
const micro = read("micro-modules.json");
const pilot = read("backward-design-module.json");
const kg = read("knowledge-graph.json");
const ins = read("instructional-system.json");
const catalog = read("peer/public-catalog.json");
const courses = [...micro.modules, pilot];
const nodeIds = new Set(kg.nodes.map((n) => n.id));

test("all 15 courses meet System 03 Stage 1/2 repair fields, creator-approved", () => {
  assert.equal(courses.length, 15);
  for (const c of courses) {
    assert.ok(c.transferGoals?.length >= 1, c.id);
    assert.ok(c.enduringUnderstandings?.length >= 1, c.id);
    assert.ok(c.diagnosticEntry?.prompt && c.diagnosticEntry?.routing, c.id);
    assert.ok(c.shareExit?.artifact && c.shareExit?.contribution, c.id);
    assert.ok(c.priorKnowledgeCheck?.questions?.length >= 2, c.id);
    assert.ok(c.workedExample?.steps?.length >= 2, c.id);
    assert.ok(c.retrievalPractice?.prompts?.length >= 2, c.id);
    assert.ok(c.transferTask?.description && c.transferTask?.distinctFromAuthenticTask, c.id);
    const rubric = c.rubric || c.assessmentRubric;
    assert.ok(rubric.dimensions.length >= 3, c.id);
    assert.match(rubric.notice, /Not a teacher ranking/);
    for (const id of c.knowledgeNodeIds) assert.ok(nodeIds.has(id), `${c.id} -> ${id}`);
    assert.equal(c.status === "approved" && c.approvalStatus !== "pending-human-approval", true, c.id);
    assert.equal(c.approvedAt, "2026-12-11", c.id);
  }
  assert.match(micro.canonicalNote, /canonical/);
});

test("unit component standard has 16 components and explicit coverage", () => {
  const comps = ins.unitComponentStandard.components;
  assert.equal(comps.length, 16);
  for (const c of courses) {
    for (const comp of comps) {
      const cov = c.unitComponentCoverage[comp.id];
      assert.ok(cov && cov.status && cov.field, `${c.id} ${comp.id}`);
    }
    // Honest partials remain visible, not silently present.
    assert.equal(c.unitComponentCoverage["core-readings"].status, "partial-reference-only", c.id);
    assert.equal(c.unitComponentCoverage["worked-examples"].status, "partial-lightweight", c.id);
  }
  const audit = ins.audit.courses;
  assert.equal(audit.length, 15);
  for (const a of audit) assert.ok(a.componentCoverage && a.gaps.length > 0, a.id);
});

test("four presentation levels on nodes and courses, with guardrails", () => {
  assert.deepEqual(kg.presentationLevels.map((l) => l.id), [
    "L1-quick-understanding", "L2-conceptual-learning",
    "L3-professional-application", "L4-academic-inquiry",
  ]);
  assert.match(kg.presentationLevels[0].rule, /cannot replace/);
  assert.match(kg.presentationLevels[3].rule, /never an entry threshold/);
  for (const n of kg.nodes) {
    for (const l of kg.presentationLevels) assert.ok(n.presentationLevels[l.id], `${n.id} ${l.id}`);
  }
  for (const c of courses) {
    assert.equal(c.presentationLevels.entryLevel, "L2-conceptual-learning", c.id);
    assert.match(c.presentationLevels.note, /cannot replace/);
  }
  // Bidirectional: node courseIds include courses referencing the node.
  for (const c of courses) {
    for (const id of c.knowledgeNodeIds) {
      const node = kg.nodes.find((n) => n.id === id);
      assert.ok(node.courseIds.includes(c.id), `${id} missing ${c.id}`);
    }
  }
});

test("site actions expose learning and instructional systems", () => {
  const ls = App.page.getLearningSystem();
  assert.equal(ls.modes.length, 6);
  assert.equal(ls.professionalLearningCycle.stages.length, 8);
  assert.deepEqual(ls.professionalLearningCycle.progression.map((p) => p.id),
    ["knowledge-consumer", "knowledge-practitioner", "knowledge-contributor"]);
  const isys = App.page.getInstructionalSystem();
  assert.equal(isys.courseDesignStandard.stages.length, 3);
  assert.equal(isys.unitComponentStandard.components.length, 16);
  assert.equal(isys.knowledgePresentationLevels.length, 4);
  assert.ok(isys.qualityGates.length >= 8 && isys.antiPatterns.length >= 5);
  const manifest = read("agent-manifest.json");
  for (const t of ["get_learning_system", "get_instructional_system"])
    assert.ok(manifest.actions.agentTools.includes(t), t);
  // Public page is a service IA, not doctrine exposition: the four
  // questions are answered by Academy/Knowledge, Pathways choices, course
  // structure, and diagnosis/agent/peer/portfolio support.
  const html = ["index.html", "academy.html", "knowledge.html", "studio.html",
    "growth.html", "about.html", "settings.html"]
    .map((f) => readFileSync(new URL(f, root), "utf8")).join("\n");
  for (const needle of ['href="academy.html"', 'href="knowledge.html"',
    'href="academy.html#find"', 'id="pathways"', 'href="studio.html"',
    'href="academy.html#diagnostic"', 'href="growth.html"', 'href="#workspace-tools"',
    'id="example-case-app"', 'id="knowledge-graph-explorer"'])
    assert.ok(html.includes(needle), needle);
  for (const doctrine of ["System 01", "System 02", "System 03",
    "老師們怎麼學", "我們怎麼教", "knowledge consumer",
    "Stage 1 — Desired Results", "evidence theatre", "data-level-filter",
    "Four guiding questions"])
    assert.ok(!html.includes(doctrine), `doctrine leaked to public page: ${doctrine}`);
});

test("peer catalog carries system metadata and approved courses", () => {
  const systems = catalog.entries.filter((e) => e.kind === "oew-system");
  assert.equal(systems.length, 2);
  assert.equal(catalog.counts.systems, 2);
  const micros = catalog.entries.filter((e) => e.kind === "micro-module");
  assert.equal(micros.length, 14);
  for (const m of micros) {
    assert.equal(m.status, "approved", m.id);
    assert.ok(m.knowledgeNodeIds.length >= 2, m.id);
  }
});
