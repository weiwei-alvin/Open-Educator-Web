// Legacy single-page anchors -> the page that now owns that section.
// Loaded only by index.html: old deep links (/#academy, /#course=<id>, ...)
// land on the right page instead of a homepage that no longer stacks them.
const LEGACY_PAGES = new Map([
  ["academy", "academy.html"],
  ["find", "academy.html#find"],
  ["library", "academy.html#find"],
  ["diagnostic", "academy.html#diagnostic"],
  ["assessment", "academy.html#diagnostic"],
  ["course-reader", "academy.html#course-reader"],
  ["knowledge", "knowledge.html"],
  ["studio", "studio.html"],
  ["portfolio", "growth.html#portfolio"],
  ["portfolio-tools", "growth.html#workspace-tools"],
  ["pathways", "growth.html#pathways"],
  ["inquiry", "growth.html#inquiry"],
  ["example-case", "growth.html#example-case"],
  ["workspace-tools", "growth.html#workspace-tools"],
  ["community", "growth.html#workspace-tools"],
  ["assistant", "settings.html"],
  ["about", "about.html"],
  ["philosophy", "about.html"],
]);

export function pageForLegacyHash(hash = "") {
  let id;
  try { id = decodeURIComponent(String(hash).replace(/^#/, "")); }
  catch { return null; }
  if (id.startsWith("course=") && id.length > "course=".length) {
    return `academy.html#${id}`;
  }
  return LEGACY_PAGES.get(id) ?? null;
}

export function redirectLegacyHash(win = window) {
  const target = pageForLegacyHash(win.location.hash);
  if (target) win.location.replace(target);
  return target;
}

if (typeof window !== "undefined") {
  redirectLegacyHash();
  window.addEventListener("hashchange", () => redirectLegacyHash());
}
