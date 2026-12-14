import assert from "node:assert/strict";
import test from "node:test";
import { buildPeerPayloadPreview } from "../peer-consent.js";
import {
  checkPeerPayload,
  guardPeerPayload,
  validatePeerDestination,
} from "../packages/oaw-privacy-guard/index.js";

const VALID_INPUT = {
  destination: "https://open-educator-peer.pages.dev",
  purpose: "Fetch public catalog and request one alternative teaching viewpoint.",
  summary: {
    challenge: "Learners pass grammar multiple-choice items but struggle in free writing.",
    teachingSetting: "group",
    learnerContext: "Junior-high English, CEFR A2, 28 students",
    aggregateEvidence: "24 of 28 (86%) multiple-choice correct; 32% accurate use in free writing.",
  },
};

test("oaw-privacy-guard allows clean de-identified payload", () => {
  assert.equal(checkPeerPayload(VALID_INPUT).ok, true);
  assert.equal(guardPeerPayload(VALID_INPUT), VALID_INPUT);
  assert.equal(validatePeerDestination("https://open-educator-peer.pages.dev"), "https://open-educator-peer.pages.dev/");
  assert.doesNotThrow(() => buildPeerPayloadPreview(VALID_INPUT));
});

test("oaw-privacy-guard blocks email, bearer token, sk- key, and api_key locally", () => {
  const blockedTexts = [
    "Contact student@school.edu for notes.",
    "Authorization header: Bearer abcdefghijklmnopqrstuvwxyz1234",
    "Key leaked: sk-test-secret-key-123456",
    "Use api_key=my-live-key-value here",
  ];

  for (const text of blockedTexts) {
    const payload = {
      ...VALID_INPUT,
      summary: { ...VALID_INPUT.summary, challenge: text },
    };
    const check = checkPeerPayload(payload);
    assert.equal(check.ok, false, text);
    assert.equal(check.blocked, true, text);
    assert.match(check.reason, /identifier-like/i, text);
    assert.throws(() => guardPeerPayload(payload), /identifier-like/i, text);
    // Parity check with peer-consent.js
    assert.throws(() => buildPeerPayloadPreview(payload), /identifier-like/i, text);
  }
});

test("oaw-privacy-guard matches peer-consent.js sensitive field and destination blocking", () => {
  const sensitivePayloads = [
    { ...VALID_INPUT, summary: { ...VALID_INPUT.summary, apiKey: "abc" } },
    { ...VALID_INPUT, summary: { ...VALID_INPUT.summary, studentName: "Alice" } },
    { ...VALID_INPUT, summary: { ...VALID_INPUT.summary, teacherEmail: "t@example.org" } },
    { ...VALID_INPUT, summary: { ...VALID_INPUT.summary, schoolName: "Central High" } },
    { ...VALID_INPUT, summary: { ...VALID_INPUT.summary, rawEvidence: "raw text" } },
  ];

  for (const payload of sensitivePayloads) {
    assert.throws(() => guardPeerPayload(payload), /sensitive field/i);
    assert.throws(() => buildPeerPayloadPreview(payload), /sensitive field/i);
  }

  for (const badDest of [
    "http://open-educator-peer.pages.dev",
    "https://open-educator-peer.pages.dev/?leak=1",
    "https://user:pass@open-educator-peer.pages.dev/",
  ]) {
    const payload = { ...VALID_INPUT, destination: badDest };
    assert.throws(() => guardPeerPayload(payload), TypeError);
    assert.throws(() => buildPeerPayloadPreview(payload), TypeError);
  }
});
