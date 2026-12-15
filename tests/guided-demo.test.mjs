import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  GUIDED_DEMO,
  canGenerateLearningPath,
  confirmDiagnosis,
  createGuidedDemoState,
  mountGuidedDemo,
  reviewHypothesis,
  selectPrimaryHypothesis,
  selectPriorityCompetency,
} from "../guided-demo.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";

test("example case is labelled as illustrative aggregate data with the agreed context", async () => {
  assert.equal(GUIDED_DEMO.mode, "guided-demo");
  assert.equal(GUIDED_DEMO.requiresApiKey, false);
  assert.match(GUIDED_DEMO.context, /Taiwan junior-high English/);
  assert.match(GUIDED_DEMO.context, /ages 13–15/);
  assert.match(GUIDED_DEMO.context, /CEFR A2/);
  assert.match(GUIDED_DEMO.context, /28 students/);
  assert.match(GUIDED_DEMO.dataStatus, /example case/i);
  assert.match(GUIDED_DEMO.dataStatus, /illustrative/i);

  const page = await readFile(new URL("../growth.html", import.meta.url), "utf8") +
    await readFile(new URL("../settings.html", import.meta.url), "utf8");
  assert.match(page, /Try an example case/);
  assert.match(page, /start a growth cycle with your own classroom evidence/);
  assert.match(page, /Example case with illustrative aggregate data/);
  // No demo framing in visible copy (internal ids/filenames and explicit Cross-Origin Demo preset badge excluded).
  const visible = page
    .replace(/<script[^>]*><\/script>/g, "")
    .replace(/\s(?:id|href|src)="[^"]*"/g, "")
    .replace(/Full Cross-Origin Demo/g, "");
  assert.doesNotMatch(visible, /\bdemo\b/i);
  assert.doesNotMatch(visible, /sample queries/i);
  // Product page, not a vision/blueprint board: no mission slogans,
  // architecture levels, system names, approval status, or internal codes.
  assert.doesNotMatch(visible, /doctrine|blueprint|SSOT|hackathon|\bMVP\b|\bP0\b|reference implementation|System 0[1-4]|AREA-\d|DISC-\d|MOD-C01|Competency domains|pending|approval|planned/i);
});

test("baseline evidence separates aggregate observations from interpretations", () => {
  assert.ok(GUIDED_DEMO.baselineEvidence.observations.length >= 3);
  assert.ok(GUIDED_DEMO.baselineEvidence.interpretations.length >= 1);
  assert.match(GUIDED_DEMO.challenge, /multiple-choice/i);
  assert.match(GUIDED_DEMO.challenge, /free writing/i);
  assert.match(GUIDED_DEMO.baselineEvidence.observations.join(" "), /24 of 28/);
  assert.match(GUIDED_DEMO.baselineEvidence.observations.join(" "), /32%/);
  assert.match(GUIDED_DEMO.baselineEvidence.observations.join(" "), /avoid/i);
  assert.doesNotMatch(JSON.stringify(GUIDED_DEMO.baselineEvidence), /student name|school name|class identifier/i);
});

test("diagnosis has at most three complete falsifiable hypotheses and no scoring fields", () => {
  assert.equal(GUIDED_DEMO.hypotheses.length, 3);
  assert.ok(GUIDED_DEMO.hypotheses.length <= 3);
  for (const hypothesis of GUIDED_DEMO.hypotheses) {
    assert.ok(hypothesis.statement);
    assert.ok(hypothesis.supportingEvidence.length > 0);
    assert.ok(hypothesis.opposingEvidence.length > 0);
    assert.ok(hypothesis.missingInformation.length > 0);
    assert.ok(hypothesis.competencyIds.length > 0);
    assert.ok(hypothesis.testMethod);
  }
  assert.doesNotMatch(JSON.stringify(GUIDED_DEMO), /confidence|teacherScore|teacherRank|percentage/i);
});

test("teacher reviews every hypothesis before learning-path generation is unlocked", () => {
  let state = createGuidedDemoState();
  assert.equal(canGenerateLearningPath(state), false);
  assert.equal(confirmDiagnosis(state).ok, false);

  const [first, second, third] = GUIDED_DEMO.hypotheses;
  state = reviewHypothesis(state, first.id, "edited", "Edited hypothesis from the teacher.");
  state = reviewHypothesis(state, second.id, "rejected");
  state = reviewHypothesis(state, third.id, "accepted");
  state = selectPrimaryHypothesis(state, first.id);
  state = selectPriorityCompetency(state, first.competencyIds[0]);

  assert.equal(state.hypotheses[0].decision, "edited");
  assert.equal(state.hypotheses[0].statement, "Edited hypothesis from the teacher.");
  assert.equal(state.hypotheses[1].decision, "rejected");
  assert.equal(canGenerateLearningPath(state), false, "confirmation is still required");

  const confirmed = confirmDiagnosis(state);
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.state.status, "diagnosis-confirmed");
  assert.equal(canGenerateLearningPath(confirmed.state), true);
});

test("a rejected hypothesis cannot become the primary hypothesis", () => {
  let state = createGuidedDemoState();
  const [first, second, third] = GUIDED_DEMO.hypotheses;
  state = reviewHypothesis(state, first.id, "accepted");
  state = reviewHypothesis(state, second.id, "rejected");
  state = reviewHypothesis(state, third.id, "accepted");
  state = selectPrimaryHypothesis(state, second.id);
  state = selectPriorityCompetency(state, second.competencyIds[0]);
  assert.equal(confirmDiagnosis(state).ok, false);
});

test("workspace renders the diagnosis review and blocks learning path until confirmation", () => {
  globalThis.document = new StubDocument();
  const root = new StubElement("div");
  const workspace = mountGuidedDemo(root);
  const buttons = () => root.querySelectorAll("button");
  const button = (label) => buttons().find((item) => item.textContent === label);

  assert.equal(button("Generate learning path").disabled, true);
  assert.equal(button("Confirm diagnosis").disabled, true);

  buttons().filter((item) => item.textContent === "Accept")[0].dispatch("click");
  buttons().filter((item) => item.textContent === "Reject")[1].dispatch("click");
  buttons().filter((item) => item.textContent === "Accept")[2].dispatch("click");

  const primary = root.querySelectorAll("input")[0];
  primary.checked = true;
  primary.dispatch("change");

  const priority = root.querySelectorAll("select")[0];
  priority.value = GUIDED_DEMO.hypotheses[0].competencyIds[0];
  priority.dispatch("change");

  assert.equal(button("Generate learning path").disabled, true);
  assert.equal(button("Confirm diagnosis").disabled, false);
  button("Confirm diagnosis").dispatch("click");

  assert.equal(workspace.getState().status, "diagnosis-confirmed");
  assert.equal(button("Generate learning path").disabled, false);
});

test("teacher progress view shows shortfalls and dimension-level change without ranking", async () => {
  const progress = GUIDED_DEMO.teacherProgress;
  assert.ok(progress.dimensions.length >= 4);
  for (const dimension of progress.dimensions) {
    assert.ok(dimension.currentEvidence);
    assert.ok(Number.isFinite(dimension.baselineLevel));
    assert.ok(Number.isFinite(dimension.revisedLevel));
    assert.ok(Number.isFinite(dimension.transferLevel));
    assert.equal(dimension.revisedChange, dimension.revisedLevel - dimension.baselineLevel);
    assert.equal(dimension.transferChange, dimension.transferLevel - dimension.baselineLevel);
  }
  assert.ok(progress.dimensions.some((dimension) => dimension.shortfall));
  assert.ok(progress.nextLearningFocus);
  assert.match(progress.notice, /not.*rank|no ranking/i);
  assert.doesNotMatch(JSON.stringify(progress), /teacherRank|totalScore|percentile/i);

  const framework = JSON.parse(await readFile(new URL("../competency-framework.json", import.meta.url), "utf8"));
  assert.equal(framework.domains.length, 15);
  assert.deepEqual(framework.domains.map((d) => d.code), ["D01","D02","D03","D04","D05","D06","D07","D08","D09","D10","D11","D12","D13","D14","D15"]);
  assert.deepEqual(framework.stages.map((stage) => stage.id), ["foundation", "application", "integration", "innovation"]);
  for (const domain of framework.domains) {
    assert.ok(domain.competencies.length >= 3);
    for (const competency of domain.competencies) assert.ok(competency.observableIndicators.length >= 1);
  }
});
