// Public execution metadata only. No model prompts, reasoning, arguments, result
// bodies, credentials, HTTP headers, or provider-controlled error text are exported.
const strings = ["kind", "phase", "id", "parent", "status", "origin", "peerOrigin",
  "destination", "network", "agent", "tool", "toolKind", "routerHost", "model",
  "respModel", "action", "effect", "requestId", "decision", "purpose", "method"];
const numbers = ["seq", "wall", "durationMs", "httpStatus"];
const flags = ["mock", "verifiedReal", "receipt", "interrupted"];
export function safeTraceEvent(event, secrets = []) {
  const safe = {};
  for (const key of strings) {
    if (typeof event[key] !== "string") continue;
    let value = event[key];
    for (const secret of secrets) if (secret) value = value.split(secret).join("[redacted]");
    // Origins never expose URL usernames, passwords, paths, or queries.
    if (["origin", "peerOrigin", "destination", "routerHost"].includes(key) && value.includes("://")) {
      try { value = new URL(value).origin; } catch { value = "[invalid origin]"; }
    }
    safe[key] = value.slice(0, 240);
  }
  for (const key of numbers) if (Number.isFinite(event[key])) safe[key] = event[key];
  for (const key of flags) if (typeof event[key] === "boolean") safe[key] = event[key];
  return safe;
}

const labels = {
  run: "Request", compile: "Load network", agent: "Agent", model_call: "Model call",
  tool: "Tool", tool_call: "Tool", remote_fetch: "Load peer network",
  remote_call: "Peer delegation", mcp_call: "MCP request", rest_call: "Service request",
  consent: "External authorization", action_review: "Website action review",
  action_execution: "Website action", composition_skip: "Skipped delegation",
  composition_limit: "Delegation limit", error: "Error",
};
const states = {
  running: "Running", ok: "Completed", succeeded: "Completed",
  approved: "Approved", declined: "Declined — not run", cancelled: "Cancelled — not run",
  refused: "Refused", unknown: "Outcome unknown — check before retrying",
  response_received: "Response received — business outcome unverified",
  error: "Failed", steered: "Interrupted",
};
export function activityText(ev) {
  if (!labels[ev.kind] || ev.phase === "update") return null;
  const review = ev.kind === "consent" || ev.kind === "action_review";
  const details = [ev.agent || ev.tool || ev.action || ev.purpose || ev.network || ev.method,
    ev.kind === "model_call" ? [ev.respModel || ev.model, ev.routerHost, ev.mock ? "MOCK" : ""].filter(Boolean).join(" via ") : "",
    ev.destination || ev.peerOrigin || ev.origin, ev.effect, ev.requestId && "ID: " + ev.requestId].filter(Boolean);
  const status = review && ev.phase === "start" ? "Waiting for your approval"
    : states[ev.status] || (ev.phase === "note" ? "Recorded" : "Completed");
  return [labels[ev.kind], ...details, status].join(" · ");
}

export function renderActivity(container, event) {
  const label = activityText(event);
  if (!label) return;
  // IDs are allocated by TraceBus, not by a model.
  let row = event.id && container.querySelector(`[data-span="${event.id}"]`);
  if (!row) {
    row = container.ownerDocument.createElement("div");
    if (event.id) row.dataset.span = event.id;
    container.appendChild(row);
  }
  row.textContent = label;
  row.dataset.status = event.status || "";
  container.scrollTop = container.scrollHeight;
}
