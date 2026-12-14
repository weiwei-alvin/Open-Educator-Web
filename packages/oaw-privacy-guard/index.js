// oaw-privacy-guard — zero-dependency standalone ES module for blocking
// PII, credentials, and sensitive fields locally before cross-origin peer calls.
// Kept in behavioral parity with peer-consent.js (verified by tests/privacy-guard-package.test.mjs).

export const SENSITIVE_KEY_FRAGMENTS = Object.freeze([
  "apikey",
  "accesstoken",
  "authorization",
  "password",
  "secret",
  "teachername",
  "teacheremail",
  "teacherid",
  "studentname",
  "studentemail",
  "studentid",
  "schoolname",
  "schoolid",
  "classname",
  "classid",
  "rawevidence",
  "draft",
  "savedcycle",
  "recordpatch",
]);

export const IDENTIFIER_TEXT_PATTERNS = Object.freeze([
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /\bbearer\s+[A-Za-z0-9._~+/=-]{12,}\b/i,
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\bapi[_ -]?key\s*[:=]\s*\S+/i,
]);

function normalizeKey(key) {
  return String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function assertNoSensitiveFields(value, path = "input") {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoSensitiveFields(item, `${path}[${index}]`));
    return;
  }
  if (!value || typeof value !== "object") return;

  for (const [key, nested] of Object.entries(value)) {
    const normalized = normalizeKey(key);
    if (SENSITIVE_KEY_FRAGMENTS.some((fragment) => normalized.includes(fragment))) {
      throw new TypeError(`Sensitive field is not allowed in a peer payload: ${path}.${key}`);
    }
    assertNoSensitiveFields(nested, `${path}.${key}`);
  }
}

export function assertNoIdentifierText(value, path = "input") {
  if (typeof value === "string") {
    if (IDENTIFIER_TEXT_PATTERNS.some((pattern) => pattern.test(value))) {
      throw new TypeError(`Identifier-like text is not allowed in a peer payload: ${path}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoIdentifierText(item, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      assertNoIdentifierText(nested, `${path}.${key}`);
    }
  }
}

export function validatePeerDestination(destination) {
  if (typeof destination !== "string" || destination.trim().length === 0) {
    throw new TypeError("destination must be a non-empty string.");
  }
  const text = destination.trim();
  if (text.length > 500) {
    throw new TypeError("destination must be at most 500 characters.");
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new TypeError("destination must be a valid URL.");
  }

  const isLocalhost = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalhost)) {
    throw new TypeError("destination must use HTTPS, except for localhost development.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new TypeError("destination must not contain credentials, a query string, or a fragment.");
  }
  return url.toString();
}

export function guardPeerPayload(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Peer payload input must be an object.");
  }
  assertNoSensitiveFields(input);
  assertNoIdentifierText(input);
  if (input.destination !== undefined) {
    validatePeerDestination(input.destination);
  }
  return input;
}

export function checkPeerPayload(input) {
  try {
    guardPeerPayload(input);
    return { ok: true, blocked: false, reason: null };
  } catch (error) {
    return {
      ok: false,
      blocked: true,
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}
