import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  AGENCY_NOTICE,
  DEFAULT_PEER_URL,
  DETERMINISTIC_BADGE,
  PRESETS,
  RUNTIME_ISOLATION_BADGE,
  buildConsentPreviewFromState,
  createLearningMapState,
  detectByokKey,
  fetchPeerLearningMap,
  formatLearningMapJson,
  formatLearningMapMarkdown,
  inspectOrigins,
  mountLearningMap,
  routeBottleneck,
  runPrivacyGuardSelfTest,
} from "../learning-map.js";
import { GUIDED_DEMO } from "../guided-demo.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";

const rootUrl = new URL("../", import.meta.url);
const readText = (rel) => readFile(new URL(rel, rootUrl), "utf8");
const readJson = async (rel) => JSON.parse(await readText(rel));

function collectText(node) {
  if (!node) return "";
  return [node.textContent || "", ...(node.children || []).map(collectText)].join(" ");
}

function makeFakeFetch({ originAManifest, peerManifest, peerCatalog, failPeer = false }) {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    if (String(url).includes("matching-rules.json")) {
      if (failPeer) throw new Error("Simulated peer network offline");
      return { ok: true, status: 200, headers: new Headers({ "access-control-allow-origin": "*" }),
        json: async () => ({ schemaVersion: "open-stack-matching-rules.v1",
          synonyms: [
            { pattern: "難度|太難|壓力|興趣|不想學|不喜歡", flags: "i", expand: "程度落差 差異化 differentiation levels" },
            { pattern: "背不|記不住|隔天就忘|忘記", flags: "i", expand: "單字 記憶 vocabulary" },
            { pattern: "不開口|口說", flags: "i", expand: "口說 不開口 speaking" },
            { pattern: "文法", flags: "i", expand: "文法 寫作 grammar writing" },
          ],
          scoring: { keywordWeight: 2, titleWeight: 3, presetIdWeight: 2, minScore: 1, maxResults: 3 } }) };
    }
    if (String(url).includes("catalog.json")) {
      if (failPeer) throw new Error("Simulated peer network offline");
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "access-control-allow-origin": "*" }),
        json: async () => peerCatalog,
      };
    }
    if (String(url).startsWith("https://") && String(url).endsWith("/agent-manifest.json")) {
      if (failPeer) return { ok: false, status: 503, headers: new Headers(), json: async () => ({}) };
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "access-control-allow-origin": "*" }),
        json: async () => peerManifest,
      };
    }
    return {
      ok: true,
      status: 200,
      headers: new Headers({ "access-control-allow-origin": "*" }),
      json: async () => originAManifest,
    };
  };
  return { fetchImpl, calls };
}

test("preset routing maps grammar to GUIDED_DEMO (86% vs 32%), speaking, feedback, and keyword free-text", () => {
  const grammar = routeBottleneck("", "grammar");
  assert.equal(grammar.presetId, "grammar");
  assert.equal(grammar.routingMode, "preset");
  assert.match(grammar.routingLabel, /no AI was called/i);
  assert.deepEqual(
    grammar.preset.hypotheses.map((h) => h.id),
    GUIDED_DEMO.hypotheses.map((h) => h.id),
  );

  const speaking = routeBottleneck("", "speaking");
  assert.equal(speaking.presetId, "speaking");
  assert.equal(speaking.preset.needId, "students-not-speaking");
  assert.equal(speaking.preset.hypotheses.length, 3);
  assert.match(speaking.routingLabel, /no AI was called/i);

  const feedback = routeBottleneck("", "feedback");
  assert.equal(feedback.presetId, "feedback");
  assert.equal(feedback.preset.needId, "feedback-ignored");
  assert.equal(feedback.preset.hypotheses.length, 3);
  assert.match(feedback.routingLabel, /no AI was called/i);

  const freeSpeak = routeBottleneck("My class is totally silent during pair discussion.");
  assert.equal(freeSpeak.presetId, "speaking");
  assert.equal(freeSpeak.routingMode, "keyword-routed");
  assert.match(freeSpeak.routingLabel, /no AI was called/i);

  const freeFeedback = routeBottleneck("Students ignore my written comments and only look at the grade.");
  assert.equal(freeFeedback.presetId, "feedback");
  assert.equal(freeFeedback.routingMode, "keyword-routed");

  const fallback = routeBottleneck("Something completely unrelated about seating charts.");
  assert.equal(fallback.presetId, null, "unmatched input must not fall into the grammar tree");
  assert.equal(fallback.routingMode, "unmatched");
  assert.match(fallback.routingLabel, /No keyword match/i);
});

test("consent preview uses buildPeerPayloadPreview with default peer URL, 14 micro-modules purpose, and de-identified summary", () => {
  const state = createLearningMapState("", "grammar");
  state.initialNote = "28 students, 45-minute lesson";
  const preview = buildConsentPreviewFromState(state);

  assert.equal(preview.destination, `${DEFAULT_PEER_URL}/`);
  assert.match(preview.purpose, /open materials library \(Open Stack\)/i);
  assert.match(preview.purpose, /source and licence/i);
  assert.equal(preview.payload.schemaVersion, "peer-viewpoint-request.v1");
  assert.equal(preview.payload.summary.teachingSetting, "group");
  assert.match(preview.payload.summary.aggregateEvidence, /example data is not the teacher.s classroom data/);
  assert.match(preview.payload.summary.aggregateEvidence, /Teacher initial note: 28 students/);
  assert.equal(preview.previewText, JSON.stringify(preview.payload, null, 2));

  // Sensitive text in initial note or bottleneck is blocked locally
  state.initialNote = "Email student@school.edu about sk-test-secret-key-123456";
  assert.throws(() => buildConsentPreviewFromState(state), /identifier-like/i);
});

test("decline triggers zero network fetches and shows explicit declined state", async () => {
  const [originAManifest, peerManifest, peerCatalog] = await Promise.all([
    readJson("agent-manifest.json"),
    readJson("peer/agent-manifest.json"),
    readJson("peer/public-catalog.json"),
  ]);
  const { fetchImpl, calls } = makeFakeFetch({ originAManifest, peerManifest, peerCatalog });

  globalThis.document = StubDocument.homepage();
  const root = new StubElement("div");
  const textarea = new StubElement("textarea");
  const cta = new StubElement("button");
  const chip = new StubElement("button");
  chip.dataset.presetId = "grammar";

  const app = mountLearningMap(root, {
    doc: globalThis.document,
    fetchImpl,
    textarea,
    submitBtn: cta,
    presetButtons: [chip],
  });

  chip.dispatch("click");
  assert.equal(app.getState().step, 1);
  assert.match(collectText(root), new RegExp(AGENCY_NOTICE));

  const nextBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("Find ready-made materials"));
  nextBtn.dispatch("click");
  assert.equal(app.getState().step, 2);
  assert.equal(globalThis.document.querySelector(".hero-form").hidden, true, "input block folds away after step 1");

  const declineBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("No, thanks"));
  declineBtn.dispatch("click");

  assert.equal(calls.length, 0, "Decline must make zero network fetches");
  assert.equal(app.getState().declined, true);
  assert.match(collectText(root), /You said no — nothing was sent/i);
  delete globalThis.document;
});

test("approve fetches peer manifest & public catalog, renders 3 cards, and exports Markdown & JSON", async () => {
  const [originAManifest, peerManifest] = await Promise.all([
    readJson("agent-manifest.json"),
    readJson("peer/agent-manifest.json"),
  ]);
  const peerCatalog = { schemaVersion: "open-stack-catalog.v1", entries: [
    { id: "grammar-as-choice", title: "文法不是規則，是選擇", titleEn: "Grammar as a Choice", keywords: "文法 寫作 grammar writing", objective: "Choose forms by meaning.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/grammar-as-choice.md" },
    { id: "vocabulary-retrieval", title: "背不起來的單字，怎麼記", titleEn: "Remembering Vocabulary", keywords: "單字 記憶 vocabulary", objective: "Recall words.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/vocabulary-retrieval.md" },
    { id: "speaking-pair-work", title: "學生不開口怎麼辦", titleEn: "Getting Students Speaking", keywords: "口說 speaking pair", objective: "Speak.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/speaking-pair-work.md" },
  ] };
  const { fetchImpl, calls } = makeFakeFetch({ originAManifest, peerManifest, peerCatalog });

  const downloads = [];
  globalThis.document = StubDocument.homepage();
  const root = new StubElement("div");
  const chip = new StubElement("button");
  chip.dataset.presetId = "grammar";

  const app = mountLearningMap(root, {
    doc: globalThis.document,
    fetchImpl,
    storage: { getItem: () => null },
    download: (filename, content, mimeType) => downloads.push({ filename, content, mimeType }),
    presetButtons: [chip],
  });

  chip.dispatch("click");
  root.querySelectorAll("button").find((b) => b.textContent.includes("Find ready-made materials")).dispatch("click");
  const approveBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("Yes, check the library"));
  approveBtn.dispatch("click");

  // Wait for async fetch completion
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(app.getState().step, 3);
  assert.deepEqual(calls, [
    "https://open-stack.pages.dev/agent-manifest.json",
    "https://open-stack.pages.dev/catalog.json",
    "https://open-stack.pages.dev/matching-rules.json",
  ]);

  const rendered = collectText(root);
  assert.match(rendered, /Card 1 · A ready-made resource/);
  assert.match(rendered, /Grammar as a Choice/);
  assert.match(rendered, /This material is written in Chinese/);
  assert.match(rendered, /Source: Open Educator Web original/);
  assert.doesNotMatch(rendered, /[\u4e00-\u9fff]/, "English results carry no Chinese text");
  assert.match(rendered, /License: CC BY 4\.0/);

  assert.match(rendered, /Card 2 · From our materials library/);

  assert.match(rendered, /Card 3 · Try this next lesson/);
  assert.match(rendered, /No-AI Transfer Check:/);

  root.querySelectorAll("button").find((b) => b.textContent === "Export Markdown").dispatch("click");
  root.querySelectorAll("button").find((b) => b.textContent === "Export JSON").dispatch("click");

  assert.equal(downloads.length, 2);
  assert.equal(downloads[0].mimeType, "text/markdown");
  assert.match(downloads[0].content, /# Open Educator Web — Your next steps/);
  assert.equal(downloads[1].mimeType, "application/json");
  assert.equal(JSON.parse(downloads[1].content).schemaVersion, "oew-learning-map.v1");

  // Pure formatter parity check
  const result = app.getState().result;
  assert.equal(formatLearningMapMarkdown(result), downloads[0].content);
  assert.equal(formatLearningMapJson(result), downloads[1].content);

  delete globalThis.document;
});

test("fetch failure returns honest error state and preserves teacher draft", async () => {
  const [originAManifest, peerManifest, peerCatalog] = await Promise.all([
    readJson("agent-manifest.json"),
    readJson("peer/agent-manifest.json"),
    readJson("peer/public-catalog.json"),
  ]);
  const { fetchImpl } = makeFakeFetch({ originAManifest, peerManifest, peerCatalog, failPeer: true });

  const state = createLearningMapState("Custom bottleneck note", "speaking");
  const preview = buildConsentPreviewFromState(state);
  await assert.rejects(
    () => fetchPeerLearningMap({ peerUrl: DEFAULT_PEER_URL, preview, presetId: "speaking", fetchImpl }),
    /failed|offline/i,
  );

  // DOM flow preserves draft on error
  globalThis.document = StubDocument.homepage();
  const root = new StubElement("div");
  const app = mountLearningMap(root, { doc: globalThis.document, fetchImpl, presetButtons: [] });
  app.startFlow("My pair work goes silent fast.", "speaking");
  root.querySelectorAll("button").find((b) => b.textContent.includes("Find ready-made materials")).dispatch("click");
  root.querySelectorAll("button").find((b) => b.textContent.includes("Yes, check the library")).dispatch("click");
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(app.getState().step, 2, "stays on Step 2 when fetch fails");
  assert.equal(app.getState().bottleneck, "My pair work goes silent fast.", "draft preserved");
  assert.match(collectText(root), /your answers are saved on this device/i);
  delete globalThis.document;
});

test("Trust & Interop Inspector verifies Origin A/B manifests and Privacy Guard blocks student@school.edu + sk- key locally", async () => {
  const [originAManifest, peerManifest, peerCatalog] = await Promise.all([
    readJson("agent-manifest.json"),
    readJson("peer/agent-manifest.json"),
    readJson("peer/public-catalog.json"),
  ]);
  const { fetchImpl, calls } = makeFakeFetch({ originAManifest, peerManifest, peerCatalog });

  const guardRes = runPrivacyGuardSelfTest();
  assert.equal(guardRes.blocked, true);
  assert.equal(guardRes.statusText, "Blocked locally before network fetch");
  assert.equal(guardRes.networkCalled, false);
  assert.equal(calls.length, 0);

  const report = await inspectOrigins({ fetchImpl });
  assert.equal(report.allOk, true);
  assert.equal(report.originA.httpStatus, 200);
  assert.equal(report.originA.accessControlAllowOrigin, "*");
  assert.equal(report.originB.httpStatus, 200);
  assert.equal(report.originB.validation.networkName, "open_educator_peer");

  globalThis.document = StubDocument.homepage();
  const root = new StubElement("div");
  const inspectorRoot = new StubElement("div");
  const app = mountLearningMap(root, {
    doc: globalThis.document,
    fetchImpl,
    presetButtons: [],
    inspectorRoot,
  });

  assert.ok(collectText(inspectorRoot).includes(RUNTIME_ISOLATION_BADGE));
  app.inspector.guardBtn.dispatch("click");
  assert.match(collectText(inspectorRoot), /Blocked locally before network fetch/);
  assert.match(collectText(inspectorRoot), /student@school\.edu/);
  assert.match(collectText(inspectorRoot), /sk-test-secret-key-123456/);
  delete globalThis.document;
});

test("BYOK session detection identifies real key and ignores empty or demo sentinel", () => {
  const mkStore = (entries) => ({ getItem: (k) => (k in entries ? entries[k] : null) });
  assert.equal(detectByokKey(mkStore({})), false);
  assert.equal(detectByokKey(mkStore({ "nsweb-byok-tab-key": "demo" })), false);
  assert.equal(detectByokKey(mkStore({ "nsweb-byok-tab-key": "sk-live-abc" })), true);
  assert.equal(
    detectByokKey(
      mkStore({
        "oew-session-profiles-v1": JSON.stringify({
          selectedId: "p1",
          profiles: [{ id: "p1", key: "otari-session-key" }],
        }),
      }),
    ),
    true,
  );
});

test("homepage contains zero Chinese characters and presets match homepage chips", async () => {
  const html = await readText("index.html");
  const home = html.slice(html.indexOf('id="main"'), html.indexOf('class="site-footer"'));
  assert.doesNotMatch(home, /[\u4e00-\u9fff]/, "homepage must contain no Chinese characters");
  for (const preset of Object.values(PRESETS)) {
    assert.ok(preset.chipLabel.startsWith("My students "), `chip completes the sentence: ${preset.id}`);
    const ending = preset.chipLabel.slice("My students ".length);
    assert.ok(home.includes(`data-preset-id="${preset.id}">${ending}</button>`), `chip missing: ${ending}`);
    if (preset.id !== "grammar")
      assert.ok(preset.bottleneck.startsWith(preset.chipLabel), `clicking the chip fills in its own sentence: ${preset.id}`);
    assert.equal(routeBottleneck(preset.bottleneck).presetId, preset.id, `the filled sentence keeps its topic: ${preset.id}`);
  }
});

test("third card opens the keyless experiment designer from a typed challenge and exports current teacher text", async () => {
  const peerManifest = await readJson("peer/agent-manifest.json");
  const peerCatalog = { schemaVersion: "open-stack-catalog.v1", entries: [
    { id: "grammar-as-choice", title: "文法不是規則，是選擇", titleEn: "Grammar as a Choice", keywords: "文法 寫作 grammar writing", objective: "Choose forms by meaning.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/grammar-as-choice.md" },
    { id: "vocabulary-retrieval", title: "背不起來的單字，怎麼記", titleEn: "Remembering Vocabulary", keywords: "單字 記憶 vocabulary", objective: "Recall words.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/vocabulary-retrieval.md" },
    { id: "speaking-pair-work", title: "學生不開口怎麼辦", titleEn: "Getting Students Speaking", keywords: "口說 speaking pair", objective: "Speak.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/speaking-pair-work.md" },
  ] };
  const { fetchImpl, calls } = makeFakeFetch({ peerManifest, peerCatalog });
  const doc = StubDocument.homepage();
  globalThis.document = doc;
  try {
    const root = new StubElement("div");
    const input = new StubElement("textarea");
    input.value = "My students do not speak in pairs despite time to prepare.";
    const submit = new StubElement("button");
    const downloads = [];
    mountLearningMap(root, { doc, textarea: input, submitBtn: submit, presetButtons: [], fetchImpl,
      storage: { getItem: () => null }, download: (...args) => downloads.push(args) });
    const click = (label) => {
      const b = root.querySelectorAll("button").find(e => e.textContent.includes(label));
      assert.ok(b, label);
      b.dispatch("click");
    };
    submit.dispatch("click");
    const hypotheses = root.querySelectorAll("input").filter(e => e.name === "lm-primary-hypothesis");
    assert.ok(hypotheses.length > 1);
    hypotheses[1].dispatch("change");
    const edited = root.querySelectorAll("textarea")[0];
    edited.value = "Pairs need more time to rehearse";
    edited.dispatch("input");
    click("Find ready-made materials");
    click("Yes, check the library");
    await new Promise(resolve => setTimeout(resolve, 10));
    click("Open experiment designer");
    const fields = root.querySelectorAll("textarea");
    assert.equal(fields.length, 5);
    assert.match(fields[0].value, /Pairs need more time to rehearse/);
    assert.ok(fields.filter((_, i) => i !== 3).every(field => field.value.trim()));
    assert.equal(fields[3].value, "", "The app must not prefill a classroom outcome");
    assert.match(collectText(root), /Rule-based prefill/);
    fields[2].value = "Count turns without a teacher prompt";
    fields[2].dispatch("input");
    click("Download experiment Markdown");
    assert.equal(downloads[0][2], "text/markdown");
    assert.match(downloads[0][1], /Count turns without a teacher prompt/);
    assert.equal(calls.length, 3);
    click("Back to learning map");
    click("Open experiment designer");
    assert.equal(root.querySelectorAll("textarea")[2].value, "Count turns without a teacher prompt");
  } finally { delete globalThis.document; }
});

test("consent card two columns list note separately and librarian returns material link", async () => {
  const peerManifest = await readJson("peer/agent-manifest.json");
  const peerCatalog = { schemaVersion: "open-stack-catalog.v1", entries: [
    { id: "grammar-as-choice", title: "文法不是規則，是選擇", titleEn: "Grammar as a Choice", keywords: "文法 寫作 grammar writing", objective: "Choose forms by meaning.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/grammar-as-choice.md" },
    { id: "vocabulary-retrieval", title: "背不起來的單字，怎麼記", titleEn: "Remembering Vocabulary", keywords: "單字 記憶 vocabulary", objective: "Recall words.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/vocabulary-retrieval.md" },
    { id: "speaking-pair-work", title: "學生不開口怎麼辦", titleEn: "Getting Students Speaking", keywords: "口說 speaking pair", objective: "Speak.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/speaking-pair-work.md" },
  ] };
  const { fetchImpl, calls } = makeFakeFetch({ peerManifest, peerCatalog });
  globalThis.document = StubDocument.homepage();
  try {
    const root = new StubElement("div");
    const app = mountLearningMap(root, { doc: globalThis.document, fetchImpl, presetButtons: [], storage: { getItem: () => null } });
    app.startFlow("我的學生背不起來單字", "vocabulary");
    app.getState().initialNote = "每週小考一次";
    root.querySelectorAll("button").find((b) => b.textContent.includes("Find ready-made materials")).dispatch("click");
    const text = collectText(root);
    assert.match(text, /What will be used to search the materials library/);
    assert.match(text, /load the librarian's matching rules from Open Stack and run them here — your summary is not sent out/);
    assert.doesNotMatch(text, /What will be sent to Open Stack/);
    assert.match(text, /What will not be sent/);
    assert.match(text, /Your note : 每週小考一次/);
    assert.match(text, /Your AI key/);
    assert.equal(calls.length, 0);
    root.querySelectorAll("button").find((b) => b.textContent.includes("Yes, check the library")).dispatch("click");
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(app.getState().step, 3);
    assert.ok(app.getState().result.librarianMaterials.some((m) => m.url === "https://open-stack.pages.dev/materials/vocabulary-retrieval.md"));
    assert.match(collectText(root), /Remembering Vocabulary/);
  } finally { delete globalThis.document; }
});

test("fill-in-the-blank: the page opens on an example, chips fill their own words, typing keeps the whole sentence", () => {
  const doc = StubDocument.homepage();
  globalThis.document = doc;
  try {
    const root = new StubElement("div");
    const input = new StubElement("textarea");
    input.dataset.sentenceStart = "My students";
    input.dataset.examplePreset = "vocabulary";
    const submit = new StubElement("button");
    const chip = new StubElement("button");
    chip.dataset.presetId = "speaking";
    const app = mountLearningMap(root, { doc, textarea: input, submitBtn: submit, presetButtons: [chip],
      fetchImpl: () => assert.fail("no request before consent") });
    assert.equal(input.value, "forget new words by the next day");
    assert.match(collectText(root), /Hide the word list\./);

    chip.dispatch("click");
    assert.equal(input.value, "stay quiet in group work");
    assert.equal(app.getState().bottleneck, "My students stay quiet in group work");
    const steps = new Set();
    for (const { id, nextStep } of app.getState().hypotheses) {
      root.querySelectorAll("input").find((el) => el.value === id).dispatch("change");
      assert.ok(collectText(root).includes(nextStep), `the step follows the chosen cause: ${id}`);
      steps.add(nextStep);
    }
    assert.equal(steps.size, 3);

    input.value = "forget vocabulary by Friday";
    input.dispatch("input");
    assert.equal(app.getState(), null, "old advice is cleared when the sentence changes");
    submit.dispatch("click");
    assert.equal(app.getState().bottleneck, "My students forget vocabulary by Friday");
    assert.equal(input.value, "forget vocabulary by Friday");
  } finally { delete globalThis.document; }
});

test("English readers open the English edition of a library book when Open Stack has one", async () => {
  const peerManifest = await readJson("peer/agent-manifest.json");
  const book = { id: "vocabulary-retrieval", title: "背不起來的單字，怎麼記", titleEn: "Remembering Vocabulary", keywords: "單字 記憶 vocabulary", objective: "Recall words.", source: "Open Educator Web 原創教材", licence: "CC BY 4.0", tier: "Community", url: "materials/vocabulary-retrieval.md" };
  const english = { ...book, urlEn: "materials/en/vocabulary-retrieval.md", sourceEn: "Open Educator Web original" };
  for (const [entry, address, noted] of [
    [english, "https://open-stack.pages.dev/?book=vocabulary-retrieval&lang=en", false],
    [book, "https://open-stack.pages.dev/materials/vocabulary-retrieval.md", true],
  ]) {
    const peerCatalog = { schemaVersion: "open-stack-catalog.v1", entries: [entry] };
    const { fetchImpl } = makeFakeFetch({ peerManifest, peerCatalog });
    const doc = StubDocument.homepage();
    globalThis.document = doc;
    try {
      const root = new StubElement("div");
      const chip = new StubElement("button");
      chip.dataset.presetId = "vocabulary";
      const app = mountLearningMap(root, { doc, fetchImpl, storage: { getItem: () => null }, download: () => {}, presetButtons: [chip] });
      const click = (label) => root.querySelectorAll("button").find((b) => b.textContent.includes(label)).dispatch("click");
      chip.dispatch("click");
      click("Find ready-made materials");
      click("Yes, check the library");
      await new Promise((resolve) => setTimeout(resolve, 10));
      assert.equal(app.getState().step, 3);
      const links = root.querySelectorAll("a").filter((a) => String(a.href).startsWith("https://open-stack.pages.dev/"));
      assert.equal(links.length, 2);
      assert.ok(links.every((a) => a.href === address));
      assert.equal(root.querySelectorAll("p").some((p) => p.textContent === "This material is written in Chinese."), noted);
      assert.ok(formatLearningMapMarkdown(app.getState().result).includes(address));
    } finally {
      delete globalThis.document;
    }
  }
});
