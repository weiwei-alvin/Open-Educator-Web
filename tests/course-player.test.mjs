import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  CHECKLIST, buildUnits, courseCompletion, mountCourseReader,
  normaliseCourse, setUnitDone, unitProgress,
} from "../course-reader.js";

const read = async (name) =>
  JSON.parse(await readFile(new URL("../" + name, import.meta.url), "utf8"));

function memStorage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
  };
}

test("player splits Backward Design and all 14 short courses into units covering every phase", async () => {
  const backward = normaliseCourse(await read("backward-design-module.json"));
  const micro = await read("micro-modules.json");
  const courses = [backward, ...micro.modules.map(normaliseCourse)];
  assert.equal(courses.length, 15);
  for (const course of courses) {
    const units = buildUnits(course);
    assert.ok(units.length >= 8, `${course.id}: only ${units.length} units`);
    const phases = new Set(units.map((u) => u.phase));
    for (const { key } of CHECKLIST)
      assert.ok(phases.has(key), `${course.id}: no unit for phase ${key}`);
    const titles = units.map((u) => u.title);
    for (const expected of ["Outcomes and essential question", "Teaching case",
      "Worked example", "Guided practice", "Independent practice",
      "Check yourself: recall before you look",
      "Practice task for your next lesson", "Reflection"])
      assert.ok(titles.includes(expected), `${course.id}: missing unit ${expected}`);
    // No invented content: every unit carries at least one real block.
    for (const unit of units) assert.ok(unit.blocks.length >= 1, unit.title);
  }
  const bdTitles = buildUnits(backward).map((u) => u.title);
  for (const expected of ["Start here: check your prior knowledge",
    "Theory: backward design", "Key concepts", "Formative rubric",
    "Use feedback and revise", "Transfer: try an unfamiliar skill or context"])
    assert.ok(bdTitles.includes(expected), `Backward Design missing ${expected}`);
});

test("unit progress syncs checklist phases for the My Growth record", async () => {
  const course = normaliseCourse(await read("backward-design-module.json"));
  const storage = memStorage();
  const units = buildUnits(course);
  for (const unit of units) setUnitDone(storage, course, unit.id, true);
  const progress = JSON.parse(storage.getItem("oew-course-progress"));
  assert.equal(unitProgress(progress, course).finished, true);
  assert.equal(courseCompletion(progress, course.id).finished, true);
  // Unmarking one unit reopens its phase.
  setUnitDone(storage, course, units[0].id, false);
  const reopened = JSON.parse(storage.getItem("oew-course-progress"));
  assert.equal(courseCompletion(reopened, course.id).finished, false);
  assert.equal(unitProgress(reopened, course).completed, units.length - 1);
});

test("player renders contents, switches units, marks complete, saves reflection", async () => {
  const { StubDocument } = await import("./stub_document.mjs");
  const { StubElement } = await import("./stub_element.mjs");
  const raw = await read("backward-design-module.json");
  globalThis.document = new StubDocument();
  const root = new StubElement("main");
  const storage = memStorage();
  await mountCourseReader(root, {
    storage,
    load: async (name) => name === "backward-design-module.json" ? raw
      : name === "micro-modules.json" ? { modules: [] } : { nodes: [] },
  }).open("backward-design-for-language-teachers");

  const all = [];
  const walk = (node) => { all.push(node); (node.children || []).forEach(walk); };
  walk(root);
  const byClass = (cls) => all.filter((n) => (n.className || "").split(" ").includes(cls));
  const units = buildUnits(normaliseCourse(raw));

  const tocItems = byClass("course-toc-item");
  assert.equal(tocItems.length, units.length);
  const panels = byClass("course-unit");
  assert.equal(panels.length, units.length);
  assert.equal(panels.filter((p) => !p.hidden).length, 1, "one unit visible at a time");

  // Next-unit button advances and completes the unit left behind.
  const nextButtons = all.filter((n) => n.tag === "button" &&
    (n.textContent || "").startsWith("Next unit:"));
  assert.ok(nextButtons.length >= 1);
  nextButtons[0].dispatch("click");
  assert.equal(panels[0].hidden, true);
  assert.equal(panels[1].hidden, false);
  let progress = JSON.parse(storage.getItem("oew-course-progress"));
  const entry = progress["backward-design-for-language-teachers"];
  assert.ok(entry.units.includes(units[0].id), "leaving via Next marks the unit done");
  assert.equal(entry.lastUnit, units[1].id);

  // Contents toggle for small screens.
  const toggle = byClass("course-toc-toggle")[0];
  toggle.dispatch("click");
  assert.equal(toggle.getAttribute("aria-expanded"), "true");

  // Retrieval self-check reveals the course's own concepts.
  const feedback = byClass("course-feedback")[0];
  assert.equal(feedback.hidden, true);
  const check = all.find((n) => n.tag === "button" &&
    n.textContent === "Check against the course");
  check.dispatch("click");
  assert.equal(feedback.hidden, false);

  // Reflection box persists on this device.
  const areas = byClass("course-answer");
  const reflection = areas.at(-1);
  reflection.value = "Try sentence frames, then remove them.";
  reflection.dispatch("input");
  progress = JSON.parse(storage.getItem("oew-course-progress"));
  assert.equal(progress["backward-design-for-language-teachers"].reflection,
    "Try sentence frames, then remove them.");

  // Progress bar reflects completed units.
  const bar = byClass("course-progress-bar")[0];
  assert.equal(bar.getAttribute("aria-valuemax"), String(units.length));
  assert.ok(Number(bar.getAttribute("aria-valuenow")) >= 1);
  delete globalThis.document;
});
