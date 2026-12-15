// 60-second Learning Map (homepage) + Trust & Interop Inspector.
// Pure logic exported for Node unit tests; DOM mount runs on the homepage.
import { GUIDED_DEMO } from "./guided-demo.js";
import { NEEDS } from "./needs-entry.js";
import { buildPeerPayloadPreview, validatePeerResponse } from "./peer-consent.js";
import { PEER } from "./peer-transport.js";
import { createPeerViewpoint } from "./peer/peer.js";
import { downloadText, el } from "./local-store.js";
import { experimentPrefill, renderExperimentDesigner, requestExperimentSuggestion } from "./experiment-designer.js";

export const DEFAULT_PEER_URL = PEER;
export const PEER_PURPOSE_TEXT =
  "Fetch the peer public catalog (14 approved micro-modules) and request one alternative diagnostic viewpoint using only the de-identified summary below.";
export const AGENCY_NOTICE = "AI does not decide for you.";
export const DETERMINISTIC_BADGE = "Deterministic Peer Protocol Demo (No API Key Required)";
export const BYOK_BADGE = "BYOK Session Key Detected · Deterministic Peer Protocol Preview";
export const RUNTIME_ISOLATION_BADGE =
  "Peer network executes in Caller Browser Runtime · API keys never sent to Peer origin";

const speakingNeed = NEEDS.find((n) => n.id === "students-not-speaking") || {
  id: "students-not-speaking",
  label: "My students won't speak",
  detail: "Silence in pair work, or the same few voices every time.",
};

const feedbackNeed = NEEDS.find((n) => n.id === "feedback-ignored") || {
  id: "feedback-ignored",
  label: "My feedback changes nothing",
  detail: "Learners check the grade and move on without revising.",
};

export const PRESETS = {
  grammar: {
    id: "grammar",
    needId: "grammar-not-transferring",
    shortTitle: "Grammar transfer to free writing",
    chipLabel: "They pass the grammar test, but can't use it in writing",
    badge: "No API key needed · Full Cross-Origin Demo",
    sourceLabel:
      "Preset case (GUIDED_DEMO) · Illustrative aggregate evidence: 24/28 (86%) multiple-choice accuracy vs. 32% free-writing accuracy.",
    bottleneck:
      "My students pass grammar multiple-choice tests (24/28, 86%), but accurate use of the target grammar drops to 32% in free writing.",
    learnerContext: GUIDED_DEMO.context,
    teachingSetting: "group",
    aggregateEvidence:
      "24 of 28 learners (86%) answered target-grammar multiple-choice items correctly; accurate use in 15-minute free writing was 32% of attempted structures; only 9 of 28 attempted the target structure more than once.",
    evidenceHighlights: [
      "24/28 learners (86%) answered grammar multiple-choice items correctly.",
      "32% accurate use of attempted target structures in 15-minute free writing.",
      "9/28 attempted the target structure more than once; most avoided it.",
    ],
    hypotheses: GUIDED_DEMO.hypotheses.map((h) => ({
      id: h.id,
      statement: h.statement,
      supportingEvidence: [...h.supportingEvidence],
      opposingEvidence: [...h.opposingEvidence],
      competencyIds: [...h.competencyIds],
      testMethod: h.testMethod,
    })),
    matchedModuleId: "micro-language-expertise-jazzing-up-grammar",
    domainId: "d01-linguistic-knowledge",
    keywords: [
      "grammar", "writing", "write", "multiple-choice", "multiple choice",
      "test", "tense", "verb", "sentence", "transfer", "accuracy", "form",
    ],
    experiment: {
      title: "Guided sentence-combining with a removable writing frame",
      steps: [
        "Replace one 5-minute multiple-choice exercise with guided sentence-combining using the target grammar.",
        "Offer a removable two-sentence frame during a 10-minute free-writing task so learners plan content and form together.",
        "Collect one short exit paragraph and tally both attempt rate and accurate-use rate.",
      ],
      noAiTransferCheck:
        "Compare baseline (24/28 = 86% multiple-choice vs. 32% free writing) against next-lesson attempt rate and accurate-use rate on a fresh prompt with the frame removed — no AI needed.",
    },
  },
  speaking: {
    id: "speaking",
    needId: speakingNeed.id,
    shortTitle: "Silent pair work & speaking participation",
    chipLabel: "My students won't speak in pair work",
    badge: "",
    sourceLabel:
      "Preset case (derived from NEEDS: students-not-speaking) · Deterministic classroom hypotheses — edit to match your class.",
    bottleneck: `My students won't speak in pair work — ${speakingNeed.detail}`,
    learnerContext: "Language group class where pair and group speaking stalls or relies on a few vocal learners.",
    teachingSetting: "group",
    aggregateEvidence:
      "In a 10-minute pair speaking task, most pairs go quiet within two minutes or revert to L1 while the same few learners speak during whole-class reporting.",
    evidenceHighlights: [
      "Pairs stall or fall silent after the first exchange.",
      "The same few voices carry whole-class turns.",
      "Deterministic scaffold derived from NEEDS (students-not-speaking).",
    ],
    hypotheses: [
      {
        id: "speaking-participation-structure",
        statement:
          "Pair tasks lack clear turn-taking roles and a real information gap, so learners can finish or stay silent without needing to speak.",
        supportingEvidence: [
          "Silence sets in quickly when pairs share identical prompts with no role accountability.",
        ],
        opposingEvidence: [
          "Some learners may still stay quiet even with assigned roles if the language load is too high.",
        ],
        competencyIds: [
          "d11-classroom-management.participation-structures",
          "d06-instructional-design.task-design",
        ],
        testMethod:
          "Assign Speaker A / Listener-Summarizer B roles with a 2-minute switch and tally active target-language pairs.",
      },
      {
        id: "speaking-rehearsal-support",
        statement:
          "Learners lack silent formulation time and optional sentence starters before speaking, so processing load and hesitation suppress oral output.",
        supportingEvidence: [
          "Immediate cold-start speaking demands planning ideas and language simultaneously.",
        ],
        opposingEvidence: [
          "Fluent learners may not need starters, while task motivation could be the larger factor.",
        ],
        competencyIds: [
          "d06-instructional-design.scaffolding",
          "d02-second-language-acquisition.input-interaction-output",
        ],
        testMethod:
          "Add 30 seconds of silent keyword jotting plus two optional starters, then compare speaking duration with the previous lesson.",
      },
      {
        id: "speaking-low-risk-reporting",
        statement:
          "Anticipating public whole-class correction raises speaking anxiety, causing learners to avoid rehearsing aloud with partners.",
        supportingEvidence: [
          "Only the same few confident learners volunteer when whole-class sharing is open-ended.",
        ],
        opposingEvidence: [
          "Quiet pairs may be unsure about task instructions rather than anxious about whole-class sharing.",
        ],
        competencyIds: [
          "d11-classroom-management.classroom-management",
          "d07-language-teaching-methodology.questioning",
        ],
        testMethod:
          "Let pairs rehearse one shared summary line before nominating any report and note whether quieter pairs participate.",
      },
    ],
    matchedModuleId: "micro-classroom-interaction-collaborative-classroom",
    domainId: "d11-classroom-management",
    keywords: [
      "speak", "speaking", "talk", "talking", "silent", "silence", "pair",
      "group", "quiet", "oral", "discussion", "participate", "participation", "voice",
    ],
    experiment: {
      title: "Role-assigned pair work with 30-second silent rehearsal",
      steps: [
        "Give 30 seconds of silent note-taking plus two optional sentence starters before pair work begins.",
        "Assign explicit Speaker A and Listener-Summarizer B roles with a timed 2-minute switch.",
        "Have pairs rehearse one shared takeaway before inviting whole-class reporting.",
      ],
      noAiTransferCheck:
        "Count how many pairs sustain target-language turns for two full minutes without teacher prompting, then remove sentence starters on a fresh prompt in the next lesson — no AI needed.",
    },
  },
  feedback: {
    id: "feedback",
    needId: feedbackNeed.id,
    shortTitle: "Actionable feedback & learner revision",
    chipLabel: "My feedback changes nothing",
    badge: "",
    sourceLabel:
      "Preset case (derived from NEEDS: feedback-ignored) · Deterministic classroom hypotheses — edit to match your class.",
    bottleneck: `My feedback changes nothing — ${feedbackNeed.detail}`,
    learnerContext: "Language group class where marked assignments and written comments are returned to learners.",
    teachingSetting: "group",
    aggregateEvidence:
      "Learners check the final grade when work is returned, rarely act on written margin comments, and repeat the same error patterns on the next assignment.",
    evidenceHighlights: [
      "Learners look at the grade and move on without revising.",
      "Recurring error patterns persist across consecutive tasks.",
      "Deterministic scaffold derived from NEEDS (feedback-ignored).",
    ],
    hypotheses: [
      {
        id: "feedback-no-revision-window",
        statement:
          "Feedback arrives at the end of a graded task with no dedicated in-class revision window, so learners have no immediate use for the comments.",
        supportingEvidence: [
          "When work is already closed and graded, learners treat comments as retrospective rather than actionable.",
        ],
        opposingEvidence: [
          "Learners may also misunderstand the comments even when revision time is provided.",
        ],
        competencyIds: [
          "d10-assessment-and-feedback.feedback",
          "d10-assessment-and-feedback.formative-assessment",
        ],
        testMethod:
          "Reserve 8 minutes of class time to revise two targeted sentences before recording a final score.",
      },
      {
        id: "feedback-too-many-targets",
        statement:
          "Comments flag too many errors at once or stay too general, so learners cannot identify one concrete next action.",
        supportingEvidence: [
          "Dense corrections overload learners and rarely translate into self-correction on the next draft.",
        ],
        opposingEvidence: [
          "Higher-proficiency learners might prefer broader feedback across multiple areas.",
        ],
        competencyIds: [
          "d10-assessment-and-feedback.feedback",
          "d06-instructional-design.scaffolding",
        ],
        testMethod:
          "Limit written feedback to one priority pattern with one action prompt and track accurate revisions.",
      },
      {
        id: "feedback-grade-overshadows-comment",
        statement:
          "Displaying a numerical score alongside comments draws learner attention to the grade instead of the diagnostic next step.",
        supportingEvidence: [
          "Learners check the number first and skip reading explanatory comments.",
        ],
        opposingEvidence: [
          "Some learners check grades due to school reporting pressure rather than indifference to comments.",
        ],
        competencyIds: [
          "d10-assessment-and-feedback.assessment-alignment",
          "d03-learning-sciences.motivation-affect",
        ],
        testMethod:
          "Return comment-only drafts for one lesson cycle and release grades after learners log one concrete revision.",
      },
    ],
    matchedModuleId: "micro-assessment-evidence-feedback-that-works",
    domainId: "d10-assessment-and-feedback",
    keywords: [
      "feedback", "grade", "grades", "mark", "marked", "revise", "revision",
      "comment", "comments", "correct", "correction", "rubric", "assess", "assessment",
    ],
    experiment: {
      title: "One-target comment-only feedback with 8-minute in-class revision",
      steps: [
        "Return drafts with one prioritized, actionable comment and hold the numerical grade until after revision.",
        "Build an 8-minute in-class revision window for learners to rewrite two target sentences.",
        "Ask learners to underline the exact change made before submitting the revision.",
      ],
      noAiTransferCheck:
        "Tally how many learners produce an accurate targeted revision in class and check whether the same error drops on the next ungraded draft — no AI needed.",
    },
  },
};

export const PRESET_ORDER = ["grammar", "speaking", "feedback"];

export function routeBottleneck(rawText = "", explicitPresetId = null) {
  const trimmed = String(rawText || "").trim();
  if (explicitPresetId && Object.hasOwn(PRESETS, explicitPresetId)) {
    const preset = PRESETS[explicitPresetId];
    return {
      presetId: preset.id,
      routingMode: "preset",
      routingLabel: preset.sourceLabel,
      bottleneck: trimmed || preset.bottleneck,
      preset,
    };
  }

  const lower = trimmed.toLowerCase();
  let bestId = "grammar";
  let bestScore = 0;
  for (const id of PRESET_ORDER) {
    const preset = PRESETS[id];
    let score = 0;
    for (const kw of preset.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  const preset = PRESETS[bestId];
  const routingLabel = bestScore > 0
    ? `Keyword-routed to nearest open preset (${preset.shortTitle}) — deterministic local matching (no LLM called). Edit any hypothesis below to fit your class.`
    : `No exact keyword match; using the open grammar-transfer preset as a deterministic starting scaffold (no LLM called). Edit any hypothesis below to fit your class.`;

  return {
    presetId: preset.id,
    routingMode: "keyword-routed",
    routingLabel,
    bottleneck: trimmed || preset.bottleneck,
    preset,
  };
}

export function createLearningMapState(rawText = "", explicitPresetId = null) {
  const routed = routeBottleneck(rawText, explicitPresetId);
  const hypotheses = routed.preset.hypotheses.map((h) => ({ ...h }));
  return {
    step: 1,
    presetId: routed.presetId,
    routingMode: routed.routingMode,
    routingLabel: routed.routingLabel,
    bottleneck: routed.bottleneck,
    evidenceHighlights: [...routed.preset.evidenceHighlights],
    hypotheses,
    selectedHypothesisId: hypotheses[0].id,
    editedHypothesisText: hypotheses[0].statement,
    initialNote: "",
    peerUrl: DEFAULT_PEER_URL,
    declined: false,
    error: "",
    result: null,
  };
}

export function buildConsentPreviewFromState(state) {
  const preset = PRESETS[state.presetId] || PRESETS.grammar;
  const selected = state.hypotheses.find((h) => h.id === state.selectedHypothesisId) || state.hypotheses[0];
  const hypothesisText = String(state.editedHypothesisText || selected?.statement || "").trim();
  const note = String(state.initialNote || "").trim();
  const aggregateEvidence = note
    ? `${preset.aggregateEvidence} Teacher initial note: ${note}`
    : preset.aggregateEvidence;

  return buildPeerPayloadPreview({
    destination: state.peerUrl,
    purpose: PEER_PURPOSE_TEXT,
    summary: {
      challenge: String(state.bottleneck || preset.bottleneck).trim(),
      teachingSetting: preset.teachingSetting,
      learnerContext: preset.learnerContext,
      aggregateEvidence,
      confirmedHypothesis: hypothesisText,
      priorityCompetencyIds: (selected?.competencyIds || []).slice(0, 4),
    },
  });
}

export function detectByokKey(storage = null) {
  const store = storage || (typeof sessionStorage !== "undefined" ? sessionStorage : null);
  if (!store) return false;
  try {
    const tabKey = String(store.getItem("nsweb-byok-tab-key") || "").trim();
    if (tabKey && tabKey !== "demo") return true;
    const looseKey = String(store.getItem("nsweb-byok-key") || "").trim();
    if (looseKey && looseKey !== "demo") return true;
    const rawProfiles = store.getItem("oew-session-profiles-v1");
    if (rawProfiles) {
      const parsed = JSON.parse(rawProfiles);
      const selected = parsed?.profiles?.find((p) => p.id === parsed.selectedId);
      const key = String(selected?.key || "").trim();
      if (key && key !== "demo") return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function matchApprovedMicroModule(catalog, preset) {
  const entries = Array.isArray(catalog?.entries) ? catalog.entries : [];
  const approved = entries.filter(
    (entry) => entry && entry.kind === "micro-module" && entry.status === "approved",
  );
  if (!approved.length) return null;
  return (
    approved.find((entry) => entry.id === preset.matchedModuleId) ||
    approved.find((entry) => entry.domainId === preset.domainId) ||
    approved[0]
  );
}

export function buildAlternativeViewpoint(previewPayload, presetId, { hasByokKey = false } = {}) {
  let raw;
  if (presetId === "speaking") {
    raw = {
      kind: "alternative-viewpoint",
      alternativeViewpoint:
        "Another possibility is that silence in pair work reflects a missing information gap or unclear turn roles rather than low motivation — adding a brief silent think-write step and concrete speaker/listener roles tests whether structure unlocks talk.",
      practice: {
        title: "Think-write, role-switch pair talk",
        description:
          "Give 30 seconds to jot two keywords, assign Speaker A and Summarizer B roles with a 2-minute switch, and let pairs rehearse one line before any whole-class sharing.",
        context: "Group language classes where pair work stalls or the same few voices dominate.",
      },
    };
  } else if (presetId === "feedback") {
    raw = {
      kind: "alternative-viewpoint",
      alternativeViewpoint:
        "Another possibility is that learners ignore written comments because grades close the task and too many edits compete for attention — shifting to one prioritized comment plus an in-class revision window tests whether timing and scope are the bottleneck.",
      practice: {
        title: "One-target comment-first revision",
        description:
          "Return drafts with a single actionable comment, hold the numerical grade until after an 8-minute in-class revision, and have learners underline their change.",
        context: "Language classes where marked work is glanced at for the score without revision.",
      },
    };
  } else {
    raw = createPeerViewpoint(previewPayload);
  }
  const validated = validatePeerResponse(raw);
  return {
    ...validated,
    modeBadge: hasByokKey ? BYOK_BADGE : DETERMINISTIC_BADGE,
    hasByokKey: Boolean(hasByokKey),
  };
}

export function validateManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return { valid: false, reason: "Manifest is not a JSON object." };
  }
  const hasBrand = typeof manifest.brand === "string" && manifest.brand.trim().length > 0;
  const networks = Array.isArray(manifest.networks) ? manifest.networks : [];
  const hasNetwork = networks.length > 0 && typeof networks[0]?.name === "string" && typeof networks[0]?.front_man === "string";
  const hasTools = Array.isArray(manifest.actions?.agentTools);
  const hasPolicy = typeof manifest.peer_policy?.mode === "string";
  if (!hasBrand || !hasNetwork || !hasTools || !hasPolicy) {
    return { valid: false, reason: "Missing required manifest fields (brand, networks, actions.agentTools, peer_policy.mode)." };
  }
  return {
    valid: true,
    brand: manifest.brand,
    networkName: networks[0].name,
    frontMan: networks[0].front_man,
    toolCount: manifest.actions.agentTools.length,
    peerPolicyMode: manifest.peer_policy.mode,
    allowedPeers: Array.isArray(manifest.allowed_peers) ? [...manifest.allowed_peers] : [],
  };
}

export async function fetchPeerLearningMap({
  peerUrl = DEFAULT_PEER_URL,
  preview,
  presetId = "grammar",
  hasByokKey = false,
  fetchImpl = globalThis.fetch,
}) {
  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch API is not available in this environment.");
  }
  const base = String(peerUrl).replace(/\/+$/, "");
  const manifestUrl = `${base}/agent-manifest.json`;
  const catalogUrl = `${base}/public-catalog.json`;

  const [manifestRes, catalogRes] = await Promise.all([
    fetchImpl(manifestUrl, { mode: "cors" }),
    fetchImpl(catalogUrl, { mode: "cors" }),
  ]);

  if (!manifestRes?.ok) {
    throw new Error(`Peer manifest request failed (HTTP ${manifestRes?.status ?? "error"}) at ${manifestUrl}`);
  }
  if (!catalogRes?.ok) {
    throw new Error(`Peer public catalog request failed (HTTP ${catalogRes?.status ?? "error"}) at ${catalogUrl}`);
  }

  const [manifest, catalog] = await Promise.all([manifestRes.json(), catalogRes.json()]);
  const manifestCheck = validateManifest(manifest);
  if (!manifestCheck.valid) {
    throw new Error(`Peer manifest invalid: ${manifestCheck.reason}`);
  }

  const preset = PRESETS[presetId] || PRESETS.grammar;
  const coreConcept = matchApprovedMicroModule(catalog, preset);
  if (!coreConcept) {
    throw new Error("Peer public catalog contained no approved micro-modules.");
  }

  const viewpoint = buildAlternativeViewpoint(preview.payload, preset.id, { hasByokKey });

  return {
    generatedAt: new Date().toISOString(),
    peerOrigin: base,
    manifestUrl,
    catalogUrl,
    peerManifest: manifestCheck,
    approvedMicroModuleCount: catalog?.counts?.approvedMicroModules ??
      (catalog?.entries || []).filter((e) => e.kind === "micro-module" && e.status === "approved").length,
    presetId: preset.id,
    bottleneck: preview.payload.summary.challenge,
    chosenHypothesis: preview.payload.summary.confirmedHypothesis || "",
    cards: {
      coreConcept: {
        id: coreConcept.id,
        title: coreConcept.title,
        domainId: coreConcept.domainId,
        competencyIds: coreConcept.competencyIds || [],
        estimatedMinutes: coreConcept.estimatedMinutes,
        status: coreConcept.status,
        source: coreConcept.source || {},
        license: coreConcept.license || {},
      },
      alternativeViewpoint: viewpoint,
      experiment: {
        ...preset.experiment,
      },
    },
  };
}

export function formatLearningMapMarkdown(result) {
  const { coreConcept, alternativeViewpoint, experiment } = result.cards;
  const lines = [
    "# Open Educator Web — 60-Second Learning Map",
    "",
    `- Generated: ${result.generatedAt}`,
    `- Peer Origin: ${result.peerOrigin} (${result.peerManifest.brand} / ${result.peerManifest.networkName})`,
    `- Notice: ${AGENCY_NOTICE}`,
    "",
    "## Classroom Bottleneck",
    result.bottleneck,
    "",
    "## Teacher-Chosen Hypothesis",
    result.chosenHypothesis,
    "",
    "## 1. Core Concept (Approved Micro-Module)",
    `- Title: ${coreConcept.title}`,
    `- Module ID: ${coreConcept.id}`,
    `- Source: ${coreConcept.source?.publisher || "Open Educator Web"} (${coreConcept.source?.url || ""})`,
    `- License: ${coreConcept.license?.name || coreConcept.license?.status || "Approved OEW content"}`,
    `- Estimated Time: ${coreConcept.estimatedMinutes} min`,
    "",
    "## 2. Alternative Peer Viewpoint",
    `- Mode: ${alternativeViewpoint.modeBadge}`,
    `- Viewpoint: ${alternativeViewpoint.alternativeViewpoint}`,
    `- Contextual Practice: ${alternativeViewpoint.practice.title} — ${alternativeViewpoint.practice.description}`,
    `- Context: ${alternativeViewpoint.practice.context}`,
    "",
    "## 3. Next-Lesson Experiment & No-AI Transfer Check",
    `- Experiment: ${experiment.title}`,
    ...experiment.steps.map((step, i) => `${i + 1}. ${step}`),
    `- No-AI Transfer Check: ${experiment.noAiTransferCheck}`,
    "",
  ];
  return lines.join("\n");
}

export function formatLearningMapJson(result) {
  return JSON.stringify(
    {
      schemaVersion: "oew-learning-map.v1",
      agencyNotice: AGENCY_NOTICE,
      ...result,
    },
    null,
    2,
  );
}

export async function inspectSingleOrigin(label, manifestUrl, fetchImpl = globalThis.fetch) {
  try {
    const res = await fetchImpl(manifestUrl, { mode: "cors" });
    const status = res?.status ?? 0;
    const ok = Boolean(res?.ok);
    const acao = res?.headers?.get?.("access-control-allow-origin") || null;
    let validation = { valid: false, reason: `HTTP ${status}` };
    if (ok) {
      const json = await res.json();
      validation = validateManifest(json);
    }
    return {
      label,
      url: manifestUrl,
      ok: ok && validation.valid,
      httpStatus: status,
      accessControlAllowOrigin: acao,
      validation,
    };
  } catch (error) {
    return {
      label,
      url: manifestUrl,
      ok: false,
      httpStatus: null,
      accessControlAllowOrigin: null,
      validation: { valid: false, reason: error instanceof Error ? error.message : String(error) },
    };
  }
}

export async function inspectOrigins({
  originAUrl = "./agent-manifest.json",
  peerUrl = DEFAULT_PEER_URL,
  fetchImpl = globalThis.fetch,
} = {}) {
  const peerBase = String(peerUrl || DEFAULT_PEER_URL).replace(/\/+$/, "");
  const originBUrl = `${peerBase}/agent-manifest.json`;
  const [originA, originB] = await Promise.all([
    inspectSingleOrigin("Origin A (Teacher Workspace)", originAUrl, fetchImpl),
    inspectSingleOrigin("Origin B (Open Peer Node)", originBUrl, fetchImpl),
  ]);
  return {
    checkedAt: new Date().toISOString(),
    originA,
    originB,
    allOk: originA.ok && originB.ok,
  };
}

export function runPrivacyGuardSelfTest(destination = DEFAULT_PEER_URL) {
  const unsafeInput = {
    destination,
    purpose: PEER_PURPOSE_TEXT,
    summary: {
      challenge: "Contact student@school.edu using sk-test-secret-key-123456 for classroom notes.",
      teachingSetting: "group",
      learnerContext: "Junior-high English class",
      aggregateEvidence: "Synthetic test payload with email and secret key.",
    },
  };
  try {
    buildPeerPayloadPreview(unsafeInput);
    return {
      blocked: false,
      statusText: "Unexpected: payload was not blocked",
      reason: "",
      networkCalled: false,
    };
  } catch (error) {
    return {
      blocked: true,
      statusText: "Blocked locally before network fetch",
      reason: error instanceof Error ? error.message : String(error),
      testedTokens: ["student@school.edu", "sk-test-secret-key-123456"],
      networkCalled: false,
    };
  }
}

export function mountTrustInspector(root, {
  getPeerUrl = () => DEFAULT_PEER_URL,
  originAUrl = "./agent-manifest.json",
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!root) return null;
  root.replaceChildren();

  const details = el("details", "trust-inspector");
  const summary = el("summary", "trust-inspector-summary");
  const summaryTitle = el("span", "trust-summary-title", "Trust & Interop Inspector");
  const summaryLive = el("span", "trust-summary-live", "Open to verify Origin A & B manifests and Privacy Guard");
  summary.append(summaryTitle, summaryLive);

  const body = el("div", "trust-inspector-body");
  const badge = el("p", "trust-isolation-badge", RUNTIME_ISOLATION_BADGE);

  const actions = el("div", "workspace-actions");
  const checkBtn = el("button", "btn", "Re-check Origin A & B manifests");
  checkBtn.type = "button";
  const guardBtn = el("button", "btn", "Test Privacy Guard");
  guardBtn.type = "button";
  actions.append(checkBtn, guardBtn);

  const manifestOut = el("div", "trust-manifest-results");
  manifestOut.setAttribute("aria-live", "polite");

  const guardOut = el("div", "trust-guard-log");
  guardOut.setAttribute("aria-live", "polite");

  body.append(badge, actions, manifestOut, guardOut);
  details.append(summary, body);
  root.append(details);

  let checkedOnce = false;

  async function runCheck() {
    checkedOnce = true;
    summaryLive.textContent = "Checking Origin A & B manifests…";
    manifestOut.replaceChildren(el("p", "muted", "Fetching Origin A and Origin B agent-manifest.json…"));
    const report = await inspectOrigins({
      originAUrl,
      peerUrl: getPeerUrl(),
      fetchImpl,
    });

    summaryLive.textContent = report.allOk
      ? `Verified · Origin A (HTTP ${report.originA.httpStatus}) & Origin B (HTTP ${report.originB.httpStatus})`
      : `Partial / offline · Origin A: ${report.originA.httpStatus ?? "err"} · Origin B: ${report.originB.httpStatus ?? "err"}`;

    const grid = el("div", "trust-origin-grid");
    for (const item of [report.originA, report.originB]) {
      const card = el("article", "trust-origin-card");
      card.append(
        el("h4", "", item.label),
        el("p", "small muted", item.url),
        el("p", "", `HTTP Status: ${item.httpStatus !== null ? item.httpStatus : "Network error"}`),
        el(
          "p",
          "",
          `Access-Control-Allow-Origin: ${item.accessControlAllowOrigin ?? "Not exposed to JS (same-origin or CORS-restricted header)"}`,
        ),
        el(
          "p",
          item.ok ? "trust-status-ok" : "trust-status-fail",
          item.ok
            ? `Manifest valid · ${item.validation.brand} (${item.validation.networkName}, ${item.validation.toolCount} tools, peer_policy: ${item.validation.peerPolicyMode})`
            : `Manifest check failed · ${item.validation.reason}`,
        ),
      );
      grid.append(card);
    }
    manifestOut.replaceChildren(grid);
    return report;
  }

  function runGuardTest() {
    const res = runPrivacyGuardSelfTest(getPeerUrl());
    const box = el("div", res.blocked ? "trust-guard-pass" : "trust-guard-fail");
    box.append(
      el("p", "decision-status", res.statusText),
      el("p", "small", `Tested payload with student@school.edu and sk-test-secret-key-123456 → ${res.reason}`),
    );
    guardOut.replaceChildren(box);
    return res;
  }

  details.addEventListener("toggle", () => {
    if (details.open && !checkedOnce) {
      runCheck();
    }
  });
  checkBtn.addEventListener("click", () => {
    runCheck();
  });
  guardBtn.addEventListener("click", () => {
    runGuardTest();
  });

  return { details, checkBtn, guardBtn, runCheck, runGuardTest };
}

export function mountLearningMap(root, {
  doc = globalThis.document,
  fetchImpl = globalThis.fetch,
  storage = null,
  download = downloadText,
  originAUrl = "./agent-manifest.json",
  textarea = null,
  submitBtn = null,
  presetButtons = null,
  inspectorRoot = null,
  makeExperimentSuggestion = async (input, signal) => {
    const { AssistantMount } = await import("./site.js");
    return requestExperimentSuggestion(AssistantMount.engine, input, signal);
  },
} = {}) {
  if (!root) return null;

  const inputEl = textarea || doc?.getElementById?.("bottleneck-input") || null;
  const ctaBtn = submitBtn || doc?.getElementById?.("build-map-btn") || null;
  const chipEls = presetButtons || (typeof window !== "undefined" && doc?.querySelectorAll ? [...doc.querySelectorAll("[data-preset-id]")] : []);
  const trustMount = inspectorRoot || doc?.getElementById?.("trust-inspector-app") || null;

  let state = null;
  let busy = false;
  let experimentDraft = null;
  let experimentOpen = false;
  let experimentEntry = null;

  const flowContainer = el("div", "learning-map-flow");
  root.replaceChildren(flowContainer);

  const inspector = trustMount
    ? mountTrustInspector(trustMount, {
        getPeerUrl: () => state?.peerUrl || DEFAULT_PEER_URL,
        originAUrl,
        fetchImpl,
      })
    : null;

  function startFlow(rawText, presetId = null) {
    experimentDraft?.request?.abort();
    experimentOpen = false;
    experimentDraft = null;
    state = createLearningMapState(rawText, presetId);
    if (inputEl && !String(inputEl.value || "").trim()) {
      inputEl.value = state.bottleneck;
    }
    render();
    flowContainer.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function renderStepBar() {
    const bar = el("ol", "workspace-steps");
    const labels = [
      "1. Teacher Diagnosis",
      "2. Consent Card (Origin A → Origin B)",
      "3. 60-Second Learning Map",
    ];
    labels.forEach((label, idx) => {
      const li = el("li", state.step === idx + 1 ? "is-current" : "", label);
      bar.append(li);
    });
    return bar;
  }

  function renderStep1() {
    const card = el("section", "workspace-card lm-step-card");
    card.append(
      el("p", "workspace-eyebrow", "Step 1 of 3 · Teacher ownership"),
      el("h2", "", "Review your classroom bottleneck & choose a hypothesis"),
      el("p", "lm-routing-label", state.routingLabel),
      el("p", "lm-agency-notice", AGENCY_NOTICE),
    );

    const bottleneckBox = el("div", "lm-bottleneck-box");
    bottleneckBox.append(
      el("strong", "", "Classroom bottleneck: "),
      el("span", "", state.bottleneck),
    );
    card.append(bottleneckBox);

    if (state.evidenceHighlights.length) {
      const evList = el("ul", "lm-evidence-list");
      for (const item of state.evidenceHighlights) {
        evList.append(el("li", "", item));
      }
      card.append(el("h3", "", "Evidence snapshot"), evList);
    }

    const hypHeading = el("h3", "", "Select and edit one working hypothesis");
    card.append(hypHeading);

    const hypList = el("div", "lm-hypothesis-list");
    for (const hyp of state.hypotheses) {
      const item = el("div", "hypothesis-card");
      const label = el("label", "primary-choice");
      const radio = el("input");
      radio.type = "radio";
      radio.name = "lm-primary-hypothesis";
      radio.value = hyp.id;
      radio.checked = state.selectedHypothesisId === hyp.id;
      radio.addEventListener("change", () => {
        state.selectedHypothesisId = hyp.id;
        state.editedHypothesisText = hyp.statement;
        render();
      });
      label.append(radio, el("span", "", hyp.statement));
      item.append(label);
      if (hyp.competencyIds?.length) {
        item.append(el("p", "small muted", `Focus skills: ${hyp.competencyIds.join(", ")}`));
      }
      hypList.append(item);
    }
    card.append(hypList);

    const editLabel = el("label", "lm-field-label", "Refine your chosen hypothesis (your wording)");
    const editArea = el("textarea");
    editArea.rows = 3;
    editArea.value = state.editedHypothesisText;
    editArea.addEventListener("input", () => {
      state.editedHypothesisText = editArea.value;
    });
    card.append(editLabel, editArea);

    const noteLabel = el("label", "lm-field-label", "Initial classroom note (optional — de-identified only, no names or keys)");
    const noteArea = el("textarea");
    noteArea.rows = 2;
    noteArea.placeholder = "e.g., 28 learners, 45-minute lesson, no tech in classroom";
    noteArea.value = state.initialNote;
    noteArea.addEventListener("input", () => {
      state.initialNote = noteArea.value;
    });
    card.append(noteLabel, noteArea);

    const actions = el("div", "workspace-actions");
    const nextBtn = el("button", "btn btn-primary", "Continue to Peer Consent Card →");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      state.declined = false;
      state.error = "";
      state.step = 2;
      render();
    });
    actions.append(nextBtn);
    card.append(actions);
    return card;
  }

  function renderStep2() {
    const card = el("section", "workspace-card lm-step-card");
    card.append(
      el("p", "workspace-eyebrow", "Step 2 of 3 · Cross-Origin Consent Card"),
      el("h2", "", "Inspect & approve what leaves Origin A"),
      el("p", "", PEER_PURPOSE_TEXT),
    );

    const urlLabel = el("label", "lm-field-label", "Replaceable Open Peer Node URL (Origin B)");
    const urlInput = el("input");
    urlInput.type = "text";
    urlInput.value = state.peerUrl;
    urlInput.addEventListener("change", () => {
      state.peerUrl = urlInput.value.trim();
      render();
    });
    urlInput.addEventListener("input", () => {
      state.peerUrl = urlInput.value.trim();
    });
    card.append(urlLabel, urlInput);

    let preview = null;
    let guardError = "";
    try {
      preview = buildConsentPreviewFromState(state);
    } catch (err) {
      guardError = err instanceof Error ? err.message : String(err);
    }

    if (guardError) {
      const blocked = el("div", "blocked-note");
      blocked.append(
        el("p", "decision-status", "Blocked locally before network fetch"),
        el("p", "", guardError),
      );
      card.append(blocked);
    } else {
      card.append(
        el("p", "small muted", `Exact de-identified JSON preview for ${preview.destination}:`),
        el("pre", "peer-preview", preview.previewText),
      );
    }

    if (state.declined) {
      const declinedBox = el("div", "notice");
      declinedBox.append(
        el("p", "decision-status", "Peer request declined — zero network requests were sent."),
        el("p", "", "Your bottleneck, hypothesis, and notes stay on this device only. You can revise Step 1 or approve later."),
      );
      card.append(declinedBox);
    }

    if (state.error) {
      const errBox = el("div", "blocked-note");
      errBox.append(
        el("p", "decision-status", "Peer fetch unavailable — your draft is preserved locally."),
        el("p", "", state.error),
      );
      card.append(errBox);
    }

    const actions = el("div", "workspace-actions");
    const backBtn = el("button", "btn", "← Back to Step 1");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.step = 1;
      render();
    });

    const declineBtn = el("button", "btn", "Decline (zero fetch)");
    declineBtn.type = "button";
    declineBtn.addEventListener("click", () => {
      state.declined = true;
      state.error = "";
      render();
    });

    const approveBtn = el("button", "btn btn-primary", busy ? "Fetching peer resources…" : "Approve & Build Learning Map");
    approveBtn.type = "button";
    approveBtn.disabled = busy || Boolean(guardError);
    approveBtn.addEventListener("click", async () => {
      if (busy) return;
      let latestPreview;
      try {
        latestPreview = buildConsentPreviewFromState(state);
      } catch (err) {
        state.error = `Blocked locally before network fetch: ${err instanceof Error ? err.message : String(err)}`;
        render();
        return;
      }
      busy = true;
      state.declined = false;
      state.error = "";
      render();
      try {
        const result = await fetchPeerLearningMap({
          peerUrl: state.peerUrl,
          preview: latestPreview,
          presetId: state.presetId,
          hasByokKey: detectByokKey(storage),
          fetchImpl,
        });
        state.result = result;
        experimentDraft?.request?.abort();
        experimentDraft = null;
        state.step = 3;
      } catch (err) {
        state.error = err instanceof Error ? err.message : String(err);
      } finally {
        busy = false;
        render();
      }
    });

    actions.append(backBtn, declineBtn, approveBtn);
    card.append(actions);
    return card;
  }

  function renderStep3() {
    const result = state.result;
    const { coreConcept, alternativeViewpoint, experiment } = result.cards;
    const section = el("section", "workspace-card lm-step-card");
    section.append(
      el("p", "workspace-eyebrow", `Step 3 of 3 · Pull from ${result.peerOrigin}`),
      el("h2", "", "Your 60-Second Learning Map"),
      el("p", "small muted", `Verified ${result.peerManifest.brand} (${result.approvedMicroModuleCount} approved micro-modules in public catalog). ${AGENCY_NOTICE}`),
    );

    const grid = el("div", "grid-3 lm-cards-grid");

    // Card 1: Core Concept
    const card1 = el("article", "panel lm-result-card");
    const openLink = el("a", "btn", "Open micro-module in Academy");
    openLink.href = `academy.html#course=${coreConcept.id}`;
    card1.append(
      el("p", "workspace-eyebrow", "Card 1 · Core Concept"),
      el("h3", "", coreConcept.title),
      el("p", "small", `Source: ${coreConcept.source?.publisher || "Open Educator Web"}`),
      el("p", "small", `License: ${coreConcept.license?.name || coreConcept.license?.status || "Approved"}`),
      el("p", "small", `Estimated Time: ${coreConcept.estimatedMinutes} min`),
      openLink,
    );

    // Card 2: Alternative Peer Viewpoint
    const card2 = el("article", "panel lm-result-card");
    card2.append(
      el("p", "workspace-eyebrow", "Card 2 · Alternative Peer Viewpoint"),
      el("p", "tag tag-example", alternativeViewpoint.modeBadge),
      el("p", "", alternativeViewpoint.alternativeViewpoint),
      el("h4", "", `Contextual Practice: ${alternativeViewpoint.practice.title}`),
      el("p", "small", alternativeViewpoint.practice.description),
      el("p", "small muted", `Context: ${alternativeViewpoint.practice.context}`),
    );

    // Card 3: Next-Lesson Experiment & No-AI Transfer Check
    const card3 = el("article", "panel lm-result-card");
    const stepList = el("ol", "lm-experiment-steps");
    for (const s of experiment.steps) {
      stepList.append(el("li", "", s));
    }
    card3.append(
      el("p", "workspace-eyebrow", "Card 3 · Next-Lesson Experiment"),
      el("h3", "", experiment.title),
      stepList,
      el("p", "lm-transfer-check", `No-AI Transfer Check: ${experiment.noAiTransferCheck}`),
    );

    const openExperiment = el("button", "btn btn-primary", "Open experiment designer");
    openExperiment.type = "button";
    openExperiment.addEventListener("click", () => {
      experimentDraft ||= { values: experimentPrefill(state), challenge: state.bottleneck, edited: new Set() };
      experimentOpen = true;
      render();
    });
    card3.append(openExperiment);
    experimentEntry = openExperiment;

    grid.append(card1, card2, card3);
    section.append(grid);

    const actions = el("div", "workspace-actions");
    const mdBtn = el("button", "btn btn-primary", "Export Markdown");
    mdBtn.type = "button";
    mdBtn.addEventListener("click", () => {
      download(`oew-learning-map-${result.presetId}.md`, formatLearningMapMarkdown(result), "text/markdown");
    });

    const jsonBtn = el("button", "btn", "Export JSON");
    jsonBtn.type = "button";
    jsonBtn.addEventListener("click", () => {
      download(`oew-learning-map-${result.presetId}.json`, formatLearningMapJson(result), "application/json");
    });

    const editBtn = el("button", "btn", "← Revise Hypothesis or Peer URL");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => {
      state.step = 1;
      render();
    });

    actions.append(mdBtn, jsonBtn, editBtn);
    section.append(actions);
    return section;
  }

  function render() {
    flowContainer.replaceChildren();
    if (!state) return;
    if (experimentOpen && experimentDraft) {
      const view = renderExperimentDesigner(experimentDraft, {
        download,
        byok: detectByokKey(storage),
        makeSuggestion: makeExperimentSuggestion,
        back: () => {
          experimentOpen = false;
          render();
          experimentEntry?.focus?.();
        },
      });
      flowContainer.append(view.section);
      view.heading.focus?.();
      return;
    }
    flowContainer.append(renderStepBar());
    if (state.step === 1) flowContainer.append(renderStep1());
    else if (state.step === 2) flowContainer.append(renderStep2());
    else if (state.step === 3 && state.result) flowContainer.append(renderStep3());
  }

  if (ctaBtn) {
    ctaBtn.addEventListener("click", (event) => {
      event?.preventDefault?.();
      startFlow(inputEl?.value || "", null);
    });
  }

  for (const chip of chipEls) {
    chip.addEventListener("click", () => {
      const presetId = chip.dataset?.presetId || chip.getAttribute?.("data-preset-id");
      const preset = PRESETS[presetId];
      if (inputEl && preset) {
        inputEl.value = preset.bottleneck;
      }
      startFlow(preset?.bottleneck || "", presetId);
    });
  }

  return {
    startFlow,
    getState: () => state,
    inspector,
  };
}

if (typeof window !== "undefined") {
  const root = document.getElementById("learning-map-app");
  if (root) {
    mountLearningMap(root);
  }
}
