// OEW overlay on the pinned network-wide agentTools implementation.
// Apply before offering actions, validating presentations and executing calls.
const framework = "get_competency_framework";
const roles = new Map([
  ["open_educator_web", new Map([
    ["growth_companion", [framework, "get_growth_cycle_state", "get_demo_growth_cycle",
      "get_curriculum_map", "get_core_disciplines", "get_knowledge_graph", "get_learning_system",
      "get_instructional_system", "get_pilot_module", "get_micro_modules",
      "set_growth_cycle_draft", "save_growth_cycle"]],
    ["challenge_diagnoser", [framework]],
    ["learning_path_designer", [framework, "get_curriculum_map", "get_pilot_module"]],
    ["reflection_partner", [framework]],
  ])],
  ["open_educator_peer", new Map([
    ["peer_companion", ["get_peer_contract", "get_public_catalog", "search_public_catalog"]],
    ["viewpoint_specialist", ["get_peer_contract"]],
  ])],
]);

export function permitted(network, agent, action) {
  const scope = roles.get(network);
  if (!scope?.get(agent)?.includes(action.name)) return false;
  if (agent !== "growth_companion" && action.effect !== "read") return false;
  if (action.availability === "bridge" &&
      (action.effect !== "read" || action.name === "get_growth_cycle_state" ||
       action.name === "set_growth_cycle_draft" || action.name === "save_growth_cycle")) return false;
  return true;
}
