import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { CATALOG, DISCIPLINES, FEATURED_COURSES, QUIZ, SKILLS, filterCourses, finderShowsCatalog, recommend } from "../course-finder.js";
import { APPROVED_COURSES, buildApprovedCatalog } from "../approved-course-catalog.js";

test("shared approved catalog has the exact canonical ID set", async () => {
  const actual = new Set(CATALOG.map((course) => course.id));
  const approved = new Set(APPROVED_COURSES.map((course) => course.id));
  assert.deepEqual(actual, approved);
  assert.equal(actual.size, 15);
  assert.equal(APPROVED_COURSES.find((c) => c.canonicalId === "MOD-C01")?.id, "backward-design-for-language-teachers");
  const microContent = JSON.parse(await readFile(new URL("../micro-modules.json", import.meta.url), "utf8"));
  const backward = JSON.parse(await readFile(new URL("../backward-design-module.json", import.meta.url), "utf8"));
  const contentIds = new Set([
    ...microContent.modules.filter((m) => microContent.approvalStatus === "approved" && microContent.status === "approved" && m.status === "approved" && m.approvedBy === "creator").map((m) => m.id),
    ...(backward.status === "approved" && backward.approvalStatus === "approved" && backward.approvedBy === "creator" ? [backward.id] : []),
  ]);
  assert.deepEqual(new Set(APPROVED_COURSES.map((c) => c.canonicalId)), contentIds);
  const withheld = buildApprovedCatalog({...backward, status:"draft"}, [{id:"future", status:"pending-human-approval"}]);
  assert.equal(withheld.length, 0);
  for (const entry of APPROVED_COURSES) {
    const source = [backward,...microContent.modules].find(x => x.id === entry.canonicalId);
    assert.equal(entry.version, source.version);
    assert.equal(entry.title, source.title);
  }
  assert.equal(DISCIPLINES.length, 21);
  for (const c of CATALOG) {
    assert.ok(SKILLS[c.domainId], c.id);
    assert.ok(DISCIPLINES.includes(c.discipline), c.discipline);
    assert.equal(c.href, `#course=${c.id}`);
  }
});

test("finder filters by query, discipline, skill, and time", () => {
  assert.equal(filterCourses().length, 15);
  assert.ok(filterCourses({ query: "grammar" }).some((c) => c.title.includes("Grammar as a Choice")));
  assert.ok(filterCourses({ query: "課程設計" }).length >= 2);
  const byDiscipline = filterCourses({ discipline: "課程設計 Curriculum Design" });
  assert.ok(byDiscipline.length >= 2 && byDiscipline.every((c) => c.discipline.startsWith("課程設計")));
  const bySkill = filterCourses({ skill: "d10-assessment-and-feedback" });
  assert.equal(bySkill.length, 2);
  assert.ok(filterCourses({ maxMinutes: 30 }).every((c) => c.estimatedMinutes <= 30));
  assert.equal(filterCourses({ query: "zzzz-no-match" }).length, 0);
});

test("every quiz option maps to a real course and known skill area", () => {
  assert.equal(QUIZ.length, 8);
  for (const q of QUIZ) {
    assert.ok(q.options.length >= 3, q.id);
    for (const opt of q.options) {
      assert.ok(CATALOG.some((c) => c.id === opt.courseId), `${q.id}: ${opt.courseId}`);
      assert.ok(SKILLS[opt.domainId], `${q.id}: ${opt.domainId}`);
      assert.ok(opt.why.length > 0);
    }
  }
});

test("recommendations follow answers, carry rationale, and never rank", () => {
  const answers = { "q-grammar-use": 1, "q-unit": 1, "q-feedback": 0 };
  const { courses, shortfallAreas, answered } = recommend(answers);
  assert.equal(answered, 3);
  assert.equal(courses[0].id, "backward-design-for-language-teachers");
  assert.ok(courses.length <= 3);
  for (const c of courses) assert.ok(c.rationale.length > 0, c.id);
  assert.ok(shortfallAreas.some((a) => a.domainId === "d05-curriculum-design"));
  assert.doesNotMatch(JSON.stringify({ courses, shortfallAreas }), /rank|score|certif/i);
  assert.deepEqual(recommend({}), { courses: [], shortfallAreas: [], answered: 0 });
});

test("featured courses catalog and Academy finder/quiz separation", async () => {
  assert.equal(FEATURED_COURSES.length, 4);
  assert.equal(FEATURED_COURSES[0].id, "backward-design-for-language-teachers");
  assert.equal(new Set(FEATURED_COURSES.map((c) => c.discipline)).size, 4, "across disciplines");
  const page = await readFile(new URL("../academy.html", import.meta.url), "utf8");
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(!home.includes('id="course-finder"'), "full search not on homepage");
  assert.ok(home.includes('id="learning-map-app"'), "homepage hosts 60-second learning map");
  const academy = page.slice(page.indexOf('id="academy"'), page.indexOf('id="diagnostic"'));
  assert.ok(academy.includes('id="find"') && academy.includes('id="course-finder"'));
  assert.ok(!academy.includes('id="diagnostic-quiz"'), "quiz is a standalone diagnostic flow");
  // Academy stays short: featured four by default, full catalog behind
  // search/filter/Browse all; the 21 disciplines live on Knowledge.
  for (const c of FEATURED_COURSES) assert.ok(academy.includes(`#course=${c.id}`), c.id);
  assert.ok(academy.includes('class="rows featured-courses"'));
  assert.ok(!academy.includes('class="academy-disciplines"'));
  const knowledge = await readFile(new URL("../knowledge.html", import.meta.url), "utf8");
  // Knowledge shows disciplines as search filters (not a full list wall);
  // the page loads the canonical discipline file to build them.
  assert.ok(knowledge.includes('id="disciplines"') && knowledge.includes('src="knowledge-page.js"'));
  const kbPage = await readFile(new URL("../knowledge-page.js", import.meta.url), "utf8");
  assert.ok(kbPage.includes("core-disciplines.json"));
  assert.equal(finderShowsCatalog({}), false, "catalog hidden by default");
  assert.equal(finderShowsCatalog({ browseAll: true }), true);
  assert.equal(finderShowsCatalog({ query: "grammar" }), true);
  assert.equal(finderShowsCatalog({ discipline: DISCIPLINES[0] }), true);
  const diagnostic = page.slice(page.indexOf('id="diagnostic"'), page.indexOf('id="course-reader"'));
  assert.ok(diagnostic.includes('id="quiz-heading"') && diagnostic.includes('id="diagnostic-quiz"'));
  const js = await readFile(new URL("../course-finder.js", import.meta.url), "utf8");
  assert.match(js, /self-reflection guide/);
  assert.match(js, /not a validated assessment/);
  assert.match(js, /no score, ranking, or certification/);
  assert.match(js, /nothing is saved or sent/);
  assert.doesNotMatch(js, /localStorage|fetch\(/);
});
