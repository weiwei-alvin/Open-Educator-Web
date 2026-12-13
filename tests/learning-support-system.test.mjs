import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const data = JSON.parse(
  await readFile(new URL("learning-support-system.json", root), "utf8"),
);

const expectedIds = [
  "diagnostic-system",
  "learning-navigator",
  "resource-navigator",
  "ai-learning-tutor",
  "teaching-design-studio",
  "assessment-and-feedback",
  "professional-portfolio",
  "professional-learning-community",
];
const allowedStatus = new Set(["implemented", "partial", "planned"]);

test("System 04 defines exactly the eight support mechanisms in order", () => {
  assert.equal(data.system, "System 04");
  assert.equal(data.question, "我們怎麼幫助老師學？");
  assert.deepEqual(
    data.mechanisms.map((m) => m.id),
    expectedIds,
  );
  assert.deepEqual(
    data.mechanisms.map((m) => m.order),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
});

test("each mechanism has complete fields and honest status", () => {
  for (const m of data.mechanisms) {
    assert.ok(m.titleZh && m.titleEn, `${m.id} titles`);
    assert.ok(m.learnerProblem.length > 10, `${m.id} learnerProblem`);
    for (const field of [
      "functions",
      "inputs",
      "outputs",
      "existingAssets",
      "guardrails",
      "successIndicators",
    ]) {
      assert.ok(
        Array.isArray(m[field]) && m[field].length >= 2,
        `${m.id} ${field}`,
      );
    }
    for (const a of m.existingAssets) {
      assert.ok(a.asset && a.role, `${m.id} asset mapping`);
    }
    assert.ok(allowedStatus.has(m.status), `${m.id} status value`);
    assert.ok(m.statusNote.length > 10, `${m.id} statusNote`);
    if (m.status !== "implemented") {
      assert.match(m.statusNote, /未|待|尚/, `${m.id} gap stated honestly`);
    }
  }
});

test("status summary matches mechanism statuses", () => {
  for (const status of allowedStatus) {
    assert.deepEqual(
      data.statusSummary[status],
      data.mechanisms.filter((m) => m.status === status).map((m) => m.id),
    );
  }
});

test("AI is a support layer with seven roles, not the core product", () => {
  const ai = data.aiPositioning;
  assert.match(ai.doctrine, /不是 OEW 的核心產品/);
  assert.match(ai.doctrine, /支援層/);
  assert.deepEqual(
    ai.roles.map((r) => r.id),
    [
      "ai-researcher",
      "ai-tutor",
      "ai-learning-coach",
      "ai-teaching-coach",
      "ai-practice-partner",
      "ai-assessor",
      "ai-knowledge-assistant",
    ],
  );
  const knownAgents = new Set([
    "growth_companion",
    "challenge_diagnoser",
    "learning_path_designer",
    "reflection_partner",
  ]);
  for (const role of ai.roles) {
    assert.ok(role.functions.length >= 2, role.id);
    assert.ok(role.journeyStages.length >= 1, role.id);
    assert.ok(role.gap.length > 5, role.id);
    assert.ok(allowedStatus.has(role.status), role.id);
    for (const agent of role.existingAgents) {
      assert.ok(knownAgents.has(agent), `${role.id} agent ${agent}`);
    }
  }
  const guardrails = ai.guardrails.join(" ");
  assert.match(guardrails, /AI 高分不證明專業能力/);
  assert.match(guardrails, /真實教學證據/);
  assert.match(guardrails, /合格觀察者/);
  assert.match(ai.scaffoldFading.goal, /依賴逐漸降低/);
  assert.match(ai.scaffoldFading.independenceMetric, /獨立遷移/);
  assert.ok(ai.scaffoldFading.fadingStages.length >= 4);
});

test("doctrine and guardrails hold OEW理念", () => {
  assert.match(data.doctrine, /核心功能，而不是附加功能/);
  const text = JSON.stringify(data);
  for (const phrase of ["不排名", "教師自主", "去識別化", "API key"]) {
    assert.ok(text.includes(phrase), phrase);
  }
  assert.ok(data.sequencing.mvp.length >= 2);
  assert.ok(data.sequencing.postMvp.length >= 2);
});

test("System 04 navigation, evidence, consent, privacy, and fallback are explicit", () => {
  const contract = data.navigationAndEvidenceContract;
  assert.ok(contract, "operational System 04 contract exists");
  assert.ok(contract.navigation.sharedNonAiCapabilities.length >= 4);
  assert.ok(contract.navigation.aiStepRequirements.length >= 4);
  assert.match(contract.navigation.fallback, /preserve the draft/i);
  assert.match(contract.navigation.pendingResourcePolicy, /never formal recommendations/i);
  assert.equal(contract.diagnosis.maxHypotheses, 3);
  assert.ok(contract.diagnosis.requiredPerHypothesis.includes("falsifiable test method"));
  assert.ok(contract.diagnosis.limits.some((rule) => /No causal conclusion/.test(rule)));
  assert.match(contract.feedback.aiAssessment, /human-scored samples/i);
  assert.match(contract.feedback.peerResponse, /teacher chooses/i);
  assert.match(contract.privacyAndPermissions.peerCall, /fresh consent bound to that exact payload/i);
  assert.ok(contract.privacyAndPermissions.peerPayloadDenylist.includes("API keys"));
  assert.match(contract.privacyAndPermissions.cancellation, /no transmission and no automatic retry/i);
  assert.match(contract.privacyAndPermissions.cancellation, /After dispatch.*delivery uncertain.*fresh consent/i);
  assert.ok(contract.acceptance.length >= 6);
});
