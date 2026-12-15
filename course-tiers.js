// Course quality tiers — transparent status, never inflated.
//
// Open co-creation means uneven quality; the answer is labeling, not
// gatekeeping. Every course shows which tier it is in so teachers know
// what they are reading:
//
//   verified    — reviewed by the Open Educator Web editors against the
//                 contribution template (goals, sources, license) and
//                 checked for accuracy.
//   peer-tested — used by other teachers who reported classroom evidence
//                 back; the reports travel with the course.
//   community   — contributed or drafted, not yet reviewed. Read with
//                 your own judgment.
//
// Honest current state (2026-12-15): none of the fifteen courses has had
// expert review or a teacher pilot yet, so none is Verified and none is
// Peer-tested. Backward Design is the P0 draft pilot; the fourteen short
// courses are creator-approved drafts. All sit in the Community tier
// until review or classroom evidence moves them up.

export const COURSE_TIERS = Object.freeze({
  verified: Object.freeze({
    id: "verified",
    label: "Verified",
    description:
      "Reviewed by the Open Educator Web editors for accuracy, sources, and license.",
  }),
  "peer-tested": Object.freeze({
    id: "peer-tested",
    label: "Peer-tested",
    description:
      "Used by other teachers who reported classroom evidence back; the reports travel with the course.",
  }),
  community: Object.freeze({
    id: "community",
    label: "Community",
    description:
      "Contributed or drafted, not yet reviewed. Read with your own judgment.",
  }),
});

// Per-course tier assignment. Anything not listed defaults to Community:
// a course earns Verified or Peer-tested only through review or evidence,
// never by being published.
const COURSE_TIER_OVERRIDES = Object.freeze({
  "backward-design-for-language-teachers": Object.freeze({
    tier: "community",
    note: "Draft pilot · not yet expert-reviewed",
  }),
});

export function tierForCourse(courseId) {
  const override = COURSE_TIER_OVERRIDES[courseId];
  const tier = COURSE_TIERS[override?.tier] ?? COURSE_TIERS.community;
  return Object.freeze({
    ...tier,
    note: override?.note ?? "Not yet expert-reviewed",
  });
}

// Badge text shown on Academy cards and in the course player, e.g.
// "Community · Not yet expert-reviewed".
export function tierBadgeText(courseId) {
  const { label, note } = tierForCourse(courseId);
  return `${label} · ${note}`;
}
