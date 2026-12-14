import { App } from "./script.js";

const cycleProperties = {
  challenge: { type: "string", minLength: 1, maxLength: 2000, description: "The teacher's de-identified classroom challenge, in their own words." },
  context: { type: "string", maxLength: 1000, description: "Optional de-identified teaching context. Never include student, school, or class identifiers." },
  evidenceSummary: { type: "string", maxLength: 3000, description: "De-identified baseline classroom evidence summary." },
  priorityCompetencyIds: {
    type: "array", maxItems: 4,
    items: { type: "string", maxLength: 100 },
    description: "Up to four competency IDs copied exactly from website_get_competency_framework."
  },
  diagnosis: {
    type: "object",
    description: "Optional structured diagnosis {hypotheses:[{statement,supportingEvidence,opposingEvidence,missingInformation,testMethod,competencyIds}]}. It is validated before entering the cycle; unknown competency/resource/citation IDs and numeric confidence are rejected and nothing is written.",
    properties: {
      hypotheses: {
        type: "array", minItems: 1, maxItems: 3,
        items: {
          type: "object",
          properties: {
            id: { type: "string", maxLength: 100 },
            statement: { type: "string", maxLength: 2000 },
            supportingEvidence: { type: "array", items: { type: "string", maxLength: 1000 } },
            opposingEvidence: { type: "array", items: { type: "string", maxLength: 1000 } },
            missingInformation: { type: "array", items: { type: "string", maxLength: 1000 } },
            testMethod: { type: "string", maxLength: 2000 },
            competencyIds: { type: "array", items: { type: "string", maxLength: 100 } },
            resourceIds: { type: "array", items: { type: "string", maxLength: 100 } },
            citationIds: { type: "array", items: { type: "string", maxLength: 100 } },
            confidence: { type: "string", enum: ["low", "medium", "high"] }
          },
          required: ["statement", "supportingEvidence", "opposingEvidence", "missingInformation", "testMethod", "competencyIds"],
          additionalProperties: false
        }
      }
    },
    required: ["hypotheses"],
    additionalProperties: false
  }
};

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_growth_cycle_state",
      description: "Read draft, saved cycle, version.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    });
    actions.register({
      name: "get_competency_framework",
      description: "Read D01-D15 competency framework. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getFramework(),
    });
    actions.register({
      name: "get_curriculum_map",
      description: "Read curriculum map.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getCurriculum(),
    });
    actions.register({
      name: "get_core_disciplines",
      description: "Read 21 core disciplines (L2) under 5 knowledge areas (L1), D01-D15 mapping. DISC-17–21 outlines pending review.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getCoreDisciplines(),
    });
    actions.register({
      name: "get_knowledge_graph",
      description: "Read knowledge graph/node/by competency.",
      effect: "read",
      inputSchema: { type: "object", properties: { id: { type: "string", maxLength: 80 }, competencyCode: { type: "string", maxLength: 4 } }, additionalProperties: false },
      execute: (args) => App.page.getKnowledgeGraph(args || {}),
    });
    actions.register({
      name: "get_learning_system",
      description: "Read System 02: six learning modes, 8-stage cycle.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getLearningSystem(),
    });
    actions.register({
      name: "get_instructional_system",
      description: "Read System 03: backward-design standard, gates, anti-patterns.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getInstructionalSystem(),
    });
    actions.register({
      name: "get_pilot_module",
      description: "Read MOD-C01 pilot module.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getPilotModule(),
    });
    actions.register({
      name: "get_micro_modules",
      description: "Read creator-approved micro-modules; future pending items review-only.",
      effect: "read",
      inputSchema: { type: "object", properties: { id: { type: "string", maxLength: 120 } }, additionalProperties: false },
      execute: (args) => App.page.getMicroModules(args || {}),
    });
    actions.register({
      name: "get_demo_growth_cycle",
      description: "Read the example case growth cycle. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getDemo(),
    });
    actions.register({
      name: "set_growth_cycle_draft",
      description: "Set in-page draft only when the visitor asks; not saved. IDs from website_get_competency_framework.",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, required: ["challenge"], properties: cycleProperties },
      execute: (args) => App.page.setDraft(args),
    });
    actions.register({
      name: "save_growth_cycle",
      description: "Save cycle locally only when explicitly asked; browser confirms.",
      effect: "irreversible",
      inputSchema: { type: "object", additionalProperties: false, required: ["challenge", "evidenceSummary", "priorityCompetencyIds"], properties: cycleProperties },
      execute: (args) => App.page.saveGrowthCycle(args),
    });
  }
}

export const registerActions = SiteActions.registerActions;
