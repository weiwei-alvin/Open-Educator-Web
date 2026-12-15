import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { formatReference, normaliseCourse } from "../course-reader.js";

test("reader formats featured course citations without object or undefined placeholders", async () => {
  const raw = JSON.parse(await readFile(new URL("../backward-design-module.json", import.meta.url), "utf8"));
  const refs = normaliseCourse(raw).references.map(formatReference);
  assert.equal(refs.length, 3);
  assert.match(refs[0], /Wiggins/);
  assert.match(refs[1], /UC San Diego/);
  assert.match(refs[2], /Cambridge/);
  assert.ok(refs.every(ref => ref && !/undefined|\[object Object\]/.test(ref)));
  assert.equal(formatReference({ title: "A title", publisher: "A publisher" }), "A title — A publisher");
  assert.equal(formatReference({ title: "A title" }), "A title");
});

test("returning homepage ignores untouched wizard and tolerates malformed deep links", async () => {
  const { buildContinueJourney } = await import("../continue-journey.js");
  const { pageForLegacyHash } = await import("../views.js");
  assert.deepEqual(buildContinueJourney({ wizardDraft: { wizardStep: 0 } }), []);
  assert.equal(buildContinueJourney({wizardDraft:{wizardStep: 1}})[0].href, "growth.html#example-case");
  assert.equal(pageForLegacyHash("#%"), null);
});

test("MOD-C01 reader exposes the complete learner journey and preserves source status", async () => {
  const { StubDocument } = await import("./stub_document.mjs");
  const { StubElement } = await import("./stub_element.mjs");
  const { mountCourseReader } = await import("../course-reader.js");
  const raw = JSON.parse(await readFile(new URL("../backward-design-module.json", import.meta.url), "utf8"));
  const doc = new StubDocument();
  globalThis.document = doc;
  const root = new StubElement("main");
  await mountCourseReader(root, {
    storage: { getItem: () => null, setItem() {} },
    load: async (name) => name === "backward-design-module.json" ? raw : name === "micro-modules.json" ? { modules: [] } : { nodes: [] },
  }).open("backward-design-for-language-teachers");
  const collectText = (node) => [node.textContent || "", ...(node.children || []).map(collectText)].join(" ");
  const rendered = collectText(root);
  for (const step of ["Start here: check your prior knowledge", "Theory: backward design", "Teaching case", "Guided practice", "Independent practice", "Formative rubric", "Use feedback and revise", "Transfer: try an unfamiliar skill or context", "Reflection questions", "Course information"])
    assert.ok(rendered.includes(step), `missing learner-facing step: ${step}`);
  for (const text of [
    raw.diagnosticEntry.prompt, raw.diagnosticEntry.evidenceToBring, raw.diagnosticEntry.routing,
    ...raw.priorKnowledgeCheck.questions, raw.priorKnowledgeCheck.routing,
    raw.feedbackLoop.revisionOpportunity, raw.transferTask.distinctFromAuthenticTask, raw.transferTask.evidence,
  ]) assert.ok(text && rendered.includes(text), `missing course evidence: ${text}`);
  assert.ok(rendered.includes("approved"), "reader must show supplied course status");
  assert.ok(rendered.includes("All rights reserved by publisher; citation only."), "reader must retain source-use terms");
  delete globalThis.document;
});

test("course deep links cannot load withheld or unregistered material", async () => {
  const { loadCourses } = await import("../course-reader.js");
  const files = {};
  for (const name of ["backward-design-module.json", "micro-modules.json", "knowledge-graph.json"])
    files[name] = JSON.parse(await readFile(new URL("../" + name, import.meta.url), "utf8"));
  const load = async name => files[name];
  assert.equal((await loadCourses({ load })).courses.size, 15);
  const micro = files["micro-modules.json"];
  micro.modules[0].status = "pending-human-approval";
  micro.modules.push({...micro.modules[1], id:"unregistered"});
  files["backward-design-module.json"].approvalStatus = "draft";
  const {courses} = await loadCourses({load});
  assert.equal(courses.size, 13);
  assert.ok(!courses.has(micro.modules[0].id) && !courses.has("unregistered"));
  micro.approvalStatus = "pending-human-approval";
  assert.equal((await loadCourses({load})).courses.size, 0);
});
