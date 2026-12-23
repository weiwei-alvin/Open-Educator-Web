// Knowledge page (/knowledge): search box first, discipline tags as an
// optional filter, a short result list, and one page per concept.
// The page writes its own wording in both languages (not a word-for-word
// translation), so its root carries data-no-i18n and the site dictionary
// leaves it alone. State lives in the URL (?q=…&d=…&concept=…) so results
// and concept pages can be shared and the Back button works.
import { getLang, translateText } from "./i18n.js";
import { approvedCourse } from "./approved-course-catalog.js";
import {
  buildIndex, search, visibleTags, readState, writeState, TAG_FILTER_THRESHOLD,
} from "./knowledge-base.js";

const T = {
  en: {
    searchLabel: "What's happening in your class?",
    placeholder: "e.g. students forget words the next day",
    searchBtn: "Search",
    tryLabel: "Try one of these:",
    tries: ["students forget words the next day", "quiet in group work",
      "they ignore my feedback", "mixed-ability class"],
    filterLegend: "Narrow it down by discipline (optional, pick any)",
    more: (n) => `More disciplines (${n})`,
    fewer: "Fewer disciplines",
    clear: (n) => `Clear ${n === 1 ? "1 discipline" : `${n} disciplines`}`,
    findTag: "Find a discipline",
    startTitle: "Good places to start",
    startText: "Type what's happening in class in your own words, or a name you've heard, like “scaffolding”. You can also tap a discipline to browse it.",
    startNote: "We picked these as common starting points. They're not ranked by clicks.",
    found: (n, q) => `${n} ${n === 1 ? "idea" : "ideas"} for “${q}”`,
    inDiscs: (n, names) => `${n} ${n === 1 ? "idea" : "ideas"} in ${names}`,
    andIn: " · only in: ",
    noneTitle: (q) => `Nothing here matches “${q}” yet.`,
    noneText: "We'd rather show you nothing than something off-topic.",
    maybe: "Close, but check if it's what you mean:",
    rephrase: "Try describing what students do, in a few words — for example:",
    allDiscs: (n) => `Search all disciplines instead (${n} found)`,
    type: { concept: "Concept", practice: "Practice", assessment: "Assessment" },
    level: { basic: "Basic", advanced: "Advanced" },
    plusMore: (n) => `+${n} more`,
    back: "Back to search",
    plain: "In plain words",
    example: "What it looks like in class",
    tryNext: "Try it next lesson",
    related: "Related ideas",
    courses: "Short courses on this",
    source: "Where this comes from",
    sourceText: "Written by Open Educator Web in our own words. Licence: proposed CC BY 4.0, the same as the rest of our course content. No outside text is quoted here.",
    honesty: "Before you use it",
    notReviewed: "Not reviewed by an expert yet.",
    noReports: "No teacher has told us they've tried this yet.",
    discsLabel: "Disciplines",
    notFound: "We couldn't find that concept.",
    loadFail: "The knowledge base didn't load. Check your connection and refresh the page.",
    loading: "Loading…",
  },
  zh: {
    searchLabel: "你的班上發生了什麼事？",
    placeholder: "例如：學生背了單字，隔天就忘",
    searchBtn: "搜尋",
    tryLabel: "可以試試：",
    tries: ["學生背了就忘", "分組活動不開口", "回饋沒人看", "程度落差大"],
    filterLegend: "用學科縮小範圍（可不選，可多選）",
    more: (n) => `更多學科（${n}）`,
    fewer: "收起",
    clear: (n) => `清除已選的 ${n} 個學科`,
    findTag: "找學科",
    startTitle: "先從這幾個開始",
    startText: "用你自己的話描述班上發生的事，或打一個聽過的名稱，例如「支架」。也可以點學科直接看。",
    startNote: "這幾個是我們挑的常見起點，不是點擊排行。",
    found: (n, q) => `「${q}」找到 ${n} 個`,
    inDiscs: (n, names) => `${names}：${n} 個`,
    andIn: " · 只看：",
    noneTitle: (q) => `目前找不到跟「${q}」有關的內容。`,
    noneText: "寧可什麼都不給，也不給你不相干的結果。",
    maybe: "有點接近，看看是不是你要找的：",
    rephrase: "換個說法試試，用幾個字描述學生的狀況，例如：",
    allDiscs: (n) => `改搜全部學科（找到 ${n} 個）`,
    type: { concept: "概念", practice: "做法", assessment: "評量" },
    level: { basic: "基礎", advanced: "進階" },
    plusMore: (n) => `另 ${n} 個`,
    back: "回到搜尋",
    plain: "白話說明",
    example: "課堂上長什麼樣子",
    tryNext: "下一堂課可以這樣試",
    related: "相關的概念",
    courses: "可以接著上的短課程",
    source: "來源與授權",
    sourceText: "由 Open Educator Web 用自己的話撰寫，授權為 CC BY 4.0（擬定中，與網站其他課程內容相同），沒有引用外部文字。",
    graphDef: "知識圖譜裡的原始定義：",
    honesty: "使用前請知道",
    notReviewed: "還沒經過專家審查。",
    noReports: "目前還沒有老師回報用過。",
    discsLabel: "所屬學科",
    notFound: "找不到這個概念。",
    loadFail: "知識庫沒有載入成功，請檢查網路後重新整理頁面。",
    loading: "載入中…",
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const root = typeof document !== "undefined" && document.getElementById("knowledge-graph-explorer");
if (root) mount(root);

function mount(root) {
  const lang = getLang() === "zh-Hant" ? "zh" : "en";
  const t = T[lang];
  const hero = document.querySelector("[data-kb-hero]");
  const resultsWrap = document.querySelector("[data-kb-results-section]");
  const status = document.querySelector("[data-kb-status]");
  let index = null;
  let state = readState(location.search);
  let tagsOpen = false;
  let tagQuery = "";
  let returnFocusId = "";

  root.innerHTML = `
    <form class="kb-search" role="search" data-kb-form>
      <label class="kb-search-label" for="kb-q">${esc(t.searchLabel)}</label>
      <div class="kb-search-row">
        <input id="kb-q" name="q" type="search" autocomplete="off" spellcheck="false"
          placeholder="${esc(t.placeholder)}" data-kb-q>
        <button class="kb-search-btn" type="submit">${esc(t.searchBtn)}</button>
      </div>
      <p class="kb-tries"><span>${esc(t.tryLabel)}</span>
        ${t.tries.map((q) => `<button type="button" class="kb-try" data-kb-try="${esc(q)}">${esc(q)}</button>`).join("")}
      </p>
    </form>`;
  const slot = document.querySelector("[data-kb-filters-slot]") || root;
  slot.insertAdjacentHTML("beforeend", `<fieldset class="kb-filters" data-kb-filters>
      <legend>${esc(t.filterLegend)}</legend>
      <div data-kb-tags><p class="kb-muted">${esc(t.loading)}</p></div>
    </fieldset>`);
  const form = root.querySelector("[data-kb-form]");
  const input = root.querySelector("[data-kb-q]");
  const tagBox = slot.querySelector("[data-kb-tags]");
  const results = document.querySelector("[data-kb-results]");
  input.value = state.query;

  const discName = (id) => index.discNames.get(id)?.[lang] || id;

  function go(next, { push = false } = {}) {
    state = { ...state, ...next };
    const url = `${location.pathname}${writeState(state)}`;
    if (push) history.pushState(push === true ? null : push, "", url);
    else history.replaceState(null, "", url);
    render();
  }

  function renderTags() {
    const { tags } = index;
    const selected = new Set(state.disciplineIds);
    let list;
    let hidden = 0;
    if (tagsOpen) {
      const q = tagQuery.trim().toLowerCase();
      list = q ? tags.filter((tag) =>
        `${tag.name.zh} ${tag.name.en}`.toLowerCase().includes(q) || selected.has(tag.id)) : tags;
    } else {
      ({ shown: list, hidden } = visibleTags(tags, state.disciplineIds));
    }
    const chip = (tag) => `<button type="button" class="kb-tag" aria-pressed="${selected.has(tag.id)}"
      data-kb-tag="${esc(tag.id)}">${esc(tag.name[lang])} <span class="kb-tag-count">${tag.count}</span></button>`;
    const findBox = tagsOpen && tags.length > TAG_FILTER_THRESHOLD
      ? `<label class="kb-tagfind"><span>${esc(t.findTag)}</span><input type="search" data-kb-tagfind value="${esc(tagQuery)}"></label>` : "";
    tagBox.innerHTML = `${findBox}<div class="kb-tag-row">${list.map(chip).join("")}</div>
      <div class="kb-tag-actions">
        ${tags.length > visibleTags(tags, []).shown.length
          ? `<button type="button" class="kb-linkbtn" aria-expanded="${tagsOpen}" data-kb-more>${esc(tagsOpen ? t.fewer : t.more(hidden || tags.length - visibleTags(tags, []).shown.length))}</button>` : ""}
        ${selected.size ? `<button type="button" class="kb-linkbtn" data-kb-clear>${esc(t.clear(selected.size))}</button>` : ""}
      </div>`;
    const find = tagBox.querySelector("[data-kb-tagfind]");
    if (find) find.addEventListener("input", () => {
      tagQuery = find.value;
      renderTags();
      const again = tagBox.querySelector("[data-kb-tagfind]");
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
  }

  function meta(entry) {
    const discs = entry.disciplineIds.slice(0, 2).map(discName);
    const rest = entry.disciplineIds.length - discs.length;
    return `<p class="kb-meta">
      <span class="kb-chip kb-chip-type">${esc(t.type[entry.type])}</span>
      <span class="kb-chip kb-chip-level">${esc(t.level[entry.level])}</span>
      <span class="kb-discs">${esc(discs.join(" · "))}${rest > 0 ? ` <span class="kb-more">${esc(t.plusMore(rest))}</span>` : ""}</span>
    </p>`;
  }

  function row(entry) {
    return `<li class="kb-row">
      <h3><a href="${esc(writeState({ ...state, concept: entry.id }) || "?")}" data-kb-open="${esc(entry.id)}">${esc(entry.title[lang])}</a></h3>
      <p class="kb-plain">${esc(entry[lang].plain)}</p>
      ${meta(entry)}
    </li>`;
  }

  function renderResults() {
    const res = search(index, state);
    const q = state.query.trim();
    const names = state.disciplineIds.filter((d) => index.discNames.has(d)).map(discName).join(lang === "zh" ? "、" : ", ");
    let head = "";
    let body = "";
    let announce = "";
    if (res.mode === "start") {
      head = `<h2 id="kb-results-heading">${esc(t.startTitle)}</h2>
        <p class="kb-lead">${esc(t.startText)}</p>`;
      body = `<ol class="kb-list">${res.results.map(row).join("")}</ol>
        <p class="kb-muted kb-small">${esc(t.startNote)}</p>`;
    } else if (res.mode === "filter") {
      announce = t.inDiscs(res.results.length, names);
      head = `<h2 id="kb-results-heading">${esc(announce)}</h2>`;
      body = `<ol class="kb-list">${res.results.map(row).join("")}</ol>`;
    } else if (res.mode === "search") {
      announce = t.found(res.results.length, q) + (names ? t.andIn + names : "");
      head = `<h2 id="kb-results-heading">${esc(announce)}</h2>`;
      body = `<ol class="kb-list">${res.results.map(row).join("")}</ol>`;
    } else {
      announce = t.noneTitle(q);
      head = `<h2 id="kb-results-heading">${esc(announce)}</h2><p class="kb-lead">${esc(t.noneText)}</p>`;
      const parts = [];
      if (res.outsideFilter) parts.push(`<p><button type="button" class="kb-action" data-kb-clear>${esc(t.allDiscs(res.outsideFilter))}</button></p>`);
      if (res.suggestions.length) parts.push(`<h3 class="kb-subhead">${esc(t.maybe)}</h3><ol class="kb-list">${res.suggestions.map(row).join("")}</ol>`);
      parts.push(`<h3 class="kb-subhead">${esc(t.rephrase)}</h3><p class="kb-tries kb-tries-light">${t.tries.map((x) => `<button type="button" class="kb-try" data-kb-try="${esc(x)}">${esc(x)}</button>`).join("")}</p>`);
      body = parts.join("");
    }
    results.innerHTML = `<div class="kb-panel">${head}${body}</div>`;
    if (status) status.textContent = announce;
  }

  function renderConcept(entry) {
    if (!entry) {
      results.innerHTML = `<div class="kb-panel"><p>${esc(t.notFound)}</p><p><a href="${location.pathname}" data-kb-back>${esc(t.back)}</a></p></div>`;
      return;
    }
    const w = entry[lang];
    const related = entry.relatedIds.map((id) => index.byId.get(id)).filter(Boolean);
    const courses = entry.courseIds.map((id) => approvedCourse(id)).filter(Boolean);
    const courseTitle = (c) => (lang === "zh" ? translateText(c.title) : c.title);
    results.innerHTML = `<article class="kb-panel kb-concept" aria-labelledby="kb-concept-title">
      <p><a class="kb-back" href="${esc(writeState({ ...state, concept: "" }) || location.pathname)}" data-kb-back>← ${esc(t.back)}</a></p>
      <h1 id="kb-concept-title" tabindex="-1">${esc(entry.title[lang])}</h1>
      <p class="kb-meta">
        <span class="kb-chip kb-chip-type">${esc(t.type[entry.type])}</span>
        <span class="kb-chip kb-chip-level">${esc(t.level[entry.level])}</span>
        <span class="kb-discs"><span class="kb-visually-hidden">${esc(t.discsLabel)}${lang === "zh" ? "：" : ": "}</span>${esc(entry.disciplineIds.map(discName).join(" · "))}</span>
      </p>
      <section aria-labelledby="kb-s-plain"><h2 id="kb-s-plain">${esc(t.plain)}</h2><p class="kb-big">${esc(w.plain)}</p></section>
      <section aria-labelledby="kb-s-ex"><h2 id="kb-s-ex">${esc(t.example)}</h2><p>${esc(w.example)}</p></section>
      <section class="kb-try-box" aria-labelledby="kb-s-try"><h2 id="kb-s-try">${esc(t.tryNext)}</h2><p>${esc(w.tryNext)}</p></section>
      <section class="kb-honest" aria-labelledby="kb-s-honest"><h2 id="kb-s-honest">${esc(t.honesty)}</h2>
        <ul><li>${esc(t.notReviewed)}</li><li>${esc(t.noReports)}</li></ul></section>
      ${related.length ? `<section aria-labelledby="kb-s-rel"><h2 id="kb-s-rel">${esc(t.related)}</h2>
        <ul class="kb-related">${related.map((r) => `<li><a href="${esc(writeState({ ...state, concept: r.id }))}" data-kb-open="${esc(r.id)}">${esc(r.title[lang])}</a> <span class="kb-muted">${esc(r[lang].plain)}</span></li>`).join("")}</ul></section>` : ""}
      ${courses.length ? `<section aria-labelledby="kb-s-courses"><h2 id="kb-s-courses">${esc(t.courses)}</h2>
        <ul class="kb-related">${courses.map((c) => `<li><a href="academy.html#course=${esc(c.id)}">${esc(courseTitle(c))}</a></li>`).join("")}</ul></section>` : ""}
      <section aria-labelledby="kb-s-src"><h2 id="kb-s-src">${esc(t.source)}</h2>
        <p class="kb-small">${esc(t.sourceText)}</p>
        ${lang === "zh" ? `<p class="kb-small kb-muted">${esc(t.graphDef)}${esc(entry.graphDefinitionZh)}</p>` : ""}
      </section>
    </article>`;
    document.title = `${entry.title[lang]} — ${lang === "zh" ? "知識庫" : "Knowledge"} — Open Educator Web`;
  }

  function render() {
    if (!index) return;
    if (input.value !== state.query && document.activeElement !== input) input.value = state.query;
    const concept = state.concept;
    if (hero) hero.hidden = Boolean(concept);
    if (concept) {
      renderConcept(index.byId.get(concept));
      const h1 = results.querySelector("#kb-concept-title");
      if (h1) h1.focus({ preventScroll: false });
      window.scrollTo(0, 0);
      return;
    }
    document.title = lang === "zh" ? "知識庫 — Open Educator Web" : "Knowledge — Open Educator Web";
    renderTags();
    renderResults();
    if (returnFocusId) {
      results.querySelector(`[data-kb-open="${CSS.escape(returnFocusId)}"]`)?.focus();
      returnFocusId = "";
    }
  }

  let timer = 0;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => go({ query: input.value, concept: "" }), 250);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(timer);
    go({ query: input.value, concept: "" });
    resultsWrap?.querySelector("h2")?.scrollIntoView?.({ block: "start" });
  });

  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-kb-try],[data-kb-tag],[data-kb-more],[data-kb-clear],[data-kb-open],[data-kb-back]");
    if (!el || !(root.contains(el) || slot.contains(el) || results.contains(el))) return;
    if (el.matches("[data-kb-try]")) {
      input.value = el.dataset.kbTry;
      go({ query: el.dataset.kbTry, concept: "" });
    } else if (el.matches("[data-kb-tag]")) {
      const id = el.dataset.kbTag;
      const picked = new Set(state.disciplineIds);
      if (picked.has(id)) picked.delete(id); else picked.add(id);
      go({ disciplineIds: index.tags.map((x) => x.id).filter((x) => picked.has(x)) });
      tagBox.querySelector(`[data-kb-tag="${CSS.escape(id)}"]`)?.focus();
    } else if (el.matches("[data-kb-more]")) {
      tagsOpen = !tagsOpen;
      if (!tagsOpen) tagQuery = "";
      renderTags();
      tagBox.querySelector("[data-kb-more]")?.focus();
    } else if (el.matches("[data-kb-clear]")) {
      go({ disciplineIds: [] });
      (tagBox.querySelector("[data-kb-tag]") || input).focus();
    } else if (el.matches("[data-kb-open]")) {
      event.preventDefault();
      if (!state.concept) returnFocusId = el.dataset.kbOpen;
      go({ concept: el.dataset.kbOpen }, { push: state.concept ? true : { kbFromList: true } });
    } else if (el.matches("[data-kb-back]")) {
      event.preventDefault();
      if (history.state?.kbFromList) history.back();
      else go({ concept: "" }, { push: true });
    }
  });

  window.addEventListener("popstate", () => {
    const prev = state.concept;
    state = readState(location.search);
    if (prev && !state.concept) returnFocusId = prev;
    input.value = state.query;
    render();
  });

  Promise.all(["knowledge-graph.json", "knowledge-base.json", "core-disciplines.json"]
    .map((f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); })))
    .then(([graph, base, discs]) => {
      index = buildIndex(graph, base, discs);
      render();
    })
    .catch(() => {
      tagBox.innerHTML = "";
      results.innerHTML = `<div class="kb-panel"><p>${esc(t.loadFail)}</p></div>`;
    });
}
