import { LOCAL_KEYS } from "./local-store.js";
import { GUIDED_DEMO } from "./guided-demo.js";
import { CURRICULUM_MAP, PILOT_MODULE } from "./curriculum.js";
import { COMPETENCY_IDS, FRAMEWORK_SUMMARY } from "./framework-data.js";
import {
  createDiagnosisFailureState,
  createLiveDiagnosisState,
  sanitizeDiagnosisArtifacts,
  validateDiagnosisOutput,
} from "./diagnosis-validation.js";
import { createGrowthCyclePersistence, sanitizeGrowthCycle } from "./persistence.js";
import {
  createLearningPath as createApprovedLearningPath,
  recommendResources,
  resourceCoverage,
  validateExperiment,
  validateResourceLibrary,
} from "./resource-library.js";
import { MICRO_MODULE_INDEX } from "./micro-modules-index.js";
import { CORE_DISCIPLINES } from "./core-disciplines.js";
import { KNOWLEDGE_GRAPH, courseIdsForCompetency, nodesForCompetency } from "./knowledge-graph.js";
import { LEARNING_SYSTEM } from "./learning-system.js";
import { INSTRUCTIONAL_SYSTEM } from "./instructional-system.js";
import {
  createMicroLearningPath,
  microModulesOf,
  recommendMicroModules,
  validateMicroModules,
} from "./micro-modules.js";

const DEMO = {
  challenge: GUIDED_DEMO.challenge,
  baselineEvidence: GUIDED_DEMO.baselineEvidence.observations.join(" "),
  hypotheses: GUIDED_DEMO.hypotheses.map((hypothesis) => hypothesis.statement),
  priorityCompetencyIds: [
    "d02-second-language-acquisition.declarative-procedural-knowledge",
    "d10-assessment-and-feedback.assessment-alignment",
    "d06-instructional-design.scaffolding",
    "d08-language-skills-pedagogy.writing-pedagogy",
  ],
  experiment: [
    "guided sentence-combining practice",
    "removable sentence-frame scaffold",
    "focused feedback and immediate revision",
  ],
  afterEvidence:
    "Illustrative second evidence: attempt rate and accurate target-grammar use are compared with the baseline using a parallel free-writing task; change is not treated as causal proof.",
  teacherProgress: GUIDED_DEMO.teacherProgress,
  curriculum: CURRICULUM_MAP,
  pilotModule: PILOT_MODULE,
};

export class App {
  static page = {
    version: 0,
    savedCycle: null,
    draft: null,
    liveDiagnosis: createLiveDiagnosisState(),
    resourceLibrary: null,
    resourceLibraryErrors: [],
    microModules: null,
    microModuleErrors: [],
    persistence: null,

    configureStorage(storage) {
      this.persistence = storage ? createGrowthCyclePersistence({ storage }) : null;
      return this.hydrateSavedCycle();
    },

    ensurePersistence() {
      if (!this.persistence && globalThis.localStorage) {
        try {
          this.persistence = createGrowthCyclePersistence({ storage: globalThis.localStorage });
        } catch {
          this.persistence = null;
        }
      }
      return this.persistence;
    },

    hydrateSavedCycle() {
      const persistence = this.ensurePersistence();
      if (persistence) this.savedCycle = persistence.load();
      return structuredClone(this.savedCycle);
    },

    approvedResourceIds() {
      return (this.resourceLibrary?.resources || [])
        .filter((resource) => resource.approvalStatus === "approved")
        .map((resource) => resource.id);
    },

    resourceLibraryStatus() {
      const resources = this.resourceLibrary?.resources || [];
      return {
        loaded: Boolean(this.resourceLibrary),
        errors: [...this.resourceLibraryErrors],
        total: resources.length,
        approved: resources.filter((r) => r.approvalStatus === "approved").length,
        pendingHumanApproval: resources.filter((r) => r.approvalStatus === "pending-human-approval").length,
        coverage: this.resourceLibrary ? resourceCoverage(this.resourceLibrary, FRAMEWORK_SUMMARY) : null,
      };
    },

    setResourceLibrary(library) {
      this.resourceLibraryErrors = validateResourceLibrary(library, FRAMEWORK_SUMMARY);
      this.resourceLibrary = this.resourceLibraryErrors.length ? null : structuredClone(library);
      return { ok: this.resourceLibraryErrors.length === 0, ...this.resourceLibraryStatus() };
    },

    getResourceLibrary() {
      return structuredClone({
        status: this.resourceLibraryStatus(),
        library: this.resourceLibrary,
      });
    },

    microModuleStatus() {
      const modules = this.microModules ? microModulesOf(this.microModules) : MICRO_MODULE_INDEX;
      return {
        loaded: Boolean(this.microModules),
        errors: [...this.microModuleErrors],
        total: modules.length,
        approved: modules.filter((m) => m.status === "approved").length,
        pendingHumanApproval: modules.filter((m) => m.status === "pending-human-approval").length,
        dataUrl: "micro-modules.json",
      };
    },

    setMicroModules(collection) {
      const resourceIds = this.resourceLibrary
        ? new Set(this.resourceLibrary.resources.map((r) => r.id))
        : null;
      this.microModuleErrors = validateMicroModules(collection, {
        resourceIds,
        framework: FRAMEWORK_SUMMARY,
      });
      this.microModules = this.microModuleErrors.length ? null : structuredClone(collection);
      return { ok: this.microModuleErrors.length === 0, ...this.microModuleStatus() };
    },

    // Public read: metadata index by default; full original module content
    // when an id is given and the canonical file has loaded. Pending modules
    // future pending modules are readable for review but must not be recommended.
    getMicroModules({ id } = {}) {
      const status = this.microModuleStatus();
      if (id) {
        const mod = microModulesOf(this.microModules).find((m) => m.id === id);
        if (!mod) {
          return { ok: false, reason: this.microModules ? `Unknown micro-module ID: ${id}.` : "Full micro-module content is not loaded yet; read micro-modules.json.", status };
        }
        return structuredClone({ ok: true, status, module: mod });
      }
      const modules = this.microModules
        ? microModulesOf(this.microModules).map((m) => ({
            id: m.id, resourceId: m.resourceId, title: m.title, domainId: m.domainId,
            competencyIds: m.competencyIds, estimatedMinutes: m.estimatedMinutes,
            status: m.status, version: m.version,
          }))
        : MICRO_MODULE_INDEX;
      return structuredClone({ ok: true, status, modules });
    },

    recommendMicroModules(moduleIds) {
      if (!this.microModules) return { ok: false, reason: "Micro-modules are not loaded or failed validation." };
      try {
        return { ok: true, modules: structuredClone(recommendMicroModules(this.microModules, moduleIds)) };
      } catch (error) {
        return { ok: false, reason: error.message };
      }
    },

    createMicroLearningPath(args) {
      if (!this.microModules) return { ok: false, reason: "Micro-modules are not loaded or failed validation." };
      try {
        return { ok: true, learningPath: createMicroLearningPath(this.microModules, args, validateExperiment) };
      } catch (error) {
        return { ok: false, reason: error.message };
      }
    },

    recommendResources(resourceIds) {
      if (!this.resourceLibrary) return { ok: false, reason: "Resource library is not loaded or failed validation." };
      try {
        return { ok: true, resources: structuredClone(recommendResources(this.resourceLibrary, resourceIds)) };
      } catch (error) {
        return { ok: false, reason: error.message };
      }
    },

    createLearningPath(args) {
      if (!this.resourceLibrary) return { ok: false, reason: "Resource library is not loaded or failed validation." };
      try {
        return { ok: true, learningPath: createApprovedLearningPath(this.resourceLibrary, args) };
      } catch (error) {
        return { ok: false, reason: error.message };
      }
    },

    validateDiagnosis(diagnosis) {
      return validateDiagnosisOutput(diagnosis, {
        competencyIds: COMPETENCY_IDS,
        resourceIds: this.approvedResourceIds(),
        citationIds: [],
      });
    },

    submitLiveDiagnosis({ draft = {}, output } = {}) {
      const cleanDraft = sanitizeDiagnosisArtifacts({ record: draft }).record || {};
      const result = this.validateDiagnosis(output);
      if (!result.ok) {
        this.liveDiagnosis = {
          ...createDiagnosisFailureState("invalid-model-output", cleanDraft),
          validationErrors: result.errors,
        };
        return { ok: false, errors: result.errors, liveDiagnosis: structuredClone(this.liveDiagnosis) };
      }
      this.liveDiagnosis = {
        mode: "live-byok",
        status: "diagnosis-ready",
        draft: cleanDraft,
        diagnosis: result.value,
        error: null,
      };
      return { ok: true, liveDiagnosis: structuredClone(this.liveDiagnosis) };
    },

    getState() {
      return structuredClone({
        version: this.version,
        draft: this.draft,
        savedCycle: this.savedCycle,
        liveDiagnosis: this.liveDiagnosis,
        resourceLibrary: this.resourceLibraryStatus(),
        microModules: this.microModuleStatus(),
      });
    },

    getFramework() {
      return structuredClone(FRAMEWORK_SUMMARY);
    },

    getCurriculum() {
      return structuredClone(CURRICULUM_MAP);
    },

    getCoreDisciplines() {
      return structuredClone(CORE_DISCIPLINES);
    },

    getKnowledgeGraph({ id, competencyCode } = {}) {
      if (id) {
        const node = KNOWLEDGE_GRAPH.nodes.find((n) => n.id === id);
        return node ? structuredClone({ ok: true, node }) : { ok: false, reason: `Unknown knowledge node ID: ${id}.` };
      }
      if (competencyCode) {
        return structuredClone({ ok: true, competencyCode, nodes: nodesForCompetency(competencyCode), courseIds: courseIdsForCompetency(competencyCode), approvalGate: KNOWLEDGE_GRAPH.learningPathwayHook.approvalGate });
      }
      return structuredClone(KNOWLEDGE_GRAPH);
    },

    getLearningSystem() {
      return structuredClone(LEARNING_SYSTEM);
    },

    getInstructionalSystem() {
      return structuredClone(INSTRUCTIONAL_SYSTEM);
    },

    getPilotModule() {
      return structuredClone(PILOT_MODULE);
    },

    getDemo() {
      return structuredClone({ ...DEMO, guidedDemo: GUIDED_DEMO });
    },

    checkDraft(args) {
      if (!args?.challenge?.trim()) return { ok: false, reason: "A challenge is required.", field: "challenge" };
      const ids = args.priorityCompetencyIds || [];
      if (!Array.isArray(ids) || ids.length > 4) return { ok: false, reason: "Choose at most four priority competencies.", field: "priorityCompetencyIds" };
      const unknown = ids.filter((id) => !COMPETENCY_IDS.includes(id));
      if (unknown.length) return { ok: false, reason: `Unknown competency IDs: ${unknown.join(", ")}`, field: "priorityCompetencyIds" };
      if (args.diagnosis !== undefined) {
        const validation = this.validateDiagnosis(args.diagnosis);
        if (!validation.ok) {
          return {
            ok: false,
            reason: `Diagnosis failed structured validation: ${validation.errors.map((e) => e.message).join(" ")}`,
            field: "diagnosis",
            errors: validation.errors,
          };
        }
      }
      return { ok: true };
    },

    setDraft(args) {
      const check = this.checkDraft(args);
      if (!check.ok) return check;
      this.version += 1;
      this.draft = sanitizeGrowthCycle({
        challenge: args.challenge.trim(),
        context: args.context?.trim() || "",
        evidenceSummary: args.evidenceSummary?.trim() || "",
        priorityCompetencyIds: [...(args.priorityCompetencyIds || [])],
        ...(args.diagnosis !== undefined ? { diagnosis: this.validateDiagnosis(args.diagnosis).value } : {}),
        version: this.version,
      });
      return { ok: true, draft: structuredClone(this.draft) };
    },

    checkSave(args) {
      if (!args?.challenge?.trim()) return { ok: false, reason: "A challenge is required.", field: "challenge" };
      if (!args?.evidenceSummary?.trim()) return { ok: false, reason: "Baseline evidence is required before saving a diagnosis cycle.", field: "evidenceSummary" };
      if (!Array.isArray(args.priorityCompetencyIds) || args.priorityCompetencyIds.length === 0 || args.priorityCompetencyIds.length > 4) {
        return { ok: false, reason: "Choose between one and four priority competencies.", field: "priorityCompetencyIds" };
      }
      const unknown = args.priorityCompetencyIds.filter((id) => !COMPETENCY_IDS.includes(id));
      if (unknown.length) return { ok: false, reason: `Unknown competency IDs: ${unknown.join(", ")}`, field: "priorityCompetencyIds" };
      if (args.diagnosis !== undefined) {
        const validation = this.validateDiagnosis(args.diagnosis);
        if (!validation.ok) {
          return {
            ok: false,
            reason: `Diagnosis failed structured validation: ${validation.errors.map((e) => e.message).join(" ")}`,
            field: "diagnosis",
            errors: validation.errors,
          };
        }
      }
      return { ok: true };
    },

    // The runtime confirmation dialog (or workspace UI confirm) is the explicit
    // confirmation; persistence.save additionally requires confirmed:true.
    saveGrowthCycle(args, { confirmed = true } = {}) {
      const check = this.checkSave(args);
      if (!check.ok) return check;
      if (confirmed !== true) return { ok: false, reason: "Explicit confirmation is required before saving." };
      this.version += 1;
      const cycle = sanitizeGrowthCycle({
        ...(args.id ? { id: args.id } : {}),
        ...(args.mode ? { mode: args.mode } : {}),
        challenge: args.challenge.trim(),
        context: args.context?.trim() || "",
        evidenceSummary: args.evidenceSummary.trim(),
        priorityCompetencyIds: [...args.priorityCompetencyIds],
        ...(args.diagnosis !== undefined ? { diagnosis: this.validateDiagnosis(args.diagnosis).value } : {}),
        ...(args.confirmedHypothesis ? { confirmedHypothesis: args.confirmedHypothesis } : {}),
        ...(args.baselineEvidence ? { baselineEvidence: args.baselineEvidence } : {}),
        ...(args.guidedDemoState ? { guidedDemoState: args.guidedDemoState } : {}),
        ...(args.teacherProgress ? { teacherProgress: args.teacherProgress } : {}),
        frameworkVersion: args.frameworkVersion || FRAMEWORK_SUMMARY.version,
        version: this.version,
      });
      const persistence = this.ensurePersistence();
      if (persistence) {
        const result = persistence.save(cycle, { confirmed: true });
        if (!result.ok) return result;
        this.savedCycle = result.savedCycle;
      } else {
        this.savedCycle = { ...cycle, id: cycle.id || `cycle-${Date.now()}`, savedAt: new Date().toISOString() };
      }
      return { ok: true, savedCycle: structuredClone(this.savedCycle) };
    },

    exportSavedCycle(format) {
      const persistence = this.ensurePersistence();
      const cycle = persistence?.load();
      if (!cycle) return { ok: false, reason: "No saved growth cycle to export." };
      if (!persistence) return { ok: false, reason: "Local storage is unavailable in this browser." };
      return format === "json"
        ? { ok: true, filename: "open-educator-web-growth-cycle.json", mimeType: "application/json", content: persistence.exportJson(cycle) }
        : { ok: true, filename: "open-educator-web-growth-cycle.md", mimeType: "text/markdown", content: persistence.exportMarkdown(cycle) };
    },

    deleteAllLocalData({ confirmed = false, storage } = {}) {
      if (confirmed !== true) return { ok: false, reason: "Explicit confirmation is required before deleting local data." };
      // A running assistant could recreate a record after deletion.
      if (globalThis.document?.getElementById?.("ns-newchat")?.disabled)
        return { ok: false, reason: "Finish the current assistant request before deleting learning records." };
      let result;
      try {
        const store = storage ? createGrowthCyclePersistence({ storage }) : this.ensurePersistence();
        result = store?.deleteAll(Object.values(LOCAL_KEYS));
      } catch { /* Storage access itself can be denied. */ }
      this.resetLearningState();
      return result || { ok: false, reason: "Cannot verify deletion. Browser storage is unavailable." };
    },

    resetLearningState() {
      try { globalThis.sessionStorage?.removeItem("oew-learning-input-v1"); } catch {}
      this.savedCycle = null;
      this.draft = null;
      this.liveDiagnosis = createLiveDiagnosisState();
      this.version += 1;
      globalThis.window?.dispatchEvent?.(new Event("oew:records-deleted"));
    },
  };
}

export { COMPETENCY_IDS };

// Invalidate cached views in other tabs when a learning record is removed.
if (typeof window !== "undefined") {
  window.addEventListener("storage", event => {
    if (event.storageArea === window.localStorage && event.newValue === null &&
        (event.key === null || Object.values(LOCAL_KEYS).includes(event.key)))
      App.page.resetLearningState();
  });
}
