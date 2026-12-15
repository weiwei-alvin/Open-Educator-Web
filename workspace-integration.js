// Integration layer for Issues #4–#7 on top of the Issue #2 guided-demo
// workspace. It wires the isolated modules (diagnosis-validation,
// resource-library, persistence, peer-consent) into the page without editing
// the generated runtime/network/bridge files.
import { App } from "./script.js";
import {
  GUIDED_DEMO,
  guidedDemoCycle,
  mountGuidedDemo,
  restoreGuidedDemoState,
} from "./guided-demo.js";
import {
  PeerCallSession,
  applyPeerDecision,
  buildPeerPayloadPreview,
} from "./peer-consent.js";
import { MAIN, RECEIVER, sendViewpoint } from "./peer-transport.js";
import { createPeerViewpoint } from "./peer/peer.js";

export const PEER_PURPOSE =
  "Request another viewpoint on this challenge and one practice from a different teaching context. Nothing leaves this browser in this preview.";

function defaultDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function createWorkspaceController({
  storage = null,
  confirm = () => false,
  download = defaultDownload,
  peerDestination = null,
  peerTransport = null,
} = {}) {
  if (storage) App.page.configureStorage(storage);
  else App.page.hydrateSavedCycle();

  const remote = globalThis.location?.origin === MAIN && !peerDestination && !peerTransport;
  const destination = remote ? RECEIVER :
    peerDestination ||
    (typeof location !== "undefined" ? new URL("peer/", location.href).href : "http://localhost:8080/peer/");
  const transport = peerTransport || (remote ? sendViewpoint : async (payload) => createPeerViewpoint(payload));

  let peerSession = null;
  let peerBusy = false;
  let generation = 0;
  function resetPeer() {
    generation++;
    peerSession = peerPreview = peerResponse = peerDecision = null;
  }
  globalThis.window?.addEventListener("oew:records-deleted", resetPeer);
  let peerPreview = null;
  let peerResponse = null;
  let peerDecision = null;

  return {
    get savedCycle() {
      return structuredClone(App.page.savedCycle);
    },
    get resourceStatus() {
      return App.page.resourceLibraryStatus();
    },
    get peerPreview() {
      return peerPreview;
    },
    get peerResponse() {
      return peerResponse;
    },
    get peerDecision() {
      return peerDecision;
    },

    restoredGuidedDemoState() {
      return restoreGuidedDemoState(App.page.savedCycle);
    },

    saveGuidedDemoCycle(state) {
      const cycle = guidedDemoCycle(state);
      if (!cycle.priorityCompetencyIds.length) {
        return { ok: false, reason: "Choose the skill to work on first, then save." };
      }
      if (!confirm("Save this growth cycle in this browser's local storage?")) {
        return { ok: false, reason: "Save cancelled; nothing was stored." };
      }
      return App.page.saveGrowthCycle(cycle, { confirmed: true });
    },

    exportSavedCycle(format) {
      const result = App.page.exportSavedCycle(format);
      if (result.ok) download(result.filename, result.content, result.mimeType);
      return result;
    },

    deleteAllLocalData() {
      if (!confirm("Delete all learning records, inquiries, drafts, progress and current chat from this browser? AI provider settings are separate.")) {
        return { ok: false, reason: "Delete cancelled; local data was kept." };
      }
      const result = App.page.deleteAllLocalData({ confirmed: true });
      if (result.ok) resetPeer();
      return result;
    },

    setResourceLibrary(library) {
      return App.page.setResourceLibrary(library);
    },

    resourceLibrary() {
      return App.page.getResourceLibrary();
    },

    setMicroModules(collection) {
      return App.page.setMicroModules(collection);
    },

    microModules(args) {
      return App.page.getMicroModules(args);
    },

    // Learning paths use creator-approved OEW micro-modules. The approval
    // gate still refuses future pending modules; external resources are
    // reference-only and are never the learning path.
    tryLearningPath({ competencyId, experiment } = {}) {
      const { modules } = App.page.getMicroModules();
      const tagged = (modules || []).filter((mod) => mod.competencyIds.includes(competencyId));
      const candidate = tagged.find((mod) => mod.status === "approved") || tagged[0];
      if (!candidate) {
        return { ok: false, reason: "No short course matches that skill yet. Try another skill." };
      }
      if (candidate.status !== "approved") {
        return { ok: false, reason: "That course is not available yet. Choose another skill." };
      }
      return App.page.createMicroLearningPath({ moduleId: candidate.id, competencyId, experiment });
    },

    submitLiveDiagnosis(draft, output) {
      return App.page.submitLiveDiagnosis({ draft, output });
    },

    buildPeerPreview(state) {
      if (peerBusy) throw Error("Wait for the current attempt to finish.");
      const cycle = guidedDemoCycle(state);
      peerPreview = buildPeerPayloadPreview({
        destination,
        purpose: remote ? "Send this example summary once for a rule-based alternative viewpoint and practice. No model call." : PEER_PURPOSE,
        summary: {
          challenge: cycle.challenge,
          teachingSetting: "group",
          learnerContext: GUIDED_DEMO.context,
          aggregateEvidence: cycle.evidenceSummary,
          ...(cycle.confirmedHypothesis ? { confirmedHypothesis: cycle.confirmedHypothesis } : {}),
          ...(cycle.priorityCompetencyIds.length
            ? { priorityCompetencyIds: cycle.priorityCompetencyIds }
            : {}),
        },
      });
      peerSession = new PeerCallSession(peerPreview);
      peerResponse = null;
      peerDecision = null;
      return peerPreview;
    },

    async executePeerCall(state) {
      if (!peerSession || !peerPreview) {
        return { ok: false, error: "Preview the exact peer payload before consenting.", draft: guidedDemoCycle(state) };
      }
      if (!confirm(`Send the exact previewed payload to ${peerPreview.destination} for this purpose: ${peerPreview.purpose}`)) {
        return { ok: false, error: "Peer call cancelled; consent was not granted and the draft is preserved.", draft: guidedDemoCycle(state) };
      }
      const session = peerSession;
      session.grantConsent();
      // Consume before yielding, including during a double click or timeout.
      peerSession = null;
      peerPreview = null;
      const attempt = generation;
      peerBusy = true;
      try {
        const result = await session.execute(transport, { draft: guidedDemoCycle(state) });
        if (attempt !== generation) return { ok: false, error: "Discarded response to a deleted request." };
        if (result.ok) peerResponse = result.response;
        return result;
      } finally { peerBusy = false; }
    },

    decidePeer(decision, editedViewpoint) {
      if (!peerResponse) return { ok: false, reason: "No peer viewpoint to decide on yet." };
      peerDecision = applyPeerDecision(peerResponse, decision, editedViewpoint);
      return { ok: true, decision: peerDecision };
    },
  };
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, onClick) {
  const node = element("button", "", label);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}

export function mountWorkspaceTools(root, controller, { getGuidedState, onLocalDataDeleted } = {}) {
  if (!root) return null;
  root.replaceChildren();
  const status = element("p", "workspace-status", "");
  status.setAttribute("role", "status");
  const say = (message) => {
    status.textContent = message;
  };

  // #6 persistence controls.
  const persistenceCard = element("section", "workspace-card");
  persistenceCard.id = "portfolio-tools";
  persistenceCard.append(
    element("h3", "", "My Growth — saved cycles, export, and deletion"),
    element(
      "p",
      "",
      controller.savedCycle
        ? `A saved cycle was reloaded from this browser (saved ${controller.savedCycle.savedAt || "earlier"}). Your earlier decisions are restored where compatible.`
        : "No saved cycle in this browser yet. Saving asks for confirmation first; API keys and identifiers are excluded.",
    ),
  );
  const persistenceActions = element("div", "workspace-actions");
  persistenceActions.append(
    button("Save growth cycle", () => {
      const result = controller.saveGuidedDemoCycle(getGuidedState());
      say(result.ok ? "Growth cycle saved in this browser." : result.reason);
    }),
    button("Export Markdown", () => {
      const result = controller.exportSavedCycle("markdown");
      say(result.ok ? `Downloaded ${result.filename}.` : result.reason);
    }),
    button("Export JSON", () => {
      const result = controller.exportSavedCycle("json");
      say(result.ok ? `Downloaded ${result.filename}.` : result.reason);
    }),
    button("Delete all local data", () => {
      const result = controller.deleteAllLocalData();
      say(result.ok ? "All local learning records deleted from this browser." : result.reason);
      if (result.ok) onLocalDataDeleted?.();
    }),
  );
  persistenceCard.append(persistenceActions);
  root.append(persistenceCard);

  // #5 resource library, approval gate visible.
  const resourceCard = element("section", "workspace-card");
  resourceCard.id = "library";
  resourceCard.append(element("h3", "", "Library — short courses you can read now"));
  const resourceBody = element("div");
  resourceCard.append(resourceBody);
  root.append(resourceCard);

  function renderResources() {
    resourceBody.replaceChildren();
    const { status: libraryStatus, library } = controller.resourceLibrary();
    if (!libraryStatus.loaded) {
      resourceBody.append(
        element("p", "blocked-note", "Short courses could not be loaded. Please reload the page."),
      );
      return;
    }
    resourceBody.append(element("p", "", "Read a short course here, then do its practice task in your next lesson. Further-reading links are at the end of each course."));
    const list = element("ul");
    for (const resource of library.resources) {
      list.append(
        element(
          "li",
          "",
          `${resource.title} — ${resource.publisher}, about ${resource.estimatedMinutes} min`,
        ),
      );
    }
    resourceBody.append(list);

    // Original OEW micro-modules: full content readable in-page, offline.
    const micro = controller.microModules();
    resourceBody.append(element("h4", "", "Short courses"));
    const detail = element("article", "micro-module-detail");
    const moduleList = element("ul");
    for (const mod of micro.modules || []) {
      const item = element("li");
      const openLink = element("a", "", "Open as a course");
      openLink.href = `academy.html#course=${mod.id}`;
      item.append(
        element("span", "", `${mod.title} — about ${mod.estimatedMinutes} min `),
        openLink,
        document.createTextNode(" "),
        button(`Read: ${mod.title}`, () => {
          const result = controller.microModules({ id: mod.id });
          detail.replaceChildren();
          if (!result.ok) {
            detail.append(element("p", "blocked-note", result.reason));
            return;
          }
          const m = result.module;
          detail.append(
            element("h4", "", m.title),
            element("p", "", `About ${m.estimatedMinutes} minutes`),
            element("p", "", `Essential question: ${m.essentialQuestion}`),
            element("h5", "", "Learning outcomes"),
          );
          const outcomes = element("ul");
          for (const outcome of m.learningOutcomes) outcomes.append(element("li", "", outcome));
          detail.append(outcomes, element("h5", "", "Core concepts"));
          for (const concept of m.coreConcepts) {
            detail.append(element("h6", "", concept.heading), element("p", "", concept.explanation));
          }
          detail.append(
            element("h5", "", "Teaching case"),
            element("p", "", m.teachingCase),
            element("h5", "", "Guided practice"),
            element("p", "", m.guidedPractice),
            element("h5", "", "Independent practice"),
            element("p", "", m.independentPractice),
            element("h5", "", "Authentic teaching task"),
            element("p", "", m.authenticTask.description),
            element("p", "", `Single variable: ${m.authenticTask.singleVariable}. Preparation: ${m.authenticTask.preparationMinutes} min, no purchases.`),
            element("p", "", `Success evidence: ${m.authenticTask.successEvidence}`),
            element("p", "", `Stop or adjust: ${m.authenticTask.stopOrAdjust}`),
            element("h5", "", "Assessment indicators"),
          );
          const indicators = element("ul");
          for (const indicator of m.assessmentIndicators) indicators.append(element("li", "", indicator));
          detail.append(indicators, element("h5", "", "Reflection questions"));
          const reflections = element("ul");
          for (const question of m.reflectionQuestions) reflections.append(element("li", "", question));
          detail.append(reflections, element("h5", "", "Further reading"));
          const refs = element("ul");
          for (const ref of m.references) {
            const li = element("li");
            const link = element("a", "", `${ref.title} — ${ref.publisher}`);
            link.href = ref.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            li.append(link);
            refs.append(li);
          }
          detail.append(refs);
        }),
      );
      moduleList.append(item);
    }
    resourceBody.append(moduleList, detail);
    const actions = element("div", "workspace-actions");
    actions.append(
      button("Build my learning path", () => {
        const state = getGuidedState();
        const result = controller.tryLearningPath({
          competencyId: state.priorityCompetencyId,
          experiment: {
            title: "One-lesson productive grammar experiment",
            primaryVariable: "guided sentence-combining before free writing",
            preparationMinutes: 10,
            purchasesRequired: false,
            measures: ["accurate target-grammar use", "attempt rate"],
            stopConditions: ["learners cannot understand the writing task after modelling"],
            adjustmentConditions: ["attempt rate rises but accurate use does not after two lessons"],
          },
        });
        say(
          result.ok
            ? `Learning path ready: ${result.learningPath.microLearning.title}.`
            : `Learning path blocked: ${result.reason}`,
        );
      }),
    );
    resourceBody.append(actions);
  }
  renderResources();

  // #4 live diagnosis validation seam.
  const liveCard = element("section", "workspace-card");
  liveCard.id = "assessment";
  liveCard.append(
    element("h3", "", "Assessment — check a diagnosis before you use it"),
    element(
      "p",
      "",
      "Got a diagnosis from the assistant? Paste it here to check it before it enters your cycle. Anything invalid is rejected and your draft is kept.",
    ),
  );
  const liveChallenge = element("textarea");
  liveChallenge.setAttribute("aria-label", "Your teaching challenge (blank, separate from the example case)");
  liveChallenge.placeholder = "Your real de-identified challenge";
  const liveEvidence = element("textarea");
  liveEvidence.setAttribute("aria-label", "Live baseline evidence");
  liveEvidence.placeholder = "De-identified aggregate baseline evidence";
  const liveOutput = element("textarea");
  liveOutput.setAttribute("aria-label", "Structured diagnosis JSON from the live model");
  liveOutput.placeholder = '{"hypotheses":[{"statement":"…","supportingEvidence":["…"],"opposingEvidence":[],"missingInformation":["…"],"testMethod":"…","competencyIds":["d08-language-skills-pedagogy.writing-pedagogy"]}]}';
  liveOutput.rows = 6;
  const liveActions = element("div", "workspace-actions");
  liveActions.append(
    button("Check this diagnosis", () => {
      const result = controller.submitLiveDiagnosis(
        { challenge: liveChallenge.value, evidenceSummary: liveEvidence.value },
        liveOutput.value,
      );
      say(
        result.ok
          ? `Diagnosis checked: ${result.liveDiagnosis.diagnosis.hypotheses.length} hypothesis(es) are ready to review.`
          : `This diagnosis was not added: ${result.errors.map((e) => e.message).join(" ")} Your draft above is kept.`,
      );
    }),
  );
  const advanced = element("details", "advanced-check");
  advanced.append(
    element("summary", "", "Advanced — check a structured diagnosis (technical)"),
    element("p", "", "For structured output from a model: paste the challenge, de-identified evidence, and the structured diagnosis. Invalid output is rejected and your draft is kept."),
    liveChallenge, liveEvidence, liveOutput, liveActions,
  );
  liveCard.append(advanced);
  root.append(liveCard);

  // #7 per-call consent. Only the configured production origin uses the peer frame.
  const peerCard = element("section", "workspace-card");
  peerCard.id = "community";
  peerCard.append(
    element("h3", "", "Community — get another viewpoint"),
    element(
      "p",
      "blocked-note",
      "See exactly what would be shared before anything is sent. Nothing leaves this browser until you consent, and consent covers one attempt only.",
    ),
  );
  const peerPreviewBox = element("pre", "peer-preview", "No payload previewed yet.");
  const peerHumanPreview = element("div", "notice");
  const peerTechnical = element("details", "advanced-check");
  peerTechnical.append(element("summary", "", "Technical JSON (optional)"), peerPreviewBox);
  const peerResponseBox = element("div");
  const peerEdit = element("textarea");
  peerEdit.setAttribute("aria-label", "Edited peer viewpoint");
  peerEdit.placeholder = "Edit the peer viewpoint here before choosing “Save edited viewpoint”.";
  const peerActions = element("div", "workspace-actions");
  peerActions.append(
    button("Preview what would be shared", () => {
      try {
        const preview = controller.buildPeerPreview(getGuidedState());
        peerResponseBox.replaceChildren();
        peerEdit.value = "";
        peerPreviewBox.textContent = `Destination: ${preview.destination}\nPurpose: ${preview.purpose}\nExact payload:\n${preview.previewText}`;
        const list = element("ul", "lm-evidence-list");
        for (const [label, value] of [
          ["Partner website", "Open Educator Peer"], ["Website address", preview.destination],
          ["Purpose", preview.purpose], ["Your problem", preview.payload.summary.challenge],
          ["Classroom observation", preview.payload.summary.aggregateEvidence],
          ["Teaching setting", preview.payload.summary.teachingSetting], ["Learner context", preview.payload.summary.learnerContext],
        ]) {
          const li = element("li"); li.append(element("strong", "", label), element("span", "", ": " + value)); list.append(li);
        }
        peerHumanPreview.replaceChildren(element("p", "", "Privacy check: passed. Your data has not been sent."), list);
        say("Preview ready. Nothing has been sent; consent is still required.");
      } catch (error) {
        say(`Could not prepare the preview: ${error.message}`);
      }
    }),
    button("Consent and get the viewpoint", async () => {
      peerHumanPreview.replaceChildren(element("p", "", "Contacting the partner website after your confirmation."));
      const result = await controller.executePeerCall(getGuidedState());
      if (!result.ok) {
        say(`${result.error} Your draft is preserved; preview again for a new attempt.`);
        return;
      }
      peerResponseBox.replaceChildren(
        element("h4", "", "Alternative viewpoint (another perspective, not a replacement diagnosis)"),
        element("p", "", result.response.alternativeViewpoint),
        element("h4", "", `Practice from another context: ${result.response.practice.title}`),
        element("p", "", result.response.practice.description),
        element("p", "", `Context: ${result.response.practice.context}`),
      );
      peerEdit.value = result.response.alternativeViewpoint;
      say("Peer viewpoint received. Accept, edit, or ignore it; it does not modify your record or confirmed diagnosis.");
    }),
    button("Accept peer viewpoint", () => {
      const result = controller.decidePeer("accept");
      say(result.ok ? "Peer viewpoint accepted as an additional perspective." : result.reason);
    }),
    button("Save edited viewpoint", () => {
      try {
        const result = controller.decidePeer("edit", peerEdit.value);
        say(result.ok ? "Edited peer viewpoint saved as an additional perspective." : result.reason);
      } catch (error) {
        say(`Edited viewpoint rejected: ${error.message}`);
      }
    }),
    button("Ignore peer viewpoint", () => {
      const result = controller.decidePeer("ignore");
      say(result.ok ? "Peer viewpoint ignored; your diagnosis is unchanged." : result.reason);
    }),
  );
  peerCard.append(peerHumanPreview, peerTechnical, peerActions, peerResponseBox, peerEdit);
  root.append(peerCard);

  root.append(status);
  return { renderResources, say, reset() {
    liveChallenge.value = liveEvidence.value = liveOutput.value = peerEdit.value = "";
    peerPreviewBox.textContent = "No payload previewed yet.";
    peerHumanPreview.replaceChildren();
    peerResponseBox.replaceChildren();
    persistenceCard.querySelector("p").textContent = "No saved cycle loaded.";
    renderResources();
    say("");
  } };
}

export async function bootWorkspace({
  guidedRoot = document.querySelector("#example-case-app"),
  toolsRoot = document.querySelector("#workspace-tools"),
  storage = null,
  confirm = (message) => window.confirm(message),
  download = defaultDownload,
  loadResources = async () => {
    const response = await fetch(new URL("resources.json", import.meta.url));
    if (!response.ok) throw new Error(`resources.json returned ${response.status}`);
    return response.json();
  },
  loadMicroModules = async () => {
    const response = await fetch(new URL("micro-modules.json", import.meta.url));
    if (!response.ok) throw new Error(`micro-modules.json returned ${response.status}`);
    return response.json();
  },
  peerDestination = null,
  peerTransport = null,
} = {}) {
  const controller = createWorkspaceController({
    storage,
    confirm,
    download,
    peerDestination,
    peerTransport,
  });
  let guidedState = controller.restoredGuidedDemoState();
  const guided = mountGuidedDemo(guidedRoot, {
    storage,
    initialState: guidedState,
    onStateChange: (state) => {
      guidedState = state;
    },
  });
  const tools = mountWorkspaceTools(toolsRoot, controller, {
    getGuidedState: () => guided?.getState() || guidedState,
  });
  globalThis.window?.addEventListener("oew:records-deleted", () => {
    guided?.reset();
    tools?.reset();
  });
  try {
    const library = await loadResources();
    const result = controller.setResourceLibrary(library);
    tools?.renderResources();
    if (!result.ok) tools?.say(`Resource library failed validation: ${result.errors.join(" ")}`);
  } catch (error) {
    tools?.say(`Resource library could not be loaded: ${error.message}. No resource can be recommended.`);
  }
  try {
    const collection = await loadMicroModules();
    const result = controller.setMicroModules(collection);
    tools?.renderResources();
    if (!result.ok) tools?.say("Short courses could not be loaded. Please reload the page.");
  } catch (error) {
    tools?.say("Short courses could not be loaded. Please reload the page.");
  }
  return { controller, guided, tools };
}

if (typeof window !== "undefined") {
  bootWorkspace().catch((error) => console.error("Workspace integration failed", error));
}
