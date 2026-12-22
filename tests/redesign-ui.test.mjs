import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("Modern Academic shell: tokens, fonts, page nav, 60-second hero", async () => {
  const page = await read("index.html");
  for (const needle of [
    "design/system/tokens.css", "site.css", "Source+Serif+4", "Noto+Serif+TC",
    "Source+Sans+3", "Noto+Sans+TC", "IBM+Plex+Mono",
    "Stuck in class? Tell us where, and try one small step in your next lesson.",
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

test("hero: 60-second learning map prompt, CTA, 4 preset chips, and scroll padding", async () => {
  const page = await read("index.html");
  const hero = page.slice(page.indexOf('class="hero"'), page.indexOf('class="site-footer"'));
  for (const needle of [
    "Stuck in class? Tell us where, and try one small step in your next lesson.",
    "For teachers without a training budget: tell us where your class is stuck, and get one clear next step to try in your next lesson. Free, no sign-up.",
    "e.g., My students pass grammar multiple-choice tests, but can't use the target grammar in free writing...",
    "Build my free learning map",
    "They pass the grammar test, but can't use it in writing",
    "Free · no sign-up needed",
    "My students cannot remember vocabulary",
    "My students won't speak in pair work",
    "My feedback changes nothing",
    'id="learning-map-app"',
    'id="privacy-line"',
  ]) assert.ok(hero.includes(needle), needle);
  assert.equal((hero.match(/data-preset-id="/g) || []).length, 4, "four preset chips");
  const css = await read("site.css");
  assert.match(css, /scroll-padding-top:112px/);
  assert.match(css, /scroll-margin-top:112px/);
});

test("engineering proof lives on About, not homepage", async () => {
  const home = await read("index.html");
  for (const banned of ["Trust & Interop", "Origin A", "Origin B", "Open Agentic Web", "BYOK", "Cross-Origin", "peer node"])
    assert.ok(!home.includes(banned), `${banned} not on homepage`);
  assert.ok(home.includes("Privacy check: passed"), "plain privacy line on homepage");
  const about = await read("about.html");
  for (const needle of ['id="technical"', 'id="trust-inspector-app"', "Origin A", "Origin B", "open-educator-peer.pages.dev"])
    assert.ok(about.includes(needle), needle);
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
