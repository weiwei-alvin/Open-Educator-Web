export const GROWTH_CYCLE_SCHEMA_VERSION = "1.0.0";
export const DEFAULT_FRAMEWORK_VERSION = "0.1.0";
export const DEFAULT_STORAGE_KEY = "oew-growth-cycles";

const SENSITIVE_KEYS = new Set([
  "apikey",
  "accesstoken",
  "authtoken",
  "authorization",
  "bearer",
  "classid",
  "classname",
  "credential",
  "credentials",
  "password",
  "privatekey",
  "schoolid",
  "schoolname",
  "secret",
  "studentid",
  "studentids",
  "studentname",
  "studentnames",
  "teacheremail",
  "teacherid",
  "teachername",
  "token",
]);

function normalizeKey(key) {
  return String(key).replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function redactSensitiveString(value) {
  return value
    .replace(/\bsk-[A-Za-z0-9_-]{8,}\b/g, "[redacted]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi, "Bearer [redacted]");
}

export function sanitizeGrowthCycle(value) {
  if (Array.isArray(value)) return value.map((item) => sanitizeGrowthCycle(item));
  if (typeof value === "string") return redactSensitiveString(value);
  if (!value || typeof value !== "object") return value;

  const sanitized = {};
  for (const [key, item] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(normalizeKey(key))) continue;
    sanitized[key] = sanitizeGrowthCycle(item);
  }
  return sanitized;
}

function frameworkVersionOf(cycle) {
  return (
    cycle?.frameworkVersion ||
    cycle?.growthCycle?.frameworkVersion ||
    cycle?.diagnosis?.frameworkVersion ||
    DEFAULT_FRAMEWORK_VERSION
  );
}

function cycleIdOf(cycle) {
  return cycle?.id || cycle?.growthCycle?.id || null;
}

function asText(value) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => asText(item)).filter(Boolean).join("\n");
  }
  if (typeof value === "object") {
    if (typeof value.statement === "string") return value.statement;
    if (typeof value.summary === "string") return value.summary;
    if (typeof value.title === "string" && typeof value.summary !== "string") return value.title;
    return Object.entries(value)
      .map(([key, item]) => {
        const text = asText(item);
        return text ? `${key}: ${text}` : "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function bulletList(value) {
  const items = Array.isArray(value) ? value : [value];
  return items
    .map((item) => asText(item))
    .filter(Boolean)
    .map((item) => `- ${item.replace(/\n/g, "\n  ")}`)
    .join("\n");
}

function section(title, body) {
  return body ? `## ${title}\n\n${body}\n` : "";
}

function evidenceText(cycle, phase) {
  if (phase === "baseline") {
    if (cycle.evidenceSummary || cycle.baselineEvidence) {
      return asText(cycle.evidenceSummary || cycle.baselineEvidence);
    }
  } else if (cycle.secondEvidence || cycle.afterEvidence) {
    return asText(cycle.secondEvidence || cycle.afterEvidence);
  }

  const evidence = Array.isArray(cycle.evidence) ? cycle.evidence : [];
  const selected = phase === "baseline" ? evidence[0] : evidence[1];
  return asText(selected);
}

function confirmedHypothesisText(cycle) {
  if (cycle.confirmedHypothesis) return asText(cycle.confirmedHypothesis);
  const hypotheses = cycle.diagnosis?.hypotheses;
  if (!Array.isArray(hypotheses)) return "";
  const confirmed = hypotheses.find(
    (hypothesis) => hypothesis?.confirmed === true || hypothesis?.status === "confirmed",
  );
  return asText(confirmed);
}

function learningActionText(cycle) {
  if (cycle.learningAction) return asText(cycle.learningAction);
  const steps = cycle.learningPath?.steps;
  if (!Array.isArray(steps)) return "";
  return steps
    .map((step) => {
      const parts = [step.objective, step.practiceTask].filter(Boolean);
      return parts.length ? bulletList(parts.join(" — ")) : "";
    })
    .filter(Boolean)
    .join("\n");
}

function experimentText(cycle) {
  const experiment = cycle.experiment || cycle.growthCycle?.experiment;
  if (!experiment) return "";
  if (typeof experiment === "string" || Array.isArray(experiment)) return bulletList(experiment);

  const parts = [];
  if (experiment.hypothesis) parts.push(`Hypothesis: ${asText(experiment.hypothesis)}`);
  if (experiment.changes) parts.push(`Changes:\n${bulletList(experiment.changes)}`);
  if (experiment.metrics) parts.push(`Measures:\n${bulletList(experiment.metrics)}`);
  if (experiment.stopConditions) {
    parts.push(`Stop or adjustment conditions:\n${bulletList(experiment.stopConditions)}`);
  }
  return parts.join("\n\n") || asText(experiment);
}

function reflectionText(cycle) {
  const reflection = cycle.reflection || cycle.growthCycle?.reflection;
  if (!reflection) return "";
  if (typeof reflection === "string") return reflection;

  const parts = [];
  for (const [label, key] of [
    ["Keep", "keep"],
    ["Adjust", "adjust"],
    ["Stop", "stop"],
  ]) {
    if (reflection[key]) parts.push(`### ${label}\n\n${bulletList(reflection[key])}`);
  }
  if (reflection.summary) parts.push(asText(reflection.summary));
  if (reflection.confounders) {
    parts.push(`### Possible confounders\n\n${bulletList(reflection.confounders)}`);
  }
  if (reflection.nextQuestion) parts.push(`Next question: ${asText(reflection.nextQuestion)}`);
  return parts.join("\n\n") || asText(reflection);
}

function teacherProgressText(cycle) {
  const progress = cycle.teacherProgress;
  if (!progress?.dimensions?.length) return "";
  const parts = [];
  if (progress.notice) parts.push(asText(progress.notice));
  for (const dimension of progress.dimensions) {
    parts.push(`### ${dimension.name}\n\nCurrent evidence: ${asText(dimension.currentEvidence)}\n\nShortfall: ${asText(dimension.shortfall) || "None identified in this evidence."}\n\nBaseline level ${dimension.baselineLevel} → revised level ${dimension.revisedLevel} (change ${dimension.revisedChange}); independent transfer level ${dimension.transferLevel} (change ${dimension.transferChange}).`);
  }
  if (progress.nextLearningFocus) parts.push(`Next learning focus: ${asText(progress.nextLearningFocus)}`);
  return parts.join("\n\n");
}

export function exportGrowthCycleMarkdown(input) {
  const cycle = sanitizeGrowthCycle(input || {});
  const growthCycle = cycle.growthCycle || {};
  const lines = [
    "# Open Educator Web growth cycle",
    "",
    `Schema version: ${GROWTH_CYCLE_SCHEMA_VERSION}`,
    `Framework version: ${frameworkVersionOf(cycle)}`,
    "",
    section("Challenge", asText(cycle.challenge || growthCycle.challenge)),
    section("Context", asText(cycle.context || growthCycle.context)),
    section("Baseline evidence", evidenceText(cycle, "baseline")),
    section("Confirmed hypothesis", confirmedHypothesisText(cycle)),
    section("Learning action", learningActionText(cycle)),
    section("Experiment", experimentText(cycle)),
    section("Second evidence", evidenceText(cycle, "second")),
    section("Reflection", reflectionText(cycle)),
    section("Teacher shortfalls and progress", teacherProgressText(cycle)),
  ];
  return `${lines.filter(Boolean).join("\n").trim()}\n`;
}

export function exportGrowthCycleJson(input, { exportedAt } = {}) {
  const cycle = sanitizeGrowthCycle(input || {});
  return `${JSON.stringify(
    {
      schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION,
      frameworkVersion: frameworkVersionOf(cycle),
      exportedAt: exportedAt || new Date().toISOString(),
      cycle,
    },
    null,
    2,
  )}\n`;
}

export function createGrowthCyclePersistence({
  storage = globalThis.localStorage,
  storageKey = DEFAULT_STORAGE_KEY,
  legacyStorageKeys = ["oew-growth-cycle"],
  now = () => new Date(),
} = {}) {
  if (!storage) throw new TypeError("A storage adapter is required.");

  function readEnvelope() {
    try {
      const raw = storage.getItem(storageKey);
      if (!raw) return { schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION, cycles: [] };
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return { schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION, cycles: parsed };
      if (Array.isArray(parsed?.cycles)) return parsed;
      if (parsed && typeof parsed === "object") {
        return { schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION, cycles: [parsed] };
      }
    } catch {
      return { schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION, cycles: [] };
    }
    return { schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION, cycles: [] };
  }

  function writeEnvelope(cycles) {
    storage.setItem(
      storageKey,
      JSON.stringify({
        schemaVersion: GROWTH_CYCLE_SCHEMA_VERSION,
        frameworkVersion: frameworkVersionOf(cycles.at(-1) || {}),
        cycles,
      }),
    );
  }

  return {
    save(input, { confirmed = false } = {}) {
      if (confirmed !== true) {
        return { ok: false, reason: "Explicit confirmation is required before saving." };
      }
      const savedAt = now().toISOString();
      const sanitized = sanitizeGrowthCycle(input || {});
      const savedCycle = {
        ...sanitized,
        id: cycleIdOf(sanitized) || `cycle-${savedAt}`,
        frameworkVersion: frameworkVersionOf(sanitized),
        savedAt,
      };
      const cycles = readEnvelope().cycles.filter((cycle) => cycleIdOf(cycle) !== savedCycle.id);
      cycles.push(savedCycle);
      writeEnvelope(cycles);
      return { ok: true, savedCycle: structuredClone(savedCycle) };
    },

    list() {
      return structuredClone(readEnvelope().cycles.map((cycle) => sanitizeGrowthCycle(cycle)));
    },

    load() {
      const cycles = this.list();
      return cycles.at(-1) || null;
    },

    deleteAll(additionalKeys = []) {
      const deletedCount = readEnvelope().cycles.length;
      const failedKeys = [];
      for (const key of new Set([storageKey, ...legacyStorageKeys, ...additionalKeys])) {
        try {
          storage.removeItem(key);
          if (storage.getItem(key) != null) failedKeys.push(key);
        } catch { failedKeys.push(key); }
      }
      if (failedKeys.length) return {
        ok: false, failedKeys,
        reason: "Some records could not be deleted. Check browser storage permissions and retry before leaving this device.",
      };
      return { ok: true, deletedCount };
    },

    exportMarkdown(cycle = this.load()) {
      return exportGrowthCycleMarkdown(cycle || {});
    },

    exportJson(cycle = this.load()) {
      return exportGrowthCycleJson(cycle || {});
    },
  };
}
