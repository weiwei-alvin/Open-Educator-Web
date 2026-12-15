import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { CATALOG } from "../course-finder.js";
import { CHECKLIST, courseCompletion, neighbours, normaliseCourse, setChecklistItem } from "../course-reader.js";
import { buildDashboard, dashboardMarkdown, deleteAllLocalRecords, readLocalRecords } from "../dashboard.js";
import { WIZARD_STEPS, createGuidedDemoState, mountGuidedDemo, wizardStepError } from "../guided-demo.js";
import { NEEDS, routeForNeed } from "../needs-entry.js";
import { checkAlignment, draftToJson, draftToMarkdown, emptyDraft, loadDrafts, saveDraft } from "../studio.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");
const memStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    map,
  };
};

test("P0-1 wizard: five steps, validation gates, resume draft", () => {
  assert.equal(WIZARD_STEPS.length, 5);
  const state = createGuidedDemoState();
  assert.equal(wizardStepError(state, 0), "");
  assert.match(wizardStepError(state, 1), /Review every hypothesis/);
  assert.equal(wizardStepError({ ...state, secondEvidence: "" }, 3).includes("second evidence"), true);
  assert.equal(wizardStepError(state, 3), "");

  globalThis.document = new StubDocument();
  const storage = memStorage();
  const root = new StubElement("div");
  const wizard = mountGuidedDemo(root, { storage });
  const buttons = () => root.querySelectorAll("button");
  const button = (label) => buttons().find((b) => b.textContent === label);
  assert.ok(button("Back").disabled);
  assert.equal(button("Next").disabled, false);
  button("Next").dispatch("click");
  assert.equal(wizard.getState().wizardStep, 1);
  assert.equal(button("Next").disabled, true, "hypotheses step gated until confirmation");
  // Draft persisted for resume.
  const saved = JSON.parse(storage.getItem("oew-growth-wizard-draft"));
  assert.equal(saved.wizardStep, 1);
  const root2 = new StubElement("div");
  const resumed = mountGuidedDemo(root2, { storage });
  assert.equal(resumed.getState().wizardStep, 1);
  button("Back").dispatch("click");
  assert.equal(wizard.getState().wizardStep, 0);
});

test("P0-2 needs entry routes to finder preset, quiz, or cycle in plain language", () => {
  assert.ok(NEEDS.length >= 8);
  for (const need of NEEDS) {
    assert.ok(need.label && need.detail, need.id);
    assert.doesNotMatch(`${need.label} ${need.detail}`, /demo|blueprint|SSOT|MVP|P0|planned|pending/i);
    const route = routeForNeed(need.id);
    assert.ok(["finder", "quiz", "cycle"].includes(route.type), need.id);
  }
  assert.equal(routeForNeed("students-not-speaking").skill, "d11-classroom-management");
  assert.equal(routeForNeed("grammar-not-transferring").target, "example-case");
  assert.equal(routeForNeed("not-sure").type, "quiz");
  assert.equal(routeForNeed("own-challenge").target, "assistant");
  assert.equal(routeForNeed("nope"), null);
});

test("P1-1 course reader normalises all 15 real courses with neighbours and progress", async () => {
  const micro = JSON.parse(await read("micro-modules.json"));
  const backward = JSON.parse(await read("backward-design-module.json"));
  const courses = [normaliseCourse(backward), ...micro.modules.map(normaliseCourse)];
  assert.equal(courses.length, 15);
  for (const course of courses) {
    assert.ok(CATALOG.some((c) => c.id === course.id), course.id);
    assert.ok(course.outcomes.length >= 1, course.id);
    assert.ok(course.sections.length >= 3, course.id);
    assert.ok(course.practiceTask, course.id);
    assert.ok(course.reflectionQuestions.length >= 1, course.id);
    assert.ok(course.knowledgeNodeIds.length >= 1, course.id);
  }
  assert.equal(neighbours(CATALOG[0].id).previous, null);
  assert.equal(neighbours(CATALOG[0].id).next.id, CATALOG[1].id);
  assert.equal(neighbours(CATALOG.at(-1).id).next, null);
  const storage = memStorage();
  for (const item of CHECKLIST) setChecklistItem(storage, CATALOG[0].id, item.key, true);
  const progress = JSON.parse(storage.getItem("oew-course-progress"));
  assert.equal(courseCompletion(progress, CATALOG[0].id).finished, true);
});

test("P1-2 studio alignment check, save, and export", () => {
  const draft = emptyDraft();
  let check = checkAlignment(draft);
  assert.equal(check.aligned, false);
  assert.ok(check.issues.length >= 4);
  Object.assign(draft, {
    title: "Writing with past tense",
    transferGoal: "Learners write a short recount using past forms independently.",
    understanding: "Form choices carry time meaning for a reader.",
    essentialQuestions: "How does a reader know when it happened?",
    knowledgeSkills: "Regular past forms; time markers.",
    performanceEvidence: "Independent recount: attempt and accurate-use rates.",
    rubric: "Time reference clear; verb forms accurate; revision improves one error.",
    learningPlan: "Model, guided combining, scaffolded recount, independent recount.",
    scaffoldRelease: "Sentence frames removed in the final recount.",
    reflection: "Compare baseline and parallel recount; keep, adjust, or stop.",
  });
  check = checkAlignment(draft);
  assert.equal(check.aligned, true, check.issues.join("; "));
  assert.ok(check.stages.every((s) => s.complete));
  const md = draftToMarkdown(draft);
  assert.match(md, /Stage 1 — Desired results/);
  assert.match(md, /Writing with past tense/);
  assert.equal(JSON.parse(draftToJson(draft)).draft.title, "Writing with past tense");
  const storage = memStorage();
  saveDraft(storage, draft);
  assert.equal(loadDrafts(storage).length, 1);
  saveDraft(storage, { ...draft, title: "Revised" });
  assert.equal(loadDrafts(storage).length, 1, "same id replaces");
});

test("P1-3 dashboard from local records only, honest empty state, no ranking", () => {
  const empty = buildDashboard({});
  assert.equal(empty.empty, true);
  assert.ok(empty.nextActions.length >= 2);
  const records = {
    cycles: [{
      savedAt: "2026-12-11T00:00:00.000Z",
      challenge: "Grammar not transferring",
      confirmedHypothesis: "Recognition has not become procedural knowledge.",
      teacherProgress: {
        nextLearningFocus: "Diagnostic transfer",
        dimensions: [{ name: "Evidence interpretation", shortfall: "", baselineLevel: 1, revisedLevel: 2, transferLevel: 2 }],
      },
    }],
    courseProgress: { [CATALOG[1].id]: { done: ["outcomes", "concepts"], updatedAt: "2026-12-11T01:00:00.000Z" } },
    studioDrafts: [{ id: "s1", title: "Recount unit", updatedAt: "2026-12-11T02:00:00.000Z" }],
  };
  const dash = buildDashboard(records);
  assert.equal(dash.empty, false);
  assert.equal(dash.timeline.length, 3);
  assert.equal(dash.dimensions[0].change, 1);
  assert.ok(dash.nextActions.some((a) => a.href.startsWith("academy.html#course=")));
  const md = dashboardMarkdown(records);
  assert.match(md, /not a ranking or a total score/);
  assert.doesNotMatch(md, /total score: \d|rank #/i);
  const storage = memStorage();
  storage.setItem("oew-growth-cycles", JSON.stringify({ cycles: records.cycles }));
  storage.setItem("oew-course-progress", JSON.stringify(records.courseProgress));
  storage.setItem("oew-studio-drafts", JSON.stringify(records.studioDrafts));
  assert.equal(readLocalRecords(storage).cycles.length, 1);
  deleteAllLocalRecords(storage);
  assert.equal(readLocalRecords(storage).cycles.length, 0);
  assert.equal(storage.map.size, 0);
});

test("priority build is wired into the page without internal language", async () => {
  const page = await read("growth.html") + await read("academy.html") + await read("studio.html");
  for (const needle of ["needs-entry.js", "course-reader.js", "studio.js", "dashboard.js",
    'id="needs-entry"', 'id="course-reader-app"', 'id="studio-app"', 'id="portfolio-dashboard"',
    "Start from what you recognise", "#course=backward-design-for-language-teachers"])
    assert.ok(page.includes(needle), needle);
  const visible = page
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/Full Cross-Origin Demo/g, "");
  assert.doesNotMatch(visible, /\bdemo\b|doctrine|blueprint|SSOT|hackathon|\bMVP\b|\bP0\b|reference implementation|System 0[1-4]|AREA-\d|DISC-\d|MOD-C01|pending|approval|\bplanned\b/i);
  assert.doesNotMatch(page, /Coming later.*design canvas/s);
});
