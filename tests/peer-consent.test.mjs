import test from "node:test";
import assert from "node:assert/strict";

import {
  PeerCallSession,
  applyPeerDecision,
  buildPeerPayloadPreview,
  validatePeerResponse,
} from "../peer-consent.js";
import { createPeerViewpoint } from "../peer/peer.js";

const summary = {
  challenge: "Students understand grammar exercises but rarely speak in whole-class discussion.",
  teachingSetting: "group",
  learnerContext: "Junior-high English learners, CEFR A2, 28 students",
  aggregateEvidence: "24 of 28 learners answered grammar multiple-choice items correctly; accurate free-writing use was 32%.",
  confirmedHypothesis: "The jump from explanation to public speaking may not provide enough rehearsal or language support.",
  priorityCompetencyIds: ["d06-instructional-design.scaffolding"],
};

function makePreview(overrides = {}) {
  return buildPeerPayloadPreview({
    destination: "https://peer.example.edu/open-stack",
    purpose: "Request an alternative diagnostic viewpoint and one practice from another teaching context.",
    summary,
    ...overrides,
  });
}

test("payload preview shows the exact allowlisted de-identified payload, destination, and purpose", () => {
  const preview = makePreview();

  assert.equal(preview.destination, "https://peer.example.edu/open-stack");
  assert.match(preview.purpose, /alternative diagnostic viewpoint/i);
  assert.deepEqual(preview.payload, {
    schemaVersion: "peer-viewpoint-request.v1",
    summary,
  });
  assert.equal(preview.previewText, JSON.stringify(preview.payload, null, 2));
  assert.equal(Object.isFrozen(preview.payload), true);
  assert.equal(Object.isFrozen(preview.payload.summary), true);
});

test("payload builder rejects sensitive fields instead of silently forwarding them", () => {
  const sensitiveSummaries = [
    { ...summary, apiKey: "secret" },
    { ...summary, rawEvidence: "verbatim classroom notes" },
    { ...summary, teacherEmail: "teacher@example.com" },
    { ...summary, studentName: "A student" },
    { ...summary, schoolName: "A school" },
    { ...summary, draft: { challenge: "private draft" } },
    { ...summary, savedCycle: { id: "private-cycle" } },
  ];

  for (const sensitiveSummary of sensitiveSummaries) {
    assert.throws(
      () => makePreview({ summary: sensitiveSummary }),
      /sensitive field/i,
    );
  }
});

test("payload builder rejects identifier-like text in otherwise allowed fields", () => {
  assert.throws(
    () => makePreview({ summary: { ...summary, challenge: "Contact teacher@example.com about this class." } }),
    /identifier-like/i,
  );
  assert.throws(
    () => makePreview({ summary: { ...summary, challenge: "Use bearer abcdefghijklmnopqrstuvwxyz for access." } }),
    /identifier-like/i,
  );
});

test("peer call requires fresh consent and consumes it after one attempt", async () => {
  const preview = makePreview();
  const session = new PeerCallSession(preview);
  let calls = 0;
  const send = async (payload) => {
    calls += 1;
    assert.deepEqual(payload, preview.payload);
    return createPeerViewpoint(payload);
  };

  await assert.rejects(() => session.execute(send), /consent/i);
  assert.equal(calls, 0);

  session.grantConsent();
  const result = await session.execute(send);
  assert.equal(result.ok, true);
  assert.equal(calls, 1);

  await assert.rejects(() => session.execute(send), /consent/i);
  assert.equal(calls, 1);
});

test("consent is bound to the exact preview and cannot be reused for a changed payload", async () => {
  const first = new PeerCallSession(makePreview());
  first.grantConsent();

  const changedPreview = makePreview({
    summary: { ...summary, challenge: "A different de-identified challenge." },
  });
  const second = new PeerCallSession(changedPreview);

  await assert.rejects(
    () => second.execute(async () => createPeerViewpoint(changedPreview.payload)),
    /consent/i,
  );
});

test("unavailable peer preserves the draft and returns an actionable next step", async () => {
  const draft = { challenge: summary.challenge, status: "diagnosis-confirmed" };
  const session = new PeerCallSession(makePreview());
  session.grantConsent();

  const result = await session.execute(
    async () => { throw new Error("network unavailable"); },
    { draft },
  );

  assert.equal(result.ok, false);
  assert.equal(result.draft, draft);
  assert.deepEqual(draft, { challenge: summary.challenge, status: "diagnosis-confirmed" });
  assert.match(result.nextStep, /try again|continue without/i);
  assert.match(result.error, /unavailable/i);
});

test("peer response is labelled as an alternative viewpoint with one contextual practice", () => {
  const response = createPeerViewpoint(makePreview().payload);
  const validated = validatePeerResponse(response);

  assert.equal(validated.kind, "alternative-viewpoint");
  assert.equal(typeof validated.alternativeViewpoint, "string");
  assert.ok(validated.alternativeViewpoint.length > 0);
  assert.equal(typeof validated.practice.title, "string");
  assert.equal(typeof validated.practice.description, "string");
  assert.equal(typeof validated.practice.context, "string");
});

test("peer response cannot modify the teacher record or replace the confirmed diagnosis", () => {
  const response = createPeerViewpoint(makePreview().payload);

  for (const forbidden of [
    { recordPatch: { status: "complete" } },
    { confirmedDiagnosis: "Replace the teacher decision" },
    { savedCycle: { id: "other" } },
  ]) {
    assert.throws(
      () => validatePeerResponse({ ...response, ...forbidden }),
      /not allowed|unexpected/i,
    );
  }
});

test("teacher can accept, edit, or ignore the peer viewpoint without changing the confirmed diagnosis", () => {
  const response = validatePeerResponse(createPeerViewpoint(makePreview().payload));

  assert.deepEqual(applyPeerDecision(response, "accept"), {
    status: "accepted",
    viewpoint: response.alternativeViewpoint,
    practice: response.practice,
    modifiesRecord: false,
    replacesConfirmedDiagnosis: false,
  });
  assert.equal(
    applyPeerDecision(response, "edit", "Teacher-edited viewpoint").viewpoint,
    "Teacher-edited viewpoint",
  );
  assert.deepEqual(applyPeerDecision(response, "ignore"), {
    status: "ignored",
    viewpoint: null,
    practice: null,
    modifiesRecord: false,
    replacesConfirmedDiagnosis: false,
  });
});
