import { App } from "../script.js";

// Only public, de-identified reads are shared with other agent websites.
// Drafts and saved growth cycles remain local to the teacher's page.
class BridgeActions {
  static registerActions(actions) {
    actions.register({
      name: "get_competency_framework",
      description: "Read the public Open Educator Web definition of a good teacher and its fifteen-domain (D01–D15), 45-competency language-teacher framework. Call before diagnosing a challenge or naming competency IDs. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getFramework(),
    });
    actions.register({
      name: "get_demo_growth_cycle",
      description: "Read the public example case growth cycle (illustrative aggregate data): grammar multiple-choice success vs free-writing use. Call for an example. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getDemo(),
    });
    actions.register({
      name: "get_curriculum_map",
      description: "Read curriculum map.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getCurriculum(),
    });
    actions.register({
      name: "get_core_disciplines",
      description: "Read the public 21 core disciplines (L2) under 5 knowledge areas (L1), with D01-D15 competency mapping and L3-L6 hierarchy example. Structure adopted. DISC-17–21 outlines pending review. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getCoreDisciplines(),
    });
    actions.register({
      name: "get_knowledge_graph",
      description: "Read the public System 01 knowledge graph: L6 knowledge nodes referenced across disciplines, D01-D15 competency domains, and courses; or one node by id / nodes for a competency code. Pending courses are review-only. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: { id: { type: "string", maxLength: 80 }, competencyCode: { type: "string", maxLength: 4 } }, additionalProperties: false },
      execute: (args) => App.page.getKnowledgeGraph(args || {}),
    });
    actions.register({
      name: "get_learning_system",
      description: "Read the public System 02 Learning System: six learning modes over one knowledge system and the eight-stage Diagnose-to-Share professional learning cycle (consumer to practitioner to contributor). Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getLearningSystem(),
    });
    actions.register({
      name: "get_instructional_system",
      description: "Read the public System 03 Instructional System: backward-design course standard, standardized unit components, four knowledge presentation levels, quality gates, and anti-patterns. Pending courses remain review-only. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getInstructionalSystem(),
    });
    actions.register({
      name: "get_pilot_module",
      description: "Read MOD-C01 pilot module.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getPilotModule(),
    });
    actions.register({
      name: "get_micro_modules",
      description: "Read original OEW micro-learning module metadata, or one full module by id. Pending modules are review-only and must not be recommended; external references are reference-only. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: { id: { type: "string", maxLength: 120 } }, additionalProperties: false },
      execute: (args) => App.page.getMicroModules(args || {}),
    });
  }
}

export const registerActions = BridgeActions.registerActions;