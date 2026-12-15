// Independent course learning interface: one reader for the Backward
// Design course and the fourteen short courses. Outcomes, sections,
// practice, reflection, a local progress checklist, previous/next course,
// and related concepts. Progress stays in this browser.
import { CATALOG } from "./course-finder.js";
import { approvedCourse } from "./approved-course-catalog.js";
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
  return {
    id: raw.id,
    title: raw.title,
    estimatedMinutes: raw.estimatedMinutes,
    essentialQuestions: raw.essentialQuestion ? [raw.essentialQuestion] : [],
    outcomes: raw.learningOutcomes || [],
    sections: [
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

export function loadProgress(storage) {
  const progress = readLocal(storage, LOCAL_KEYS.courseProgress, {});
  return progress && typeof progress === "object" && !Array.isArray(progress) ? progress : {};
}

export function setChecklistItem(storage, courseId, key, done) {
  const progress = loadProgress(storage);
  const entry = progress[courseId] || { done: [] };
  const set = new Set(entry.done || []);
  if (done) set.add(key);
  else set.delete(key);
  progress[courseId] = { done: [...set], updatedAt: new Date().toISOString() };
  writeLocal(storage, LOCAL_KEYS.courseProgress, progress);
  return progress[courseId];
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
    const article = el("article", "course-reader");
    article.append(
      el("p", "workspace-eyebrow", meta ? `${meta.kind} · about ${course.estimatedMinutes} min · ${meta.discipline}` : `About ${course.estimatedMinutes} min`),
      el("h3", "", course.title),
    );
    if (course.essentialQuestions.length) {
      article.append(el("h4", "", "Essential question"));
      for (const q of course.essentialQuestions) article.append(el("p", "essential-question", q));
    }
    article.append(el("h4", "", "What you will be able to do"), textList(course.outcomes));
    for (const section of course.sections) {
      if (!section.body && !section.items?.length && !section.rubric?.length) continue;
      article.append(el("h4", "", section.heading));
      if (section.body) article.append(el("p", "", section.body));
      if (section.items?.length) article.append(textList(section.items));
      if (section.rubric?.length) {
        for (const dimension of section.rubric) {
          article.append(el("h5", "", dimension.name || dimension.id));
          if (dimension.levels?.length) article.append(textList(dimension.levels));
        }
      }
    }
    article.append(el("h4", "", "Practice task for your next lesson"), el("p", "", course.practiceTask));
    if (course.successEvidence.length) {
      article.append(el("h5", "", "Success evidence"), textList(course.successEvidence));
    }
    article.append(el("h4", "", "Reflection questions"), textList(course.reflectionQuestions));

    const related = (course.knowledgeNodeIds || []).map((id) => nodeTitles.get(id)).filter(Boolean);
    if (related.length) {
      article.append(el("h4", "", "Related concepts"));
      const list = el("ul", "related-concepts");
      for (const title of related) {
        const item = el("li");
        const link = el("a", "", title);
        link.href = "knowledge.html";
        item.append(link);
        list.append(item);
      }
      article.append(list);
    }

    const progress = loadProgress(storage);
    const done = new Set(progress[course.id]?.done || []);
    const checklist = el("fieldset", "course-checklist");
    checklist.append(el("legend", "", "Your progress in this course (saved on this device)"));
    const progressLine = el("p", "muted small");
    const updateLine = () => {
      const { completed, total, finished } = courseCompletion(loadProgress(storage), course.id);
      progressLine.textContent = finished
        ? "Course complete. Take the practice evidence into a growth cycle."
        : `${completed} of ${total} steps done.`;
    };
    for (const item of CHECKLIST) {
      const label = el("label", "quiz-option");
      const box = el("input");
      box.type = "checkbox";
      box.checked = done.has(item.key);
      box.addEventListener("change", () => {
        setChecklistItem(storage, course.id, item.key, box.checked);
        updateLine();
      });
      label.append(box, document.createTextNode(item.label));
      checklist.append(label);
    }
    updateLine();
    checklist.append(progressLine);
    article.append(checklist);

    if (course.courseStatus) {
      article.append(el("h4", "", "Course information"), el("p", "muted", `Status: ${course.courseStatus} · Version: ${course.courseVersion}`));
    }
    if (course.licensing) article.append(el("p", "muted small", course.licensing));

    if (course.references.length) {
      article.append(el("h4", "", "Further reading"));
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
      article.append(refs);
    }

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
