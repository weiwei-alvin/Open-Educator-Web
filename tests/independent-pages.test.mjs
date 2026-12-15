import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pageForLegacyHash, redirectLegacyHash } from "../views.js";

// Multi-page model: each area is its own shareable page with the same
// header/footer nav; nothing stacks every tool onto one page any more.
const PAGES = {
  "index.html": ["bottleneck-input", "learning-map-app", "privacy-line"],
  "academy.html": ["academy", "course-finder", "diagnostic-quiz", "course-reader-app"],
  "knowledge.html": ["disciplines", "knowledge-graph-explorer"],
  "studio.html": ["studio-app"],
  "growth.html": ["portfolio-dashboard", "pathways", "example-case-app", "workspace-tools", "inquiry-editor", "needs-entry"],
  "about.html": ["about", "technical", "trust-inspector-app"],
  "settings.html": ["assistant", "agent-app", "assistant-status"],
};
const NAV = [
  ["index.html", "Home"], ["academy.html", "Academy"], ["knowledge.html", "Knowledge"],
  ["studio.html", "Studio"], ["growth.html", "My Growth"], ["about.html", "About"],
  ["settings.html", "AI Settings"],
];
const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("each area is its own page with shared nav, current-page marker, and only its own sections", async () => {
  const allIds = Object.values(PAGES).flat();
  for (const [file, ids] of Object.entries(PAGES)) {
    const html = await read(file);
    for (const id of ids)
      assert.equal(html.match(new RegExp(`id="${id}"`, "g"))?.length, 1, `${file} #${id} once`);
    for (const id of allIds)
      if (!ids.includes(id))
        assert.ok(!html.includes(`id="${id}"`), `${file} must not stack #${id}`);
    const nav = html.match(/<nav id="siteNav"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(nav, `${file} primary nav`);
    const links = [...nav[1].matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)]
      .map((m) => ({ href: m[1], attrs: m[2], label: m[3].trim() }));
    assert.deepEqual(links.map((l) => [l.href, l.label]), NAV, `${file} nav links`);
    const current = links.filter((l) => l.attrs.includes('aria-current="page"'));
    assert.deepEqual(current.map((l) => l.href), [file], `${file} aria-current`);
    assert.ok(!html.includes('id="home-view"') && !html.includes('id="workspace-view"'),
      `${file} has no single-page view wrappers`);
  }
});

test("My Growth replaces Portfolio in visible copy", async () => {
  for (const file of Object.keys(PAGES)) {
    const visible = (await read(file)).replace(/<script[\s\S]*?<\/script>/g, "");
    assert.doesNotMatch(visible, /Portfolio/, `${file} visible copy`);
  }
  const growth = await read("growth.html");
  assert.match(growth, /My Growth — your professional growth record/);
  assert.match(growth, /not a résumé/);
});

test("legacy single-page hashes redirect to the owning page", () => {
  const cases = {
    "#academy": "academy.html",
    "#find": "academy.html#find",
    "#library": "academy.html#find",
    "#diagnostic": "academy.html#diagnostic",
    "#assessment": "academy.html#diagnostic",
    "#course=backward-design-for-language-teachers":
      "academy.html#course=backward-design-for-language-teachers",
    "#knowledge": "knowledge.html",
    "#studio": "studio.html",
    "#portfolio": "growth.html#portfolio",
    "#example-case": "growth.html#example-case",
    "#pathways": "growth.html#pathways",
    "#inquiry": "growth.html#inquiry",
    "#assistant": "settings.html",
    "#about": "about.html",
  };
  for (const [hash, target] of Object.entries(cases))
    assert.equal(pageForLegacyHash(hash), target, hash);
  for (const hash of ["", "#top", "#how-it-works", "#main", "#not-a-section", "#%", "#constructor", "#course="])
    assert.equal(pageForLegacyHash(hash), null, hash || "(empty)");

  const replaced = [];
  const win = { location: { hash: "#studio", replace: (url) => replaced.push(url) } };
  assert.equal(redirectLegacyHash(win), "studio.html");
  assert.deepEqual(replaced, ["studio.html"]);
  win.location.hash = "#top";
  assert.equal(redirectLegacyHash(win), null);
  assert.deepEqual(replaced, ["studio.html"], "home anchors stay put");
});
