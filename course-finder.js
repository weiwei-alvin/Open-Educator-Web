// Academy course finder, homepage featured courses, and diagnostic quiz.
// Real catalog only: 14 micro-modules (MICRO_MODULE_INDEX), the Backward
// Design course, and the 21 disciplines. Quiz answers stay in memory on
// this page — nothing is saved or sent anywhere.
import { APPROVED_COURSES } from "./approved-course-catalog.js";
import { tierBadgeText } from "./course-tiers.js";

export const SKILLS = {
  "d01-linguistic-knowledge": "Grammar and language knowledge 文法與語言知識",
  "d02-second-language-acquisition": "How languages are learned 語言如何習得",
  "d05-curriculum-design": "Curriculum design 課程設計",
  "d07-language-teaching-methodology": "Teaching methods and questioning 教學法與提問",
  "d08-language-skills-pedagogy": "Pronunciation and skills teaching 發音與技能教學",
  "d10-assessment-and-feedback": "Assessment and feedback 評量與回饋",
  "d11-classroom-management": "Classroom participation 課室參與",
  "d12-differentiation-and-inclusion": "Differentiation and inclusion 差異化與融合",
  "d14-digital-and-ai-pedagogy": "Digital tools and AI 數位工具與 AI",
  "d15-professional-development": "Professional growth and inquiry 專業成長與探究",
};

// Primary discipline (Academy topic) for each skill area.
export const SKILL_DISCIPLINE = {
  "d01-linguistic-knowledge": "英語語言學 English Linguistics",
  "d02-second-language-acquisition": "第二語言習得 Second Language Acquisition",
  "d05-curriculum-design": "課程設計 Curriculum Design",
  "d07-language-teaching-methodology": "語言教學法 Language Teaching Methodology",
  "d08-language-skills-pedagogy": "英語學科教學專業 English Subject Pedagogy",
  "d10-assessment-and-feedback": "教育評量 Educational Assessment",
  "d11-classroom-management": "班級經營與課室互動 Classroom Management and Interaction",
  "d12-differentiation-and-inclusion": "差異化與融合教育 Differentiation and Inclusive Education",
  "d14-digital-and-ai-pedagogy": "數位教育與人工智慧 Digital Education and Artificial Intelligence",
  "d15-professional-development": "教學實習與反思實踐 Teaching Practicum and Reflective Practice",
};

export const DISCIPLINES = [
  "教育學基礎 Foundations of Education",
  "教育心理學 Educational Psychology",
  "學習科學 Learning Sciences",
  "教育哲學與倫理 Philosophy and Ethics of Education",
  "英語語言學 English Linguistics",
  "第二語言習得 Second Language Acquisition",
  "語言教學法 Language Teaching Methodology",
  "英語學科教學專業 English Subject Pedagogy",
  "教師語言能力與課堂語言 Teacher Language Proficiency and Classroom Language",
  "語言測驗與評量 Language Testing and Assessment",
  "課程設計 Curriculum Design",
  "教學設計 Instructional Design",
  "教材設計與資源發展 Materials Design and Resource Development",
  "教育評量 Educational Assessment",
  "數位教育與人工智慧 Digital Education and Artificial Intelligence",
  "班級經營與課室互動 Classroom Management and Interaction",
  "差異化與融合教育 Differentiation and Inclusive Education",
  "教學實習與反思實踐 Teaching Practicum and Reflective Practice",
  "教育研究方法 Educational Research Methods",
  "教育政策、法規與學生權益 Educational Policy, Law, and Student Rights",
  "教師專業關係、職涯與福祉 Professional Relationships, Career, and Teacher Wellbeing",
];

export const CATALOG = APPROVED_COURSES.map((c) => ({
  ...c,
  href: `#course=${c.id}`,
  skill: SKILLS[c.domainId],
  discipline: SKILL_DISCIPLINE[c.domainId],
}));

// Homepage shows only these four; the full catalog lives in the Academy.
export const FEATURED_COURSES = [
  { id: "backward-design-for-language-teachers", topic: "Course design",
    outcome: "Design a unit whose goals, evidence, and activities align — then test it in a real lesson." },
  { id: "micro-language-expertise-jazzing-up-grammar", topic: "Grammar teaching",
    outcome: "Help learners choose a form for a meaning, not only repeat a rule." },
  { id: "micro-assessment-evidence-feedback-that-works", topic: "Feedback",
    outcome: "Turn marked work into a next step learners actually take." },
  { id: "micro-learner-context-mixed-ability-needs-analysis", topic: "Mixed-ability classes",
    outcome: "Plan one lesson that learners at different levels can all enter." },
].filter(f => CATALOG.some(c => c.id === f.id)).map((f) => ({ ...CATALOG.find((c) => c.id === f.id), ...f }));

export function filterCourses({ query = "", discipline = "", skill = "", maxMinutes = 0 } = {}) {
  const q = query.trim().toLowerCase();
  return CATALOG.filter((c) => {
    if (discipline && c.discipline !== discipline) return false;
    if (skill && c.domainId !== skill) return false;
    if (maxMinutes && c.estimatedMinutes > maxMinutes) return false;
    if (q && !`${c.title} ${c.discipline} ${c.skill}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

// Self-reflection guide, not a validated assessment. Each option points to
// a skill area and one real course; choosing it adds weight to that course.
export const QUIZ = [
  {
    id: "q-grammar-use",
    prompt: "Learners choose the right grammar form in exercises but rarely use it in free writing. Your first move is usually…",
    options: [
      { label: "Reteach the rule more clearly", domainId: "d01-linguistic-knowledge", courseId: "micro-language-expertise-jazzing-up-grammar", why: "grammar taught as choice, not rule list" },
      { label: "Check whether my goals, evidence, and activities actually align", domainId: "d05-curriculum-design", courseId: "backward-design-for-language-teachers", why: "designing from the evidence you want" },
      { label: "Look for small evidence during the lesson, not only at the end", domainId: "d10-assessment-and-feedback", courseId: "micro-assessment-evidence-cambridge-formative-assessment-kit", why: "timely formative evidence" },
    ],
  },
  {
    id: "q-silence",
    prompt: "Several learners stay silent in pair work. You most want to understand…",
    options: [
      { label: "How participation structures decide who gets to speak", domainId: "d11-classroom-management", courseId: "micro-classroom-interaction-collaborative-classroom", why: "structuring pair and group work" },
      { label: "What silence can mean in language development", domainId: "d02-second-language-acquisition", courseId: "micro-learner-context-cambridge-learning-and-learner", why: "how language learning progresses" },
      { label: "How my questions open or close thinking time", domainId: "d07-language-teaching-methodology", courseId: "micro-classroom-interaction-asking-questions", why: "questions that give thinking room" },
    ],
  },
  {
    id: "q-mixed",
    prompt: "Your class spans a wide range of levels. Planning feels hardest when…",
    options: [
      { label: "One task has to work for everyone at once", domainId: "d12-differentiation-and-inclusion", courseId: "micro-learner-context-mixed-ability-needs-analysis", why: "many entry points in one lesson" },
      { label: "Learners need more than one way into the same task", domainId: "d12-differentiation-and-inclusion", courseId: "micro-instructional-design-cast-udl-guidelines", why: "designing more than one door into a task" },
      { label: "I am not sure what evidence would show progress for each learner", domainId: "d10-assessment-and-feedback", courseId: "micro-assessment-evidence-feedback-that-works", why: "feedback learners can act on" },
    ],
  },
  {
    id: "q-pronunciation",
    prompt: "Pronunciation work in your lessons is mostly…",
    options: [
      { label: "Repeat-after-me drills", domainId: "d08-language-skills-pedagogy", courseId: "micro-language-expertise-phonemic-chart-activities", why: "hearing the difference first" },
      { label: "Skipped when time is short", domainId: "d08-language-skills-pedagogy", courseId: "micro-language-expertise-phonemic-chart-activities", why: "sound-contrast activities that fit a lesson" },
      { label: "Fine — my bigger gap is elsewhere", domainId: "d15-professional-development", courseId: "micro-ethics-reflection-taking-responsibility-pd", why: "choosing one small growth step" },
    ],
  },
  {
    id: "q-ai",
    prompt: "An AI tool drafts a worksheet for tomorrow's lesson. You…",
    options: [
      { label: "Use it after a quick skim", domainId: "d14-digital-and-ai-pedagogy", courseId: "micro-technology-ai-unesco-teacher-framework", why: "auditing AI output before you delegate" },
      { label: "Pick tools first, then work out the purpose", domainId: "d14-digital-and-ai-pedagogy", courseId: "micro-technology-ai-digcompedu-framework", why: "choosing the tool after the purpose" },
      { label: "Avoid AI materials altogether", domainId: "d14-digital-and-ai-pedagogy", courseId: "micro-technology-ai-unesco-teacher-framework", why: "a decision routine you control" },
    ],
  },
  {
    id: "q-unit",
    prompt: "You are starting a new unit. You usually begin by…",
    options: [
      { label: "Collecting activities and materials", domainId: "d05-curriculum-design", courseId: "micro-instructional-design-ucsd-course-design", why: "starting from the evidence" },
      { label: "Following the textbook order", domainId: "d05-curriculum-design", courseId: "backward-design-for-language-teachers", why: "goals, evidence, then activities" },
      { label: "Writing the end-of-unit test", domainId: "d10-assessment-and-feedback", courseId: "micro-assessment-evidence-cambridge-formative-assessment-kit", why: "evidence during learning, not only after" },
    ],
  },
  {
    id: "q-feedback",
    prompt: "After you return marked work, learners mostly…",
    options: [
      { label: "Look at the grade and move on", domainId: "d10-assessment-and-feedback", courseId: "micro-assessment-evidence-feedback-that-works", why: "feedback learners can act on" },
      { label: "Ask what to fix, and I am not sure how to answer briefly", domainId: "d10-assessment-and-feedback", courseId: "micro-assessment-evidence-feedback-that-works", why: "next-step feedback" },
      { label: "Revise — feedback is a strength of mine", domainId: "d15-professional-development", courseId: "micro-ethics-reflection-classroom-action-research", why: "turning a strength into inquiry" },
    ],
  },
  {
    id: "q-growth",
    prompt: "For your own growth this term, you most need…",
    options: [
      { label: "One small, finishable step instead of a big plan", domainId: "d15-professional-development", courseId: "micro-ethics-reflection-taking-responsibility-pd", why: "a four-week growth plan" },
      { label: "A way to investigate one puzzle in my own classroom", domainId: "d15-professional-development", courseId: "micro-ethics-reflection-classroom-action-research", why: "micro-inquiry in one lesson" },
      { label: "A clearer picture of my shortfalls before choosing", domainId: "d02-second-language-acquisition", courseId: "micro-learner-context-cambridge-learning-and-learner", why: "seeing the learner behind the evidence" },
    ],
  },
];

export function recommend(answers) {
  // answers: { [questionId]: optionIndex }
  const weights = new Map();
  const reasons = new Map();
  const areas = new Map();
  for (const q of QUIZ) {
    const idx = answers[q.id];
    if (idx === undefined || !q.options[idx]) continue;
    const opt = q.options[idx];
    weights.set(opt.courseId, (weights.get(opt.courseId) || 0) + 1);
    if (!reasons.has(opt.courseId)) reasons.set(opt.courseId, []);
    reasons.get(opt.courseId).push(opt.why);
    areas.set(opt.domainId, (areas.get(opt.domainId) || 0) + 1);
  }
  const courses = [...weights.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => {
      const course = CATALOG.find((c) => c.id === id);
      return { ...course, rationale: [...new Set(reasons.get(id))].join("; ") };
    })
    .filter((c) => c.title);
  const shortfallAreas = [...areas.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([domainId]) => ({ domainId, label: SKILLS[domainId] }));
  return { courses, shortfallAreas, answered: Object.keys(answers).length };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Academy stays short by default: featured courses only, until the
// teacher searches, filters, or explicitly browses the full catalog.
export function finderShowsCatalog({ query = "", discipline = "", skill = "", maxMinutes = 0, browseAll = false } = {}) {
  return Boolean(browseAll || query.trim() || discipline || skill || Number(maxMinutes));
}

export function mountCourseFinder(root) {
  if (!root) return;
  root.replaceChildren();
  const form = el("div", "finder-controls");
  const search = el("input"); search.type = "search"; search.id = "finder-search";
  search.placeholder = "grammar, feedback, 課程設計…";
  const discipline = el("select"); discipline.id = "finder-discipline";
  discipline.append(new Option("All topics 全部學科", ""));
  for (const d of DISCIPLINES) discipline.append(new Option(d, d));
  const skill = el("select"); skill.id = "finder-skill";
  skill.append(new Option("All skills 全部技能", ""));
  for (const [id, label] of Object.entries(SKILLS)) skill.append(new Option(label, id));
  const time = el("select"); time.id = "finder-time";
  time.append(new Option("Any length 不限時間", "0"), new Option("Up to 30 minutes", "30"), new Option("Up to 35 minutes", "35"));
  for (const [labelText, control] of [["Search courses", search], ["Topic 學科", discipline], ["Skill 技能", skill], ["Time 時間", time]]) {
    const wrap = el("div");
    const label = el("label", "", labelText); label.htmlFor = control.id;
    wrap.append(label, control);
    form.append(wrap);
  }
  const results = el("ul", "rows finder-results");
  const count = el("p", "muted small"); count.setAttribute("role", "status");
  let browseAll = false;
  const browse = el("button", "btn", "Browse all courses"); browse.type = "button";
  browse.setAttribute("aria-expanded", "false");
  browse.addEventListener("click", () => { browseAll = !browseAll; render(); });
  function render() {
    browse.textContent = browseAll ? "Show featured only" : "Browse all courses";
    browse.setAttribute("aria-expanded", String(browseAll));
    if (!finderShowsCatalog({
      query: search.value, discipline: discipline.value,
      skill: skill.value, maxMinutes: Number(time.value), browseAll,
    })) {
      count.textContent = `Featured courses are shown above. Search or filter to explore all ${CATALOG.length} courses.`;
      results.replaceChildren();
      return;
    }
    const found = filterCourses({
      query: search.value, discipline: discipline.value,
      skill: skill.value, maxMinutes: Number(time.value),
    });
    count.textContent = found.length
      ? `${found.length} course${found.length === 1 ? "" : "s"} found.`
      : "No course matches yet. Try a broader search or filter.";
    results.replaceChildren(...found.map((c) => {
      const li = el("li");
      const div = el("div");
      div.append(el("h3", "", c.title),
        el("p", "tier-badge", tierBadgeText(c.id)),
        el("p", "", `${c.kind} · about ${c.estimatedMinutes} min · ${c.discipline} · ${c.skill}`));
      const link = el("a", "", "Open course");
      link.href = c.href;
      li.append(div, link);
      return li;
    }));
  }
  for (const control of [search, discipline, skill, time]) {
    control.addEventListener("input", render);
    control.addEventListener("change", render);
  }
  // Cross-page preset: My Growth need cards link here as
  // academy.html?skill=<id>&q=<text>#find.
  const params = new URLSearchParams(globalThis.location?.search || "");
  if (params.get("skill") && SKILLS[params.get("skill")]) skill.value = params.get("skill");
  if (params.get("q")) search.value = params.get("q");
  root.append(form, count, browse, results);
  render();
}

export function mountDiagnosticQuiz(root) {
  if (!root) return;
  const answers = {};
  function render() {
    root.replaceChildren();
    const intro = el("p", "measure",
      "Eight short questions about your teaching. This is a self-reflection guide to help you choose where to start — not a validated assessment, and it produces no score, ranking, or certification. Your answers stay on this page; nothing is saved or sent, and no account is needed. You can retake it or ignore the result.");
    root.append(intro);
    QUIZ.forEach((q, qi) => {
      const fieldset = el("fieldset", "quiz-question");
      fieldset.append(el("legend", "", `${qi + 1}. ${q.prompt}`));
      q.options.forEach((opt, oi) => {
        const label = el("label", "quiz-option");
        const radio = el("input");
        radio.type = "radio"; radio.name = q.id; radio.value = String(oi);
        radio.checked = answers[q.id] === oi;
        radio.addEventListener("change", () => { answers[q.id] = oi; });
        label.append(radio, document.createTextNode(opt.label));
        fieldset.append(label);
      });
      root.append(fieldset);
    });
    const actions = el("div", "workspace-actions");
    const see = el("button", "btn btn-primary", "See courses for me"); see.type = "button";
    const retake = el("button", "btn", "Retake"); retake.type = "button";
    const ignore = el("button", "btn", "Ignore and browse instead"); ignore.type = "button";
    const out = el("div", "quiz-result"); out.setAttribute("aria-live", "polite");
    see.addEventListener("click", () => {
      const { courses, shortfallAreas, answered } = recommend(answers);
      out.replaceChildren();
      if (!answered) {
        out.append(el("p", "blocked-note", "Answer at least one question, or ignore this guide and browse the Academy."));
        return;
      }
      out.append(el("h3", "", "Areas worth exploring first"));
      out.append(el("p", "muted", shortfallAreas.map((a) => a.label).join(" · ")));
      const list = el("ul", "rows");
      for (const c of courses) {
        const li = el("li");
        const div = el("div");
        div.append(el("h3", "", c.title),
          el("p", "tier-badge", tierBadgeText(c.id)),
          el("p", "", `About ${c.estimatedMinutes} min · ${c.discipline}. Why this one: ${c.rationale}.`));
        const link = el("a", "", "Open course");
        link.href = c.href;
        li.append(div, link);
        list.append(li);
      }
      out.append(list, el("p", "small muted",
        "These are starting points from your own answers, not a judgement of your teaching. Change any answer and check again, retake from scratch, or ignore the result entirely."));
    });
    retake.addEventListener("click", () => {
      for (const key of Object.keys(answers)) delete answers[key];
      render();
    });
    ignore.addEventListener("click", () => {
      out.replaceChildren(el("p", "", "No problem — browse the Academy topics or search courses there. Nothing was saved."));
    });
    actions.append(see, retake, ignore);
    root.append(actions, out);
  }
  render();
}

if (typeof window !== "undefined") {
  mountCourseFinder(document.querySelector("#course-finder"));
  mountDiagnosticQuiz(document.querySelector("#diagnostic-quiz"));
}
