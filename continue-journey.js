// Homepage section 06 — Continue Your Journey. Returning teachers see a
// personal workbench built only from records on this device; new visitors
// see the exploration homepage with this section hidden entirely.
import { CATALOG } from "./course-finder.js";
import { courseCompletion } from "./course-reader.js";
import { LOCAL_KEYS, el, readLocal } from "./local-store.js";

export function readJourneyRecords(storage) {
  const envelope = readLocal(storage, LOCAL_KEYS.cycles, { cycles: [] });
  const cycles = Array.isArray(envelope) ? envelope : envelope?.cycles || [];
  const courseProgress = readLocal(storage, LOCAL_KEYS.courseProgress, {});
  const studioDrafts = readLocal(storage, LOCAL_KEYS.studioDrafts, []);
  const wizardDraft = readLocal(storage, LOCAL_KEYS.wizardDraft, null);
  return {
    cycles: Array.isArray(cycles) ? cycles : [],
    courseProgress:
      courseProgress && typeof courseProgress === "object" && !Array.isArray(courseProgress)
        ? courseProgress
        : {},
    studioDrafts: Array.isArray(studioDrafts) ? studioDrafts : [],
    wizardDraft: wizardDraft && typeof wizardDraft === "object" ? wizardDraft : null,
  };
}

// Pure: records in, workbench cards out. Empty array = new visitor.
export function buildContinueJourney({ cycles = [], courseProgress = {}, studioDrafts = [], wizardDraft = null } = {}) {
  const cards = [];

  const inProgress = Object.entries(courseProgress)
    .map(([id, entry]) => ({ course: CATALOG.find((c) => c.id === id), entry, ...courseCompletion(courseProgress, id) }))
    .filter((item) => item.course && item.completed > 0 && !item.finished)
    .sort((a, b) => String(b.entry?.updatedAt || "").localeCompare(String(a.entry?.updatedAt || "")));
  if (inProgress.length) {
    const { course, completed, total } = inProgress[0];
    cards.push({
      kind: "course",
      eyebrow: "Continue learning",
      title: course.title,
      detail: `${completed} of ${total} steps completed`,
      href: `academy.html#course=${course.id}`,
      cta: "Continue learning",
    });
  }

  const draft = [...studioDrafts]
    .filter((d) => d && typeof d === "object")
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))[0];
  if (draft) {
    cards.push({
      kind: "studio",
      eyebrow: "Resume your design",
      title: draft.title?.trim() || "Untitled unit design",
      detail: "Your backward-design draft, saved on this device.",
      href: "studio.html",
      cta: "Resume your design",
    });
  }

  const wizardStep =
    wizardDraft && Number.isInteger(wizardDraft.wizardStep)
      ? Math.min(4, Math.max(0, wizardDraft.wizardStep))
      : -1;
  if (wizardStep >= 1) {
    cards.push({
      kind: "cycle",
      eyebrow: "Continue your growth cycle",
      title: "Review classroom evidence and reflect.",
      detail: `You left the example case at step ${wizardStep + 1} of 5. Your place is saved in this browser.`,
      href: "growth.html#example-case",
      cta: "Continue your growth cycle",
    });
  } else if (cycles.length) {
    const latest = [...cycles].sort((a, b) =>
      String(b.savedAt || "").localeCompare(String(a.savedAt || "")))[0];
    cards.push({
      kind: "cycle",
      eyebrow: "Continue your growth cycle",
      title: latest.challenge ? String(latest.challenge).slice(0, 120) : "Review classroom evidence and reflect.",
      detail: "Your saved cycle is in My Growth. Compare new evidence with your baseline.",
      href: "growth.html#portfolio",
      cta: "Continue your growth cycle",
    });
  }

  return cards;
}

export function mountContinueJourney(root, { storage = globalThis.localStorage } = {}) {
  if (!root) return null;
  const section = root.closest("section") || root;
  function render() {
    const cards = buildContinueJourney(readJourneyRecords(storage));
    if (!cards.length) {
      section.hidden = true;
      root.replaceChildren();
      return cards;
    }
    section.hidden = false;
    root.replaceChildren();
    const grid = el("div", "journey-grid");
    for (const card of cards) {
      const article = el("article", "journey-card");
      const link = el("a", "btn", card.cta);
      link.href = card.href;
      article.append(
        el("p", "journey-eyebrow", card.eyebrow),
        el("h3", "", card.title),
        el("p", "", card.detail),
        link,
      );
      grid.append(article);
    }
    root.append(grid);
    return cards;
  }
  render();
  if (typeof window !== "undefined") {
    window.addEventListener("hashchange", render);
    window.addEventListener("focus", render);
    window.addEventListener("oew:records-deleted", render);
  }
  return { render };
}

if (typeof window !== "undefined") {
  mountContinueJourney(document.querySelector("#continue-journey-app"));
}
