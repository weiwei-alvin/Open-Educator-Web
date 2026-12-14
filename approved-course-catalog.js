// The reader, finder, quiz and inquiry use one projection of the existing
// course indexes. Keep the public slug and the curriculum ID distinct.
import { PILOT_MODULE } from "./curriculum.js";
import { MICRO_MODULE_INDEX } from "./micro-modules-index.js";

export function buildApprovedCatalog(pilot, modules) {
  const courses = [];
  if (pilot?.id === "MOD-C01" && pilot.status === "approved" &&
      pilot.approvalStatus === "approved" && pilot.approvedBy === "creator") {
    courses.push({
      id: "backward-design-for-language-teachers", canonicalId: pilot.id,
      title: pilot.title, estimatedMinutes: pilot.estimatedMinutes, version: pilot.version,
      domainId: "d05-curriculum-design", kind: "Featured course",
    });
  }
  for (const m of modules) {
    if (m.status !== "approved") continue;
    courses.push({
      id: m.id, canonicalId: m.id, title: m.title, estimatedMinutes: m.estimatedMinutes,
      domainId: m.domainId, kind: "Short course", version: m.version,
    });
  }
  return Object.freeze(courses.map(Object.freeze));
}

export const APPROVED_COURSES = buildApprovedCatalog(PILOT_MODULE, MICRO_MODULE_INDEX);
const byId = new Map(APPROVED_COURSES.flatMap(c => [[c.id, c], [c.canonicalId, c]]));
export function approvedCourse(id) {
  return byId.get(id) ?? null;
}
