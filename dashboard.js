// Personal professional-growth dashboard (My Growth): built only from
// records on this device — saved growth cycles, course progress, and
// Studio drafts. Dimensions against the teacher's own baseline; never a
// ranking or a single total score.
import { CATALOG } from "./course-finder.js";
import { CHECKLIST, courseCompletion } from "./course-reader.js";
import { App } from "./script.js";
import { LOCAL_KEYS, downloadText, el, readLocal } from "./local-store.js";

export function readLocalRecords(storage) {
  const envelope = readLocal(storage, LOCAL_KEYS.cycles, { cycles: [] });
  const cycles = Array.isArray(envelope) ? envelope : envelope?.cycles || [];
  const inquiries = readLocal(storage, LOCAL_KEYS.inquiries, {})?.cycles;
  const courseProgress = readLocal(storage, LOCAL_KEYS.courseProgress, {});
  const studioDrafts = readLocal(storage, LOCAL_KEYS.studioDrafts, []);
  return {
    cycles: [...(Array.isArray(cycles) ? cycles : []), ...(Array.isArray(inquiries) ? inquiries : [])],
    courseProgress: courseProgress && typeof courseProgress === "object" ? courseProgress : {},
    studioDrafts: Array.isArray(studioDrafts) ? studioDrafts : [],
  };
}

export function buildDashboard({ cycles = [], courseProgress = {}, studioDrafts = [] } = {}) {
  const timeline = [];
  for (const cycle of cycles) {
    timeline.push({
      at: cycle.savedAt || "",
      kind: cycle.draft ? "Inquiry draft" : "Growth cycle",
      title: cycle.challenge ? String(cycle.challenge).slice(0, 120) : "Saved growth cycle",
      detail: cycle.mode === "self-directed" ? (cycle.teacherDecision || "Inquiry in progress") : cycle.confirmedHypothesis ? `Confirmed hypothesis: ${cycle.confirmedHypothesis}` : "Diagnosis in progress",
    });
  }
  for (const [courseId, entry] of Object.entries(courseProgress)) {
    const course = CATALOG.find((c) => c.id === courseId);
    if (!course) continue;
    const { completed, total, finished } = courseCompletion(courseProgress, courseId);
    timeline.push({
      at: entry.updatedAt || "",
      kind: "Course",
      title: course.title,
      detail: finished ? "Course complete" : `${completed} of ${total} steps done`,
    });
  }
  for (const draft of studioDrafts) {
    timeline.push({
      at: draft.updatedAt || "",
      kind: "Studio design",
      title: draft.title?.trim() || "Untitled unit design",
      detail: "Backward-design draft saved on this device",
    });
  }
  timeline.sort((a, b) => String(b.at).localeCompare(String(a.at)));

  const latest = [...cycles].reverse().find((c) => c.teacherProgress?.dimensions?.length);
  const dimensions = (latest?.teacherProgress.dimensions || []).map((d) => ({
    name: d.name,
    shortfall: d.shortfall || "",
    baselineLevel: d.baselineLevel,
    revisedLevel: d.revisedLevel,
    transferLevel: d.transferLevel,
    change: (d.revisedLevel ?? 0) - (d.baselineLevel ?? 0),
  }));

  const nextActions = [];
  const inProgress = Object.keys(courseProgress)
    .map((id) => ({ course: CATALOG.find((c) => c.id === id), ...courseCompletion(courseProgress, id) }))
    .filter((c) => c.course && !c.finished && c.completed > 0);
  for (const item of inProgress.slice(0, 2)) {
    nextActions.push({ label: `Continue “${item.course.title}” (${item.completed} of ${item.total} steps done)`, href: `academy.html#course=${item.course.id}` });
  }
  if (latest?.teacherProgress?.nextLearningFocus) {
    nextActions.push({ label: `Next learning focus: ${latest.teacherProgress.nextLearningFocus}`, href: "academy.html#find" });
  }
  if (!cycles.length) {
    nextActions.push({ label: "Work through the example case, then save your first growth cycle", href: "#example-case" });
  }
  if (!studioDrafts.length) {
    nextActions.push({ label: "Design one unit backwards in the Studio", href: "studio.html" });
  }

  return {
    empty: timeline.length === 0,
    timeline,
    dimensions,
    nextActions,
    counts: { cycles: cycles.length, coursesStarted: Object.keys(courseProgress).length, studioDrafts: studioDrafts.length },
  };
}

export function dashboardMarkdown(records) {
  const dash = buildDashboard(records);
  const lines = ["# My professional growth record", "", "Exported from this device. Dimensions are against my own baseline — not a ranking or a total score.", ""];
  lines.push("## Timeline", "");
  if (!dash.timeline.length) lines.push("No records yet.", "");
  for (const item of dash.timeline) lines.push(`- ${item.at?.slice(0, 10) || ""} · ${item.kind} · ${item.title} — ${item.detail}`);
  if (dash.dimensions.length) {
    lines.push("", "## Shortfalls and progress by dimension", "");
    for (const d of dash.dimensions) {
      lines.push(`- ${d.name}: baseline ${d.baselineLevel} → revised ${d.revisedLevel} (change ${d.change >= 0 ? "+" : ""}${d.change}); independent transfer ${d.transferLevel}.${d.shortfall ? ` Shortfall: ${d.shortfall}` : ""}`);
    }
  }
  if (dash.nextActions.length) {
    lines.push("", "## Next actions", "");
    for (const action of dash.nextActions) lines.push(`- ${action.label}`);
  }
  return `${lines.join("\n").trim()}\n`;
}

export function deleteAllLocalRecords(storage) {
  return App.page.deleteAllLocalData({ confirmed: true, storage });
}

export function mountDashboard(root, {
  storage = globalThis.localStorage,
  confirm = (message) => globalThis.confirm?.(message) ?? false,
  download = downloadText,
} = {}) {
  if (!root) return null;
  function render(message = "") {
    const records = readLocalRecords(storage);
    const dash = buildDashboard(records);
    root.replaceChildren();
    if (dash.empty) {
      root.append(el("p", "measure",
        "Nothing here yet — and nothing is invented to fill the space. Save a growth cycle, start a course, or draft a unit design, and your own record will appear here, on this device only."));
    } else {
      root.append(el("p", "muted",
        `${dash.counts.cycles} saved growth cycle(s) · ${dash.counts.coursesStarted} course(s) started · ${dash.counts.studioDrafts} Studio design(s). Stored only in this browser.`));
      const list = el("ol", "timeline");
      for (const item of dash.timeline) {
        const li = el("li");
        li.append(
          el("p", "timeline-meta", `${item.at?.slice(0, 10) || ""} · ${item.kind}`),
          el("h4", "", item.title),
          el("p", "muted", item.detail),
        );
        list.append(li);
      }
      root.append(el("h4", "", "Your timeline"), list);
      if (dash.dimensions.length) {
        root.append(el("h4", "", "Shortfalls and progress by dimension"));
        root.append(el("p", "muted small", "Each dimension is compared with your own baseline. There is no ranking and no single total score."));
        const dims = el("ul", "rows");
        for (const d of dash.dimensions) {
          const li = el("li");
          const div = el("div");
          div.append(
            el("h3", "", d.name),
            el("p", "", `Baseline ${d.baselineLevel} → revised ${d.revisedLevel} (change ${d.change >= 0 ? "+" : ""}${d.change}); independent transfer ${d.transferLevel}.${d.shortfall ? ` Shortfall: ${d.shortfall}` : " No shortfall identified in this evidence."}`),
          );
          li.append(div);
          dims.append(li);
        }
        root.append(dims);
      }
    }
    if (dash.nextActions.length) {
      root.append(el("h4", "", "Next actions"));
      const actions = el("ul", "rows");
      for (const action of dash.nextActions) {
        const li = el("li");
        const link = el("a", "", action.label);
        link.href = action.href;
        li.append(link);
        actions.append(li);
      }
      root.append(actions);
    }
    const status = el("p", "workspace-status", message);
    status.setAttribute("role", "status");
    const controls = el("div", "workspace-actions");
    const mk = (label, fn) => {
      const b = el("button", "", label); b.type = "button";
      b.addEventListener("click", fn); return b;
    };
    function exportRecords(format) {
      const records = readLocalRecords(storage);
      if (buildDashboard(records).empty) {
        status.textContent = "No saved learning records to export.";
        return;
      }
      if (format === "json") download("my-growth-record.json", JSON.stringify({ exportedAt: new Date().toISOString(), ...records }, null, 2) + "\n", "application/json");
      else download("my-growth-record.md", dashboardMarkdown(records), "text/markdown");
    }
    controls.append(
      mk("Refresh dashboard", () => render("Dashboard refreshed from this device's records.")),
      mk("Export my record (Markdown)", () => exportRecords("markdown")),
      mk("Export my record (JSON)", () => exportRecords("json")),
      mk("Delete everything on this device", () => {
        if (!confirm("Delete all learning records, inquiries, drafts, progress and current chat from this browser? AI provider settings are separate.")) {
          render("Delete cancelled; your records were kept.");
          return;
        }
        const result = deleteAllLocalRecords(storage);
        render(result.ok ? "All local learning records deleted from this browser." : result.reason);
      }),
    );
    root.append(controls, status);
  }
  render();
  return { refresh: render };
}

if (typeof window !== "undefined") {
  const dashboard = mountDashboard(document.querySelector("#portfolio-dashboard"));
  window.addEventListener("oew:records-deleted", () => dashboard?.refresh());
  window.addEventListener("oew:inquiry-saved", () => dashboard?.refresh());
}
