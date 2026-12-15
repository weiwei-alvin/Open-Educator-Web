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
    if (String(url).includes("public-catalog.json")) {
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
  assert.match(grammar.routingLabel, /24\/28.*86%.*32%/);
  assert.deepEqual(
    grammar.preset.hypotheses.map((h) => h.id),
    GUIDED_DEMO.hypotheses.map((h) => h.id),
  );

  const speaking = routeBottleneck("", "speaking");
  assert.equal(speaking.presetId, "speaking");
  assert.equal(speaking.preset.needId, "students-not-speaking");
  assert.equal(speaking.preset.hypotheses.length, 3);
  assert.match(speaking.routingLabel, /Deterministic/i);

  const feedback = routeBottleneck("", "feedback");
  assert.equal(feedback.presetId, "feedback");
  assert.equal(feedback.preset.needId, "feedback-ignored");
  assert.equal(feedback.preset.hypotheses.length, 3);
  assert.match(feedback.routingLabel, /Deterministic/i);

  const freeSpeak = routeBottleneck("My class is totally silent during pair discussion.");
  assert.equal(freeSpeak.presetId, "speaking");
  assert.equal(freeSpeak.routingMode, "keyword-routed");
  assert.match(freeSpeak.routingLabel, /Keyword-routed.*deterministic/i);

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
  assert.match(preview.purpose, /14 approved micro-modules/i);
  assert.match(preview.purpose, /alternative diagnostic viewpoint/i);
  assert.equal(preview.payload.schemaVersion, "peer-viewpoint-request.v1");
  assert.equal(preview.payload.summary.teachingSetting, "group");
  assert.match(preview.payload.summary.aggregateEvidence, /24 of 28/);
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

  globalThis.document = new StubDocument();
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

  const nextBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("Continue to Peer Consent"));
  nextBtn.dispatch("click");
  assert.equal(app.getState().step, 2);

  const declineBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("Decline"));
  declineBtn.dispatch("click");

  assert.equal(calls.length, 0, "Decline must make zero network fetches");
  assert.equal(app.getState().declined, true);
  assert.match(collectText(root), /Peer request declined — zero network requests were sent/i);
  delete globalThis.document;
});

test("approve fetches peer manifest & public catalog, renders 3 cards, and exports Markdown & JSON", async () => {
  const [originAManifest, peerManifest, peerCatalog] = await Promise.all([
    readJson("agent-manifest.json"),
    readJson("peer/agent-manifest.json"),
    readJson("peer/public-catalog.json"),
  ]);
  const { fetchImpl, calls } = makeFakeFetch({ originAManifest, peerManifest, peerCatalog });

  const downloads = [];
  globalThis.document = new StubDocument();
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
  root.querySelectorAll("button").find((b) => b.textContent.includes("Continue to Peer Consent")).dispatch("click");
  const approveBtn = root.querySelectorAll("button").find((b) => b.textContent.includes("Approve & Build Learning Map"));
  approveBtn.dispatch("click");

  // Wait for async fetch completion
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(app.getState().step, 3);
  assert.deepEqual(calls, [
    "https://open-educator-peer.pages.dev/agent-manifest.json",
    "https://open-educator-peer.pages.dev/public-catalog.json",
  ]);

  const rendered = collectText(root);
  assert.match(rendered, /Card 1 · Core Concept/);
  assert.match(rendered, /Grammar as a Choice, Not a Rule List/);
  assert.match(rendered, /Source: Open Educator Web/);
  assert.match(rendered, /License: CC BY 4\.0/);
  assert.match(rendered, /Estimated Time: 30 min/);

  assert.match(rendered, /Card 2 · Alternative Peer Viewpoint/);
  assert.ok(rendered.includes(DETERMINISTIC_BADGE), "Deterministic badge shown when no BYOK key");

  assert.match(rendered, /Card 3 · Next-Lesson Experiment/);
  assert.match(rendered, /No-AI Transfer Check:/);

  root.querySelectorAll("button").find((b) => b.textContent === "Export Markdown").dispatch("click");
  root.querySelectorAll("button").find((b) => b.textContent === "Export JSON").dispatch("click");

  assert.equal(downloads.length, 2);
  assert.equal(downloads[0].mimeType, "text/markdown");
  assert.match(downloads[0].content, /# Open Educator Web — 60-Second Learning Map/);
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
  globalThis.document = new StubDocument();
  const root = new StubElement("div");
  const app = mountLearningMap(root, { doc: globalThis.document, fetchImpl, presetButtons: [] });
  app.startFlow("My pair work goes silent fast.", "speaking");
  root.querySelectorAll("button").find((b) => b.textContent.includes("Continue to Peer Consent")).dispatch("click");
  root.querySelectorAll("button").find((b) => b.textContent.includes("Approve & Build Learning Map")).dispatch("click");
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(app.getState().step, 2, "stays on Step 2 when fetch fails");
  assert.equal(app.getState().bottleneck, "My pair work goes silent fast.", "draft preserved");
  assert.match(collectText(root), /your draft is preserved locally/i);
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

  globalThis.document = new StubDocument();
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
    assert.ok(home.includes(preset.chipLabel), `chip missing: ${preset.chipLabel}`);
  }
});

test("third card opens the keyless experiment designer from a typed challenge and exports current teacher text", async () => {
  const peerManifest = await readJson("peer/agent-manifest.json");
  const peerCatalog = await readJson("peer/public-catalog.json");
  const { fetchImpl, calls } = makeFakeFetch({ peerManifest, peerCatalog });
  const doc = new StubDocument();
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
    click("Continue to Peer Consent");
    click("Approve & Build");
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
    assert.equal(calls.length, 2);
    click("Back to learning map");
    click("Open experiment designer");
    assert.equal(root.querySelectorAll("textarea")[2].value, "Count turns without a teacher prompt");
  } finally { delete globalThis.document; }
});
