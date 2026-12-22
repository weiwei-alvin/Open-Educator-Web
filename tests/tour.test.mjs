import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ZH } from "../i18n.js";

test("the introduction opens only on request and every line has a Chinese version", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const tour = html.match(/<dialog class="tour"[\s\S]*?<\/dialog>/)[0];
  assert.doesNotMatch(tour.match(/<dialog[^>]*>/)[0], /\sopen/);
  assert.equal(tour.match(/class="tour-scene"/g).length, 4);
  const lines = [...tour.matchAll(/>([^<]*[A-Za-z][^<]*)</g)].map((m) => m[1].trim());
  assert.ok(lines.length > 15);
  assert.deepEqual(lines.filter((line) => !Object.hasOwn(ZH, line)), []);
});
