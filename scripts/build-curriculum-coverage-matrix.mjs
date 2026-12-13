import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = async (file) => JSON.parse(await readFile(path.join(root, file), "utf8"));
const batchById = {
  "DISC-01": 1, "DISC-05": 1,
  "DISC-02": 2,
  "DISC-03": 3, "DISC-04": 3, "DISC-17": 3,
  "DISC-06": 4, "DISC-09": 4, "DISC-20": 4,
  "DISC-07": 5, "DISC-10": 5,
  "DISC-08": 6, "DISC-11": 6, "DISC-12": 6, "DISC-19": 6,
  "DISC-13": 7, "DISC-14": 7, "DISC-15": 7,
  "DISC-16": 8, "DISC-18": 8,
  "DISC-21": 9
};
const batchRationale = {
  1: "先建立無學科先備的教育目的與英語語言知識基礎；DISC-01 無專屬課程，需先確認範圍。",
  2: "承接教育學基礎，處理學習者發展與個別差異的先備概念；不做心理診斷。",
  3: "在學習者基礎上梳理學習機制、教育倫理及教師課堂語言；新增 DISC-17 內容待專家審查。",
  4: "依已具備的先備關係進入習得、課程設計與政策權益；法規項須逐場域確認。",
  5: "建立語言教學法及教學設計基礎；DISC-10 支援多個後續學科，MOD-C01 僅為 pilot。",
  6: "銜接英語學科教學、教材、一般評量與數位 AI 範圍；DISC-11 無專屬課程，需先做範圍／授權查核。",
  7: "使用先前設計知識處理課室互動、融合支持與研究方法；需審查不同場域適用性。",
  8: "在設計、研究方法及課室先備後處理教學實踐與語言測驗；新增學科仍待專家審查。",
  9: "最後承接教學實踐，整理專業關係、職涯與福祉；避免將組織性壓力歸咎個人。"
};
const [core, framework, micro, pilot] = await Promise.all([
  load("core-disciplines.json"), load("competency-framework.json"), load("micro-modules.json"), load("backward-design-module.json")
]);
const competencies = framework.domains.flatMap((domain) => domain.competencies.map((item) => ({
  id: item.id, domainCode: domain.code, name: item.name
})));
if (core.disciplines.length !== 21 || competencies.length !== 45) throw new Error("Expected 21 disciplines and 45 site competencies");
const approvedMicroIds = new Set(micro.modules.filter((m) => m.status === "approved").map((m) => m.id));
const classificationByAsset = new Map(core.assetClassification.map((asset) => [asset.assetId, asset.parentDisciplineId]));
const disciplines = core.disciplines.map((d) => {
  const ownedApprovedModules = micro.modules.filter((m) => approvedMicroIds.has(m.id) && classificationByAsset.get(m.id) === d.id);
  const directCompetencyCourseEvidence = {};
  for (const module of ownedApprovedModules) for (const competencyId of module.competencyIds) {
    (directCompetencyCourseEvidence[competencyId] ??= []).push(module.id);
  }
  return {
    id: d.id,
    displayNumber: d.number,
    title: d.titleZh,
    batchOrder: batchById[d.id],
    teacherProblem: d.coreQuestions[0],
    prerequisiteDisciplineIds: d.prerequisiteDisciplineIds,
    courseCoverage: d.courseCoverage,
    existingRelatedCourseIds: d.relatedModuleIds,
    batchRationale: batchRationale[batchById[d.id]],
    domainCoverage: Object.fromEntries(d.competencyDomains.map((mapping) => [mapping.code, mapping.relation])),
    directCompetencyCourseEvidence,
    crosswalkReview: "human-review-pending",
    recommendationsAllowed: false
  };
});
const batches = Array.from({ length: 9 }, (_, i) => ({
  order: i + 1,
  disciplineIds: disciplines.filter((d) => d.batchOrder === i + 1).map((d) => d.id),
  rationale: batchRationale[i + 1]
}));
const allTags = new Set(disciplines.flatMap(row => Object.keys(row.directCompetencyCourseEvidence)));
const pilotTags = pilot.status === "approved" && pilot.approvalStatus === "approved"
  ? pilot.stage1DesiredResults.competencyIds : [];
const known = new Set(competencies.map(c => c.id));
for (const tag of [...allTags, ...pilotTags]) if (!known.has(tag)) throw Error("Unresolved tag: " + tag);
const output = {
  id: "oew-curriculum-coverage-matrix",
  version: "0.2.0",
  status: "planning-only-hold-scaling",
  sourceFiles: ["core-disciplines.json", "competency-framework.json", "micro-modules.json", "backward-design-module.json"],
  pilot: { courseId: pilot.id, parentId: "DISC-09", competencyIds: pilotTags },
  untaggedCompetencyIds: competencies.map(c => c.id).filter(id => !allTags.has(id) && !pilotTags.includes(id)),
  dimensions: { disciplineCount: 21, siteCompetencyCount: 45, pairCount: 945 },
  pairResolution: {
    relation: "For each of 21 disciplines × 45 competencies, use discipline.domainCoverage[competency.domainCode], or none if absent.",
    domainOnlyStatus: "candidate-domain-aligned; not validated at the specific competency level",
    directCompetencyEvidence: "discipline.directCompetencyCourseEvidence lists only exact competencyIds on approved micro-modules owned by that discipline; this is separate from domainCoverage.",
    noMappingStatus: "no-direct-domain-crosswalk; do not infer coverage from conceptual similarity"
  },
  competencies,
  batches,
  disciplines,
  productionPolicy: { courseProductionAllowed: false, recommendationsAllowed: false, decisionGate: "Backward Design reference implementation expansion gate; human crosswalk review required" }
};
await writeFile(path.join(root, "curriculum-coverage-matrix.json"), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote compact ${disciplines.length} × ${competencies.length} implicit coverage matrix (${disciplines.length * competencies.length} pairs).`);
