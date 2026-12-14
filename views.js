// Homepage / workspace separation. The homepage is seven editorial
// sections; every tool lives in a workspace view reached by its anchor.
// Hash routing only — no framework, deep links keep working.
export const HOME_IDS = new Set([
  "", "top", "how-it-works", "start", "featured", "growth-cycle", "case-of-week",
  "continue", "about", "philosophy", "main",
]);

export const WORKSPACE_IDS = new Set([
  "pathways", "inquiry", "example-case", "workspace-tools", "academy", "find",
  "diagnostic", "quiz-heading", "course-reader", "knowledge", "library",
  "studio", "portfolio", "portfolio-tools", "assessment", "community",
  "assistant",
]);

function anchor(hash) {
  try { return decodeURIComponent(String(hash).replace(/^#/, "")); }
  catch { return ""; }
}

export function routeForHash(hash = "") {
  const id = anchor(hash);
  if (id.startsWith("course=")) return "workspace";
  if (WORKSPACE_IDS.has(id)) return "workspace";
  return "home";
}

export function mountViews(doc = document, win = window) {
  const home = doc.querySelector("#home-view");
  const workspace = doc.querySelector("#workspace-view");
  if (!home || !workspace) return null;
  function apply(scroll = true) {
    const route = routeForHash(win.location.hash);
    home.hidden = route !== "home";
    workspace.hidden = route !== "workspace";
    doc.body.dataset.view = route;
    if (scroll) {
      const id = anchor(win.location.hash);
      const target = id && !id.startsWith("course=") ? doc.getElementById(id) : null;
      if (target) target.scrollIntoView?.({ block: "start" });
      else win.scrollTo?.(0, 0);
    }
    return route;
  }
  win.addEventListener("hashchange", () => apply(true));
  apply(false);
  return { apply };
}

if (typeof window !== "undefined") {
  mountViews();
}
