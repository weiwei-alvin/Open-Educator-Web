import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = async (file) => JSON.parse(await readFile(path.join(root, file), "utf8"));

export async function validateCurriculumModuleIndex(index, { core, graph, courses }) {
  const errors = [];
  const modules = index?.modules;
  if (!Array.isArray(modules) || modules.length !== 21) return ["modules must contain exactly 21 L3 records"];
  const disciplineIds = new Set(core.disciplines.map((d) => d.id));
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
  const allCourseIds = new Set(courses.modules.map((c) => c.id));
  allCourseIds.add("MOD-C01");
  const ids = new Set();
  const parents = new Set();
  for (const m of modules) {
    if (ids.has(m.id)) errors.push(`duplicate module id: ${m.id}`);
    ids.add(m.id);
    if (parents.has(m.parentId)) errors.push(`duplicate L3 parent: ${m.parentId}`);
    parents.add(m.parentId);
    const d = core.disciplines.find((x) => x.id === m.parentId);
    if (!d) { errors.push(`${m.id}: unknown parent ${m.parentId}`); continue; }
    if (m.level !== 3 || !m.id.match(/^L3-DISC\d{2}-01$/)) errors.push(`${m.id}: invalid L3 level or stable id`);
    if (m.status === "proposed-outline-pending-human-review" && m.recommendationEligible !== false) errors.push(`${m.id}: pending outline must not be recommendation eligible`);
    if (m.humanReviewRequired !== true) errors.push(`${m.id}: human review must remain required`);
    if (JSON.stringify(m.knowledgeNodeIds) !== JSON.stringify(d.knowledgeNodeIds)) errors.push(`${m.id}: knowledgeNodeIds differ from source discipline`);
    if (JSON.stringify(m.prerequisiteDisciplineIds) !== JSON.stringify(d.prerequisiteDisciplineIds)) errors.push(`${m.id}: prerequisites differ from source discipline`);
    if (JSON.stringify(m.competencyDomains.map((x) => [x.code, x.relation])) !== JSON.stringify(d.competencyDomains.map((x) => [x.code, x.relation]))) errors.push(`${m.id}: competency mapping differs from source discipline`);
    for (const nodeId of m.knowledgeNodeIds) {
      const node = nodeById.get(nodeId);
      if (!node) errors.push(`${m.id}: missing knowledge node ${nodeId}`);
      else if (!node.referencedByDisciplineIds.includes(d.id)) errors.push(`${m.id}: ${nodeId} does not reference ${d.id}`);
    }
    for (const pre of m.prerequisiteDisciplineIds) if (!disciplineIds.has(pre)) errors.push(`${m.id}: unknown prerequisite ${pre}`);
    for (const courseId of m.relatedExistingCourseIds) if (!allCourseIds.has(courseId)) errors.push(`${m.id}: unknown related course ${courseId}`);
  }
  for (const d of core.disciplines) if (!parents.has(d.id)) errors.push(`missing L3 record for ${d.id}`);
  if (index.policy?.pendingItemsRecommendationEligible !== false || index.policy?.courseProductionAllowed !== false) errors.push("planning policy must block recommendations and course production");
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [index, core, graph, courses] = await Promise.all([
    read("curriculum-module-index.json"), read("core-disciplines.json"), read("knowledge-graph.json"), read("micro-modules.json")
  ]);
  const errors = await validateCurriculumModuleIndex(index, { core, graph, courses });
  if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
  else console.log(`Validated ${index.modules.length} L3 outline records against disciplines, knowledge nodes, prerequisites, and existing courses.`);
}
