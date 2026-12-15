import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURSE_TIERS, tierForCourse, tierBadgeText } from "../course-tiers.js";
import { APPROVED_COURSES } from "../approved-course-catalog.js";

test("three tiers defined: verified, peer-tested, community", () => {
  assert.deepEqual(Object.keys(COURSE_TIERS).sort(),
    ["community", "peer-tested", "verified"]);
  for (const tier of Object.values(COURSE_TIERS)) {
    assert.ok(tier.label && tier.description);
  }
});

test("no current course claims Verified or Peer-tested without review", () => {
  assert.equal(APPROVED_COURSES.length, 15);
  for (const course of APPROVED_COURSES) {
    const tier = tierForCourse(course.id);
    assert.equal(tier.id, "community", course.id);
    assert.match(tierBadgeText(course.id), /not yet expert-reviewed/i);
  }
});

test("Backward Design is labeled draft pilot P0", () => {
  assert.match(tierBadgeText("backward-design-for-language-teachers"),
    /Draft pilot/);
});

test("unknown courses default to Community, never Verified", () => {
  assert.equal(tierForCourse("some-future-course").id, "community");
});

test("Academy cards, player, and About governance carry the labels", () => {
  const academy = readFileSync(new URL("../academy.html", import.meta.url), "utf8");
  assert.match(academy, /How to read the course labels/);
  assert.equal((academy.match(/tier-badge/g) || []).length, 4);
  const about = readFileSync(new URL("../about.html", import.meta.url), "utf8");
  assert.match(about, /Open co-creation, honest labels/);
  assert.match(about, /learning goals, sources, and license are required/);
  assert.match(about, /version history/);
  const finder = readFileSync(new URL("../course-finder.js", import.meta.url), "utf8");
  assert.match(finder, /tierBadgeText\(c\.id\)/);
  const reader = readFileSync(new URL("../course-reader.js", import.meta.url), "utf8");
  assert.match(reader, /tierBadgeText\(course\.id\)/);
  const i18n = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  assert.match(i18n, /社群層級 · 尚未經專家審查/);
  assert.match(i18n, /開放共創，誠實標示/);
});
