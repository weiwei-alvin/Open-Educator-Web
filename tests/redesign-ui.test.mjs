import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("Modern Academic shell: tokens, fonts, page nav, 60-second hero", async () => {
  const page = await read("index.html");
  for (const needle of [
    "design/system/tokens.css", "site.css", "Source+Serif+4", "Noto+Serif+TC",
    "Source+Sans+3", "Noto+Sans+TC", "IBM+Plex+Mono",
    "Stuck in class? Get a free, evidence-based learning map in 60 seconds.",
    "Empowering every educator to become a better educator.",
    "Build my free learning map",
    'id="menuBtn"', 'aria-controls="siteNav"', 'class="skip"',
    'src="learning-map.js"',
  ]) assert.ok(page.includes(needle), needle);

  const navMatch = page.match(/<nav id="siteNav"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(navMatch, "primary nav present");
  const navLinks = [...navMatch[1].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
    .map((m) => ({ href: m[1], label: m[2].trim() }));
  assert.deepEqual(navLinks, [
    { href: "index.html", label: "Home" },
    { href: "academy.html", label: "Academy" },
    { href: "knowledge.html", label: "Knowledge" },
    { href: "studio.html", label: "Studio" },
    { href: "growth.html", label: "My Growth" },
    { href: "about.html", label: "About" },
    { href: "settings.html", label: "AI Settings" },
  ]);
});

test("assistant rethemed to brand pine, no default blue remains", async () => {
  const css = await read("assistant.css");
  assert.doesNotMatch(css, /#2563eb/i);
  assert.match(css, /--ns-primary: #244d40/);
  const site = await read("site.css");
  assert.doesNotMatch(site, /#[0-9a-f]{6}/i, "site.css uses semantic tokens only");
  assert.match(site, /prefers-reduced-motion/);
  assert.match(site, /max-width:760px/);
});

test("existing functionality anchors preserved on their pages", async () => {
  const owners = {
    "example-case-app": "growth.html", "workspace-tools": "growth.html",
    "knowledge-graph-explorer": "knowledge.html",
    "assistant-status": "settings.html", "agent-app": "settings.html",
    "course-finder": "academy.html", "diagnostic-quiz": "academy.html",
    "course-reader-app": "academy.html", "studio-app": "studio.html",
    "portfolio-dashboard": "growth.html",
  };
  for (const [id, file] of Object.entries(owners))
    assert.ok((await read(file)).includes(`id="${id}"`), `${id} on ${file}`);
  const settings = await read("settings.html");
  for (const slot of ["header", "chat", "agents", "settings"])
    assert.ok(settings.includes(`data-ns-slot="${slot}"`), slot);
});

test("hero: 60-second learning map prompt, CTA, 3 preset chips, and scroll padding", async () => {
  const page = await read("index.html");
  const hero = page.slice(page.indexOf('class="hero"'), page.indexOf('id="how-it-works"'));
  for (const needle of [
    "Stuck in class? Get a free, evidence-based learning map in 60 seconds.",
    "Built for educators without a PD budget. Describe one classroom bottleneck, keep full ownership of your teaching decision, and pull open peer resources across the Open Agentic Web—no account or paywall.",
    "e.g., My students pass grammar multiple-choice tests, but can't use the target grammar in free writing...",
    "Build my free learning map",
    "They pass the grammar test, but can't use it in writing",
    "No API key needed · Full Cross-Origin Demo",
    "My students won't speak in pair work",
    "My feedback changes nothing",
    'id="learning-map-app"',
    'id="trust-inspector-app"',
  ]) assert.ok(hero.includes(needle), needle);
  assert.equal((hero.match(/data-preset-id="/g) || []).length, 3, "three preset chips");
  const css = await read("site.css");
  assert.match(css, /scroll-padding-top:112px/);
  assert.match(css, /scroll-margin-top:112px/);
});

test("explainer band: Origin A teacher workspace & privacy guard / Origin B replaceable peer node", async () => {
  const page = await read("index.html");
  const home = page.slice(page.indexOf('id="main"'), page.indexOf('class="site-footer"'));
  const explainer = home.slice(home.indexOf('id="how-it-works"'));
  for (const needle of [
    "Origin A",
    "Teacher Workspace",
    "Privacy Guard",
    "Origin B",
    "Replaceable Open Peer Node",
    "open-educator-web.pages.dev",
    "open-educator-peer.pages.dev",
  ]) assert.ok(explainer.includes(needle), needle);
  assert.doesNotMatch(home, /[\u4e00-\u9fff]/, "no Chinese text on homepage");
});

test("needs-entry and case-of-week modules remain intact", async () => {
  const { PURPOSES } = await import("../needs-entry.js");
  assert.deepEqual(PURPOSES.map((p) => p.id), ["solve", "deepen", "design", "reflect"]);
  assert.deepEqual(PURPOSES[0].targets, ["pathways", "assessment", "assistant"]);
  assert.ok(PURPOSES[1].targets.includes("find") && PURPOSES[1].targets.includes("diagnostic"));

  const { CASES_OF_THE_WEEK, currentCase } = await import("../case-of-week.js");
  assert.equal(CASES_OF_THE_WEEK.length, 1, "only the real example case, none invented");
  const c = currentCase();
  assert.equal(c.number, "01");
  assert.deepEqual(c.metrics.map((m) => m.value), ["86%", "32%"]);
  assert.equal(c.question, "What would you change in your next lesson?");
  assert.deepEqual(c.cta, { label: "Work through the case", href: "growth.html#example-case" });
});
