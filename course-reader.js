// Course player: one module presents every course as units — contents on
// the left, the current unit on the right, previous/next unit, practice
// with instant self-check feedback, a reflection box, and progress saved
// on this device. Backward Design is the full demonstration; the fourteen
// short courses run through the same player with their own real content.
// Nothing here invents course content: every block comes from the course
// data, and completion feeds the My Growth record via the checklist keys.
import { CATALOG } from "./course-finder.js";
import { approvedCourse } from "./approved-course-catalog.js";
import { tierBadgeText, tierForCourse } from "./course-tiers.js";
import { LOCAL_KEYS, el, readLocal, textList, writeLocal } from "./local-store.js";

export const COURSE_ORDER = CATALOG.map((c) => c.id);

export function neighbours(courseId) {
  const index = COURSE_ORDER.indexOf(courseId);
  if (index < 0) return { previous: null, next: null };
  const byId = (id) => CATALOG.find((c) => c.id === id) || null;
  return {
    previous: index > 0 ? byId(COURSE_ORDER[index - 1]) : null,
    next: index < COURSE_ORDER.length - 1 ? byId(COURSE_ORDER[index + 1]) : null,
  };
}

// One display label per reference. Content stores either a `citation`
// string or title/publisher fields; never render "undefined" to readers.
export function formatReference(ref) {
  if (typeof ref === "string") return ref.trim();
  if (!ref || typeof ref !== "object") return "";
  const citation = typeof ref.citation === "string" ? ref.citation.trim() : "";
  if (citation) return citation;
  return [ref.title, ref.publisher].filter(Boolean).join(" — ").trim();
}

function workedExampleOf(raw) {
  const ex = raw.workedExample;
  if (!ex) return null;
  // The Backward Design scenario is stored as a stringified object; its
  // teaching case already carries the same material in clean fields, so
  // only surface a scenario that reads as prose.
  const scenario = typeof ex.scenario === "string" && !ex.scenario.trimStart().startsWith("{")
    ? ex.scenario : "";
  return {
    title: ex.title || "Worked example",
    scenario,
    steps: ex.steps || [],
    annotation: ex.annotation || "",
  };
}

function retrievalOf(raw) {
  const r = raw.retrievalPractice;
  if (!r?.prompts?.length) return null;
  return { timing: r.timing || "", prompts: r.prompts };
}

// Normalise the two real content shapes into reader sections.
export function normaliseCourse(raw) {
  if (!raw) return null;
  if (raw.id === "MOD-C01" || raw.authenticTeachingTask) {
    const entry = raw.diagnosticEntry;
    const prior = raw.priorKnowledgeCheck;
    const feedback = raw.feedbackLoop;
    const transfer = raw.transferTask;
    const transferItems = [...new Set([
      ...(raw.stage1DesiredResults?.transferGoals || []),
      transfer?.description, transfer?.distinctFromAuthenticTask, transfer?.evidence,
    ].filter(Boolean))];
    return {
      id: "backward-design-for-language-teachers",
      title: raw.title,
      estimatedMinutes: raw.estimatedMinutes,
      essentialQuestions: raw.essentialQuestions || [],
      outcomes: raw.learningOutcomes || [],
      enduringUnderstandings: raw.enduringUnderstandings || [],
      workedExample: workedExampleOf(raw),
      retrieval: retrievalOf(raw),
      sections: [
        {
          heading: "Start here: check your prior knowledge",
          body: entry?.prompt,
          items: [
            ...(raw.prerequisiteKnowledge || []), ...(entry?.prompts || []),
            entry?.evidenceToBring, ...(prior?.questions || []), prior?.routing, entry?.routing,
          ].filter(Boolean),
        },
        { heading: "Theory: backward design", body: raw.theory || "" },
        ...(raw.keyConcepts?.length
          ? [{ heading: "Key concepts", items: raw.keyConcepts }]
          : []),
        {
          heading: "Teaching case",
          body: [raw.teachingCase?.context, raw.teachingCase?.baseline, raw.teachingCase?.diagnosisShortfall, raw.teachingCase?.designMove].filter(Boolean).join(" "),
        },
        { heading: "Guided practice", items: raw.guidedPractice || [] },
        { heading: "Independent practice", items: raw.independentPractice || [] },
        ...(raw.assessmentRubric?.dimensions?.length
          ? [{ heading: "Formative rubric", body: raw.assessmentRubric.notice, rubric: raw.assessmentRubric.dimensions }]
          : []),
        ...(raw.improvementPlan
          ? [{
              heading: "Use feedback and revise",
              body: raw.improvementPlan,
              items: [feedback?.source, feedback?.revisionOpportunity, feedback?.notice].filter(Boolean),
            }]
          : []),
        ...(transferItems.length
          ? [{ heading: "Transfer: try an unfamiliar skill or context", items: transferItems }]
          : []),
      ],
      practiceTask: raw.authenticTeachingTask?.instructions || "",
      successEvidence: raw.authenticTeachingTask?.successEvidence || [],
      reflectionQuestions: raw.reflectionQuestions || [],
      knowledgeNodeIds: raw.knowledgeNodeIds || [],
      references: raw.references || raw.furtherReading || [],
      courseStatus: raw.status || "status not supplied",
      courseVersion: raw.version || "version not supplied",
      licensing: raw.licensing || "Licensing information not supplied",
    };
  }
  const entry = raw.diagnosticEntry;
  const prior = raw.priorKnowledgeCheck;
  return {
    id: raw.id,
    title: raw.title,
    estimatedMinutes: raw.estimatedMinutes,
    essentialQuestions: raw.essentialQuestion ? [raw.essentialQuestion] : [],
    outcomes: raw.learningOutcomes || [],
    enduringUnderstandings: raw.enduringUnderstandings || [],
    workedExample: workedExampleOf(raw),
    retrieval: retrievalOf(raw),
    sections: [
      {
        heading: "Start here: check your prior knowledge",
        body: entry?.prompt || "",
        items: [
          entry?.evidenceToBring, ...(prior?.questions || []), prior?.routing, entry?.routing,
        ].filter(Boolean),
      },
      ...(raw.coreConcepts || []).map((c) => ({ heading: c.heading, body: c.explanation })),
      { heading: "Teaching case", body: raw.teachingCase || "" },
      { heading: "Guided practice", body: raw.guidedPractice || "" },
      { heading: "Independent practice", body: raw.independentPractice || "" },
    ],
    practiceTask: raw.authenticTask?.description || "",
    successEvidence: raw.authenticTask?.successEvidence ? [raw.authenticTask.successEvidence] : [],
    reflectionQuestions: raw.reflectionQuestions || [],
    knowledgeNodeIds: raw.knowledgeNodeIds || [],
    references: raw.references || [],
  };
}

export const CHECKLIST = [
  { key: "outcomes", label: "I read the outcomes and essential question" },
  { key: "concepts", label: "I worked through the core sections" },
  { key: "case", label: "I compared the teaching case with my classroom" },
  { key: "practice", label: "I did the practice task in a real lesson" },
  { key: "reflection", label: "I answered the reflection questions" },
];

// Which checklist phase a section belongs to, so unit progress and the
// My Growth record stay in step.
function phaseOf(heading) {
  const h = heading.toLowerCase();
  if (h.startsWith("start here")) return "outcomes";
  if (h.includes("teaching case") || h.includes("worked example")) return "case";
  if (h.includes("practice") || h.includes("rubric") || h.includes("feedback") ||
      h.includes("transfer") || h.includes("check yourself")) return "practice";
  if (h.includes("reflection")) return "reflection";
  return "concepts";
}

// Split a normalised course into playable units. Every unit's blocks come
// from the course data; empty sections are dropped, never padded.
export function buildUnits(course) {
  if (!course) return [];
  const units = [];
  const push = (title, phase, blocks) => {
    const kept = blocks.filter(Boolean);
    if (kept.length) units.push({ id: `unit-${units.length + 1}`, title, phase, blocks: kept });
  };

  push("Outcomes and essential question", "outcomes", [
    course.essentialQuestions.length
      ? { kind: "questions", heading: "Essential question", items: course.essentialQuestions } : null,
    course.outcomes.length
      ? { kind: "list", heading: "What you will be able to do", items: course.outcomes } : null,
    course.enduringUnderstandings?.length
      ? { kind: "list", heading: "Enduring understandings", items: course.enduringUnderstandings } : null,
  ]);

  for (const section of course.sections) {
    if (!section.body && !section.items?.length && !section.rubric?.length) continue;
    push(section.heading, phaseOf(section.heading), [
      section.body ? { kind: "text", body: section.body } : null,
      section.items?.length ? { kind: "list", items: section.items } : null,
      section.rubric?.length ? { kind: "rubric", dimensions: section.rubric } : null,
    ]);
    // The worked example follows the teaching case it illustrates.
    if (section.heading === "Teaching case" && course.workedExample) {
      const ex = course.workedExample;
      push("Worked example", "case", [
        ex.scenario ? { kind: "text", body: ex.scenario } : null,
        ex.steps.length ? { kind: "steps", heading: "How the example works, step by step", items: ex.steps } : null,
        ex.annotation ? { kind: "note", body: ex.annotation } : null,
      ]);
    }
  }

  if (course.retrieval) {
    push("Check yourself: recall before you look", "practice", [
      course.retrieval.timing ? { kind: "note", body: course.retrieval.timing } : null,
      { kind: "retrieval", prompts: course.retrieval.prompts },
    ]);
  }

  push("Practice task for your next lesson", "practice", [
    course.practiceTask ? { kind: "text", body: course.practiceTask } : null,
    course.successEvidence.length
      ? { kind: "list", heading: "Success evidence", items: course.successEvidence } : null,
  ]);

  push("Reflection", "reflection", [
    course.reflectionQuestions.length
      ? { kind: "list", heading: "Reflection questions", items: course.reflectionQuestions } : null,
    { kind: "reflection" },
  ]);

  return units;
}

export function loadProgress(storage) {
  const progress = readLocal(storage, LOCAL_KEYS.courseProgress, {});
  return progress && typeof progress === "object" && !Array.isArray(progress) ? progress : {};
}

function saveEntry(storage, courseId, entry) {
  const progress = loadProgress(storage);
  progress[courseId] = { ...entry, updatedAt: new Date().toISOString() };
  writeLocal(storage, LOCAL_KEYS.courseProgress, progress);
  return progress[courseId];
}

export function setChecklistItem(storage, courseId, key, done) {
  const progress = loadProgress(storage);
  const entry = progress[courseId] || { done: [] };
  const set = new Set(entry.done || []);
  if (done) set.add(key);
  else set.delete(key);
  return saveEntry(storage, courseId, { ...entry, done: [...set] });
}

// Mark one unit done/undone and keep the checklist phases (the My Growth
// record) in step: a phase counts once every unit in it is done.
export function setUnitDone(storage, course, unitId, done) {
  const units = buildUnits(course);
  const progress = loadProgress(storage);
  const entry = progress[course.id] || { done: [] };
  const doneUnits = new Set(entry.units || []);
  if (done) doneUnits.add(unitId);
  else doneUnits.delete(unitId);
  const phases = new Set(entry.done || []);
  for (const { key } of CHECKLIST) {
    const inPhase = units.filter((u) => u.phase === key);
    if (inPhase.length && inPhase.every((u) => doneUnits.has(u.id))) phases.add(key);
    else if (inPhase.length) phases.delete(key);
  }
  return saveEntry(storage, course.id, {
    ...entry, units: [...doneUnits], done: [...phases], lastUnit: unitId,
  });
}

export function unitProgress(progress, course) {
  const units = buildUnits(course);
  const doneUnits = new Set(progress?.[course.id]?.units || []);
  const completed = units.filter((u) => doneUnits.has(u.id)).length;
  return { completed, total: units.length, finished: units.length > 0 && completed === units.length };
}

export function courseCompletion(progress, courseId) {
  const done = new Set(progress?.[courseId]?.done || []);
  const completed = CHECKLIST.filter((item) => done.has(item.key)).length;
  return { completed, total: CHECKLIST.length, finished: completed === CHECKLIST.length };
}

async function fetchJson(name) {
  const response = await fetch(new URL(name, import.meta.url));
  if (!response.ok) throw new Error(`${name} returned ${response.status}`);
  return response.json();
}

export async function loadCourses({ load = fetchJson } = {}) {
  const [micro, backward, graph] = await Promise.all([
    load("micro-modules.json"),
    load("backward-design-module.json"),
    load("knowledge-graph.json").catch(() => ({ nodes: [] })),
  ]);
  const courses = new Map();
  const bd = normaliseCourse(backward);
  if (bd && backward.id === "MOD-C01" && backward.status === "approved" &&
      backward.approvalStatus === "approved" && backward.approvedBy === "creator" &&
      approvedCourse(backward.id)?.id === bd.id)
    courses.set(bd.id, bd);
  for (const mod of micro.modules || []) {
    if (micro.approvalStatus !== "approved" || micro.status !== "approved" ||
        mod.status !== "approved" || mod.approvedBy !== "creator" ||
        !approvedCourse(mod.id) || !COURSE_ORDER.includes(approvedCourse(mod.id).id)) continue;
    const course = normaliseCourse(mod);
    if (course && course.id === approvedCourse(mod.id).id) courses.set(course.id, course);
  }
  const nodeTitles = new Map((graph.nodes || []).map((n) => [n.id, `${n.titleEn} ${n.titleZh}`.trim()]));
  return { courses, nodeTitles };
}

export function mountCourseReader(root, { storage = globalThis.localStorage, load = fetchJson } = {}) {
  if (!root) return null;
  let data = null;
  let currentId = null;

  async function ensureData() {
    if (!data) data = await loadCourses({ load });
    return data;
  }

  async function open(courseId) {
    root.replaceChildren(el("p", "muted", "Opening the course…"));
    try {
      const { courses, nodeTitles } = await ensureData();
      courseId = approvedCourse(courseId)?.id || courseId;
      const course = courses.get(courseId);
      if (!course) {
        root.replaceChildren(el("p", "blocked-note", "That course could not be found. Choose one from the Academy or Library."));
        return;
      }
      currentId = courseId;
      render(course, nodeTitles);
      root.scrollIntoView?.({ behavior: "smooth", block: "start" });
    } catch {
      root.replaceChildren(el("p", "blocked-note", "The course could not be loaded. Please reload the page."));
    }
  }

  function render(course, nodeTitles) {
    root.replaceChildren();
    const meta = CATALOG.find((c) => c.id === course.id);
    const units = buildUnits(course);
    const entry = loadProgress(storage)[course.id] || {};
    const doneUnits = new Set(entry.units || []);
    // Resume at the last unit visited, else the first unfinished one.
    let current = Math.max(0, units.findIndex((u) => u.id === entry.lastUnit));
    if (!entry.lastUnit) {
      const firstOpen = units.findIndex((u) => !doneUnits.has(u.id));
      current = firstOpen < 0 ? 0 : firstOpen;
    }

    const article = el("article", "course-player");
    article.append(
      el("p", "workspace-eyebrow", meta ? `${meta.kind} · about ${course.estimatedMinutes} min · ${meta.discipline}` : `About ${course.estimatedMinutes} min`),
      el("h3", "", course.title),
      el("p", "tier-badge", tierBadgeText(course.id)),
      el("p", "muted small", tierForCourse(course.id).description),
    );

    // Progress bar
    const barWrap = el("div", "course-progress");
    const bar = el("div", "course-progress-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Course progress");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(units.length));
    const barFill = el("div", "course-progress-fill");
    bar.append(barFill);
    const progressLine = el("p", "muted small course-progress-line");
    barWrap.append(bar, progressLine);
    article.append(barWrap);

    const completeBanner = el("div", "course-complete-banner");
    completeBanner.hidden = true;
    const growthLink = el("a", "btn btn-primary", "See it in My Growth");
    growthLink.href = "growth.html";
    completeBanner.append(
      el("p", "", "Course complete. Take the practice evidence into a growth cycle."),
      growthLink,
    );
    article.append(completeBanner);

    const layout = el("div", "course-layout");

    // Contents (left; collapsible on small screens)
    const aside = el("aside", "course-toc");
    const tocToggle = el("button", "btn course-toc-toggle", "Course contents");
    tocToggle.type = "button";
    tocToggle.setAttribute("aria-expanded", "false");
    const tocList = el("ol", "course-toc-list");
    aside.append(tocToggle, tocList);
    tocToggle.addEventListener("click", () => {
      const openNow = aside.className.includes("is-open");
      aside.className = openNow ? "course-toc" : "course-toc is-open";
      tocToggle.setAttribute("aria-expanded", String(!openNow));
    });

    const stage = el("div", "course-stage");
    layout.append(aside, stage);
    article.append(layout);

    const tocButtons = [];
    const panels = [];

    function refreshProgress() {
      const { completed, total, finished } = unitProgress(loadProgress(storage), course);
      barFill.style.width = total ? `${Math.round((completed / total) * 100)}%` : "0%";
      bar.setAttribute("aria-valuenow", String(completed));
      progressLine.textContent = finished
        ? "Course complete."
        : `${completed} of ${total} units done.`;
      completeBanner.hidden = !finished;
      const done = new Set(loadProgress(storage)[course.id]?.units || []);
      tocButtons.forEach((button, i) => {
        button.className = "course-toc-item" +
          (i === current ? " is-current" : "") + (done.has(units[i].id) ? " is-done" : "");
        if (i === current) button.setAttribute("aria-current", "true");
        else button.removeAttribute?.("aria-current");
      });
    }

    function showUnit(index) {
      current = Math.min(Math.max(index, 0), units.length - 1);
      panels.forEach((panel, i) => { panel.hidden = i !== current; });
      const saved = loadProgress(storage)[course.id] || {};
      saveEntry(storage, course.id, { ...saved, lastUnit: units[current].id });
      refreshProgress();
    }

    units.forEach((unit, i) => {
      const item = el("li");
      const button = el("button", "course-toc-item");
      button.type = "button";
      const mark = el("span", "course-toc-mark", doneUnits.has(unit.id) ? "✓" : String(i + 1));
      mark.setAttribute("aria-hidden", "true");
      button.append(mark, el("span", "", unit.title));
      button.addEventListener("click", () => {
        showUnit(i);
        aside.className = "course-toc";
        tocToggle.setAttribute("aria-expanded", "false");
      });
      item.append(button);
      tocList.append(item);
      tocButtons.push(button);

      const panel = el("section", "course-unit");
      panel.setAttribute("aria-label", unit.title);
      panel.append(
        el("p", "workspace-eyebrow", `Unit ${i + 1} of ${units.length}`),
        el("h4", "", unit.title),
      );
      for (const block of unit.blocks) panel.append(renderBlock(block, course));
      if (i === units.length - 1) panel.append(renderCourseFooter(course, nodeTitles));

      const doneLabel = el("label", "quiz-option course-unit-done");
      const box = el("input");
      box.type = "checkbox";
      box.checked = doneUnits.has(unit.id);
      box.addEventListener("change", () => {
        setUnitDone(storage, course, unit.id, box.checked);
        mark.textContent = box.checked ? "✓" : String(i + 1);
        refreshProgress();
      });
      doneLabel.append(box, document.createTextNode("Mark this unit complete"));
      panel.append(doneLabel);

      const nav = el("nav", "course-unit-nav");
      nav.setAttribute("aria-label", "Unit navigation");
      const prev = el("button", "btn", i > 0 ? `← Previous unit: ${units[i - 1].title}` : "← Previous unit");
      prev.type = "button";
      prev.disabled = i === 0;
      if (i > 0) prev.addEventListener("click", () => showUnit(i - 1));
      const next = el("button", "btn btn-primary",
        i < units.length - 1 ? `Next unit: ${units[i + 1].title} →` : "Next unit →");
      next.type = "button";
      next.disabled = i === units.length - 1;
      if (i < units.length - 1) next.addEventListener("click", () => {
        if (!box.checked) {
          box.checked = true;
          setUnitDone(storage, course, unit.id, true);
          mark.textContent = "✓";
        }
        showUnit(i + 1);
      });
      nav.append(prev, next);
      panel.append(nav);
      panels.push(panel);
      stage.append(panel);
    });

    // Previous / next course
    const { previous, next } = neighbours(course.id);
    const nav = el("nav", "course-nav");
    nav.setAttribute("aria-label", "Course navigation");
    const mkNav = (target, label) => {
      const button = el("button", "btn", label);
      button.type = "button";
      button.disabled = !target;
      if (target) button.addEventListener("click", () => open(target.id));
      return button;
    };
    nav.append(
      mkNav(previous, previous ? `← Previous: ${previous.title}` : "← Previous course"),
      mkNav(next, next ? `Next: ${next.title} →` : "Next course →"),
    );
    article.append(nav);
    root.append(article);
    showUnit(current);
  }

  function renderBlock(block, course) {
    const wrap = el("div", "course-block");
    if (block.heading) wrap.append(el("h5", "", block.heading));
    if (block.kind === "text") wrap.append(el("p", "", block.body));
    else if (block.kind === "note") wrap.append(el("p", "muted", block.body));
    else if (block.kind === "questions") {
      for (const q of block.items) wrap.append(el("p", "essential-question", q));
    } else if (block.kind === "list") wrap.append(textList(block.items));
    else if (block.kind === "steps") {
      const ol = el("ol", "course-steps");
      for (const step of block.items) ol.append(el("li", "", step));
      wrap.append(ol);
    } else if (block.kind === "rubric") {
      for (const dimension of block.dimensions) {
        wrap.append(el("h5", "", dimension.name || dimension.id));
        if (dimension.levels?.length) wrap.append(textList(dimension.levels));
      }
    } else if (block.kind === "retrieval") {
      wrap.append(renderRetrieval(block, course));
    } else if (block.kind === "reflection") {
      wrap.append(renderReflection(course));
    }
    return wrap;
  }

  // Instant feedback without invented answers: write from memory, then
  // reveal the course's own core sections to check against. No score.
  function renderRetrieval(block, course) {
    const wrap = el("div", "course-retrieval");
    for (const prompt of block.prompts) {
      wrap.append(el("p", "course-prompt", prompt));
      const area = el("textarea", "course-answer");
      area.rows = 3;
      area.setAttribute("aria-label", "Your answer from memory");
      area.setAttribute("placeholder", "Write from memory before you check…");
      wrap.append(area);
    }
    const feedback = el("div", "course-feedback");
    feedback.hidden = true;
    feedback.append(el("h5", "", "Check against the course"));
    const concepts = course.sections.filter((s) => phaseOf(s.heading) === "concepts" && (s.body || s.items?.length));
    for (const section of concepts) {
      feedback.append(el("p", "", section.heading));
      if (section.body) feedback.append(el("p", "muted", section.body));
      if (section.items?.length) feedback.append(textList(section.items));
    }
    feedback.append(el("p", "muted small",
      "This is a self-check against the course text, not a score. Note what you missed, then revisit that unit."));
    const check = el("button", "btn", "Check against the course");
    check.type = "button";
    check.addEventListener("click", () => {
      feedback.hidden = !feedback.hidden;
      check.textContent = feedback.hidden ? "Check against the course" : "Hide the check";
    });
    wrap.append(check, feedback);
    return wrap;
  }

  function renderReflection(course) {
    const wrap = el("div", "course-reflection");
    const label = el("label", "", "Your reflection (saved on this device)");
    const area = el("textarea", "course-answer");
    area.rows = 6;
    area.setAttribute("placeholder", "What will you try in your next lesson, and what evidence will you collect?");
    area.value = loadProgress(storage)[course.id]?.reflection || "";
    const status = el("p", "muted small");
    area.addEventListener("input", () => {
      const saved = loadProgress(storage)[course.id] || {};
      saveEntry(storage, course.id, { ...saved, reflection: area.value });
      status.textContent = "Reflection saved on this device.";
    });
    label.append(area);
    wrap.append(label, status);
    return wrap;
  }

  function renderCourseFooter(course, nodeTitles) {
    const wrap = el("div", "course-footer");
    const related = (course.knowledgeNodeIds || []).map((id) => nodeTitles.get(id)).filter(Boolean);
    if (related.length) {
      wrap.append(el("h4", "", "Related concepts"));
      const list = el("ul", "related-concepts");
      for (const title of related) {
        const item = el("li");
        const link = el("a", "", title);
        link.href = "knowledge.html";
        item.append(link);
        list.append(item);
      }
      wrap.append(list);
    }
    if (course.courseStatus) {
      wrap.append(el("h4", "", "Course information"),
        el("p", "muted", `Status: ${course.courseStatus} · Version: ${course.courseVersion}`));
    }
    if (course.licensing) wrap.append(el("p", "muted small", course.licensing));
    if (course.references.length) {
      wrap.append(el("h4", "", "Further reading"));
      const refs = el("ul");
      for (const ref of course.references) {
        const label = formatReference(ref);
        if (!label) continue;
        const item = el("li");
        if (ref.url && /^https?:\/\//i.test(ref.url)) {
          const link = el("a", "", label);
          link.href = ref.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          item.append(link);
        } else {
          item.textContent = label;
        }
        if (ref && typeof ref === "object") {
          const notes = [ref.approvalStatus, ref.use, ref.license].filter(Boolean);
          if (notes.length) item.append(el("p", "muted small", notes.join(" · ")));
        }
        refs.append(item);
      }
      wrap.append(refs);
    }
    return wrap;
  }

  function openFromHash() {
    const match = /^#course=(.+)$/.exec(globalThis.location?.hash || "");
    if (!match) return;
    let id;
    try { id = decodeURIComponent(match[1]); }
    catch { return; }
    open(id);
  }
  if (typeof window !== "undefined") {
    window.addEventListener("oew:records-deleted", () => {
      if (data?.courses.has(currentId)) render(data.courses.get(currentId), data.nodeTitles);
    });
    window.addEventListener("hashchange", openFromHash);
    window.addEventListener("oew:open-course", (event) => open(event.detail?.courseId));
    openFromHash();
    if (!currentId) {
      root.replaceChildren(el("p", "measure muted",
        "Choose a course from the Academy, the Library, or the course search above, and it opens here as a full lesson: outcomes, sections, a practice task, and reflection."));
    }
  }
  return { open, getCurrentId: () => currentId };
}

if (typeof window !== "undefined") {
  mountCourseReader(document.querySelector("#course-reader-app"));
}
