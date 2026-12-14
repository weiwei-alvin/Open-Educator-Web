// Studio: a minimal backward-design (UbD) planner the teacher edits
// directly. Stage 1 desired results, Stage 2 evidence and rubric,
// Stage 3 learning plan, plus an alignment check. Drafts save in this
// browser only; AI help is optional and never required.
import { LOCAL_KEYS, downloadText, el, readLocal, writeLocal } from "./local-store.js";

export const STUDIO_FIELDS = [
  { key: "title", stage: 0, label: "Unit or lesson title", rows: 1 },
  { key: "transferGoal", stage: 1, label: "Transfer goal — what learners will do independently", rows: 2 },
  { key: "understanding", stage: 1, label: "Enduring understanding", rows: 2 },
  { key: "essentialQuestions", stage: 1, label: "Essential questions (one per line)", rows: 3 },
  { key: "knowledgeSkills", stage: 1, label: "Knowledge and skills learners need", rows: 3 },
  { key: "performanceEvidence", stage: 2, label: "Performance evidence — what will show the goal is met", rows: 3 },
  { key: "otherEvidence", stage: 2, label: "Other evidence (checks during learning)", rows: 2 },
  { key: "rubric", stage: 2, label: "Rubric — how you will judge quality, dimension by dimension", rows: 3 },
  { key: "learningPlan", stage: 3, label: "Learning plan — sequence of activities and scaffolds", rows: 4 },
  { key: "scaffoldRelease", stage: 3, label: "How support fades toward independence", rows: 2 },
  { key: "reflection", stage: 3, label: "Reflection — what you will compare and decide (keep / adjust / stop)", rows: 2 },
];

export function emptyDraft(now = new Date()) {
  const draft = { id: `studio-${now.toISOString()}`, updatedAt: now.toISOString() };
  for (const field of STUDIO_FIELDS) draft[field.key] = "";
  return draft;
}

const filled = (value) => typeof value === "string" && value.trim().length > 0;

// Alignment check: presence and cross-stage coherence, stated plainly.
// It never scores the teacher; it points at missing links.
export function checkAlignment(draft) {
  const issues = [];
  const notes = [];
  if (!filled(draft.transferGoal)) issues.push("Stage 1: name the transfer goal — what learners will do independently.");
  if (!filled(draft.understanding)) issues.push("Stage 1: state the enduring understanding behind the goal.");
  if (!filled(draft.essentialQuestions)) notes.push("Stage 1: essential questions help learners see why this matters.");
  if (!filled(draft.performanceEvidence)) {
    issues.push("Stage 2: define performance evidence before choosing activities.");
  } else if (filled(draft.transferGoal)) {
    notes.push("Stage 2 evidence is defined; check it shows independent use, not only recognition.");
  }
  if (!filled(draft.rubric)) issues.push("Stage 2: add rubric dimensions so quality is judgeable before teaching.");
  if (!filled(draft.learningPlan)) issues.push("Stage 3: sketch the learning sequence that produces the Stage 2 evidence.");
  if (filled(draft.learningPlan) && !filled(draft.scaffoldRelease)) {
    notes.push("Stage 3: say how scaffolds fade, or support may become a ceiling.");
  }
  if (!filled(draft.reflection)) notes.push("Close the loop: note what evidence you will compare and what keep / adjust / stop would mean.");
  const stages = [1, 2, 3].map((stage) => ({
    stage,
    complete: STUDIO_FIELDS.filter((f) => f.stage === stage && f.key !== "essentialQuestions" && f.key !== "otherEvidence" && f.key !== "reflection")
      .every((f) => filled(draft[f.key])),
  }));
  return { issues, notes, stages, aligned: issues.length === 0 };
}

export function draftToMarkdown(draft) {
  const lines = [`# ${draft.title?.trim() || "Untitled unit design"}`, ""];
  const stageNames = { 1: "Stage 1 — Desired results", 2: "Stage 2 — Evidence", 3: "Stage 3 — Learning plan" };
  for (const stage of [1, 2, 3]) {
    lines.push(`## ${stageNames[stage]}`, "");
    for (const field of STUDIO_FIELDS.filter((f) => f.stage === stage)) {
      lines.push(`### ${field.label}`, "", filled(draft[field.key]) ? draft[field.key].trim() : "_(not yet written)_", "");
    }
  }
  const check = checkAlignment(draft);
  lines.push("## Alignment check", "");
  if (check.aligned) lines.push("No missing links found. Judge quality against your rubric and classroom evidence.", "");
  for (const issue of check.issues) lines.push(`- Missing: ${issue}`);
  for (const note of check.notes) lines.push(`- Note: ${note}`);
  return `${lines.join("\n").trim()}\n`;
}

export function draftToJson(draft) {
  return `${JSON.stringify({ schemaVersion: "1.0.0", exportedAt: new Date().toISOString(), draft }, null, 2)}\n`;
}

export function loadDrafts(storage) {
  const drafts = readLocal(storage, LOCAL_KEYS.studioDrafts, []);
  return Array.isArray(drafts) ? drafts : [];
}

export function saveDraft(storage, draft) {
  const saved = { ...draft, updatedAt: new Date().toISOString() };
  const drafts = loadDrafts(storage).filter((d) => d.id !== saved.id);
  drafts.push(saved);
  writeLocal(storage, LOCAL_KEYS.studioDrafts, drafts);
  return saved;
}

export function mountStudio(root, { storage = globalThis.localStorage, download = downloadText } = {}) {
  if (!root) return null;
  let draft = loadDrafts(storage).at(-1) || emptyDraft();
  const inputs = new Map();

  function render(message = "") {
    root.replaceChildren();
    const form = el("div", "studio-form");
    const stageNames = { 0: "Your design", 1: "Stage 1 — Desired results", 2: "Stage 2 — Evidence", 3: "Stage 3 — Learning plan" };
    for (const stage of [0, 1, 2, 3]) {
      const group = el("fieldset", "studio-stage");
      group.append(el("legend", "", stageNames[stage]));
      for (const field of STUDIO_FIELDS.filter((f) => f.stage === stage)) {
        const label = el("label", "", field.label);
        const input = field.rows === 1 ? el("input") : el("textarea");
        if (field.rows === 1) input.type = "text";
        else input.rows = field.rows;
        input.value = draft[field.key] || "";
        input.addEventListener("input", () => { draft[field.key] = input.value; renderCheck(); });
        inputs.set(field.key, input);
        label.append(input);
        group.append(label);
      }
      form.append(group);
    }
    const checkBox = el("div", "studio-check");
    checkBox.setAttribute("aria-live", "polite");
    function renderCheck() {
      const check = checkAlignment(draft);
      checkBox.replaceChildren(el("h4", "", "Alignment check"));
      const stageLine = check.stages.map((s) => `Stage ${s.stage}: ${s.complete ? "complete" : "in progress"}`).join(" · ");
      checkBox.append(el("p", "muted", stageLine));
      if (check.aligned) checkBox.append(el("p", "", "No missing links. Judge quality against your rubric and classroom evidence."));
      const list = el("ul");
      for (const issue of check.issues) list.append(el("li", "", `Missing: ${issue}`));
      for (const note of check.notes) list.append(el("li", "", `Note: ${note}`));
      if (list.children.length) checkBox.append(list);
    }
    renderCheck();

    const status = el("p", "workspace-status", message);
    status.setAttribute("role", "status");
    const actions = el("div", "workspace-actions");
    const mk = (label, fn) => {
      const b = el("button", "", label); b.type = "button";
      b.addEventListener("click", fn); return b;
    };
    actions.append(
      mk("Save draft in this browser", () => {
        draft = saveDraft(storage, draft);
        render("Draft saved in this browser. It appears in your Portfolio dashboard.");
      }),
      mk("New design", () => { draft = emptyDraft(); render("New blank design. Unsaved edits to the previous draft are gone."); }),
      mk("Export Markdown", () => download("unit-design.md", draftToMarkdown(draft), "text/markdown")),
      mk("Export JSON", () => download("unit-design.json", draftToJson(draft), "application/json")),
    );

    const saved = loadDrafts(storage);
    const savedBox = el("div", "studio-saved");
    savedBox.append(el("h4", "", "Saved designs on this device"));
    if (!saved.length) {
      savedBox.append(el("p", "muted", "None yet. Save a draft and it will be listed here and in your Portfolio."));
    } else {
      const list = el("ul", "rows");
      for (const item of [...saved].reverse()) {
        const li = el("li");
        li.append(el("div", "", ""));
        li.children[0].append(
          el("h3", "", item.title?.trim() || "Untitled unit design"),
          el("p", "", `Saved ${item.updatedAt?.slice(0, 10) || "earlier"}`),
        );
        const open = mk("Open", () => { draft = { ...emptyDraft(), ...item }; render("Design reopened for editing."); });
        li.append(open);
        list.append(li);
      }
      savedBox.append(list);
    }
    root.append(
      el("p", "measure", "Design one unit backwards: results first, evidence second, activities last. You write every word; ask the assistant for a second opinion only if you want one."),
      form, checkBox, actions, status, savedBox,
    );
  }
  render();
  globalThis.window?.addEventListener("oew:records-deleted", () => {
    draft = emptyDraft();
    inputs.clear();
    render();
  });
  return { getDraft: () => structuredClone(draft) };
}

if (typeof window !== "undefined") {
  mountStudio(document.querySelector("#studio-app"));
}
