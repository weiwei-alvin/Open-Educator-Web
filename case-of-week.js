// Teaching Case of the Week (homepage section 05). Data-driven so the
// weekly case can rotate by adding an entry and pointing CURRENT_CASE_ID
// at it. Only the existing example case is listed — no invented cases.
import { el } from "./local-store.js";

export const CASES_OF_THE_WEEK = [
  {
    id: "grammar-transfer-01",
    number: "01",
    headline: "They know the grammar. But can they use it?",
    metrics: [
      { value: "86%", labelZh: "文法選擇題答對人數比例" },
      { value: "32%", labelZh: "自由寫作目標文法使用正確率" },
    ],
    noteZh: "示意案例，兩項指標的分母不同。",
    noteEn:
      "Illustrative example case. The two figures have different denominators: learners in the first, attempted target structures in the second.",
    question: "What would you change in your next lesson?",
    cta: { label: "Work through the case", href: "growth.html#example-case" },
  },
];

export const CURRENT_CASE_ID = "grammar-transfer-01";

export function currentCase(cases = CASES_OF_THE_WEEK, id = CURRENT_CASE_ID) {
  return cases.find((c) => c.id === id) || cases[0] || null;
}

export function renderCaseOfWeek(root, caseData = currentCase()) {
  if (!root || !caseData) return;
  root.replaceChildren();

  const eyebrow = el("p", "case-eyebrow", `Case of the Week · ${caseData.number}`);
  const headline = el("h2", "case-headline", caseData.headline);
  headline.id = "case-of-week-heading";

  const metrics = el("div", "case-metrics");
  for (const metric of caseData.metrics) {
    const item = el("div", "case-metric");
    const value = el("p", "case-metric-value", metric.value);
    const label = el("p", "case-metric-label", metric.labelZh);
    label.lang = "zh-Hant";
    item.append(value, label);
    metrics.append(item);
  }

  const note = el("p", "case-note");
  const noteZh = el("span", "", caseData.noteZh);
  noteZh.lang = "zh-Hant";
  note.append(noteZh, document.createTextNode(` ${caseData.noteEn}`));

  const question = el("p", "case-question", caseData.question);
  const cta = el("a", "btn btn-primary btn-lg", caseData.cta.label);
  cta.href = caseData.cta.href;

  root.append(eyebrow, headline, metrics, note, question, cta);
}

if (typeof document !== "undefined") {
  const root = document.getElementById("case-of-week-app");
  if (root) renderCaseOfWeek(root);
}
