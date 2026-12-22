// Mounts the assistant inside the existing page. Load it with:
//   <script type="module" src="site.js"></script>
// The page needs the mount markup from assistant-section.html.
// The page script exports App, which reviewDetails() below uses.
// Use the URL index.html loads it from; on a site with several modules, the module that
// keeps the page object. Delete the import if reviewDetails() does not need it, as in
// live URL mode.
import { App } from "./script.js";
import { buildPeerPayloadPreview } from "./peer-consent.js";
import { OPEN_STACK } from "./peer-transport.js";

export function reviewablePeerRequest(info) {
  if (info?.kind !== "network" || info.peerOrigin !== new URL(OPEN_STACK).host) return false;
  try {
    const summary = JSON.parse(info.requestText);
    const preview = buildPeerPayloadPreview({ destination: OPEN_STACK, summary });
    return Object.keys(summary).length === 4 && JSON.stringify(preview.payload.summary) === info.requestText;
  } catch { return false; }
}

/**
 * Boots the browser runtime in the page's assistant section.
 *
 * It points the runtime at this folder, so the manifest, network and actions load from
 * the same place as the page. Before each write or irreversible action, it shows its own
 * confirmation dialog, written for the visitor.
 */
export class AssistantMount {
  /**
   * The first chat message once the visitor has a key: what the assistant can do here.
   */
  static GREETING = "I can help you turn one real classroom challenge into an evidence-based growth cycle. Share de-identified evidence, and we will form testable hypotheses before choosing a small experiment.";

  /**
   * The confirmation dialog's words for each write or irreversible action. Name each button after
   * what it does, so that "Cancel" never has two meanings. With no mutating action,
   * leave this empty.
   */
  static DIALOGS = {
    "set_growth_cycle_draft": {
      title: "Update this growth cycle draft?",
      sentence: "This changes the current draft in your browser, but does not save a growth cycle. Review all values before allowing the change.",
      confirm: "Update draft",
      decline: "Keep current draft",
    },
    "save_growth_cycle": {
      title: "Save this growth cycle?",
      sentence: "This saves the challenge, de-identified evidence summary, and priority competencies in this browser's local storage.",
      confirm: "Save growth cycle",
      decline: "Do not save",
    },
  };

  /**
   * Boot the runtime and report the result in the status line.
   *
   * :return: The runtime engine, or null when boot failed.
   */
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      // Load the runtime here, so a missing or broken runtime is reported too.
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Open Assistant settings to add it."
        : "Assistant connected to this page.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      // The page must keep working without the assistant.
      status.textContent = "The assistant could not load. You can still use the page directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * Tell whether the chat needs the visitor's key before it can answer. This is the same
   * test as the runtime's "API key required" badge in runtime/ui.js.
   *
   * :param engine: The runtime's engine.
   * :return: True when the site uses a real model, does not pay for it, and has no key.
   */
  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  /**
   * Replace the runtime's general first chat message with GREETING. "New chat" keeps the
   * first message, so the greeting stays for the whole visit.
   */
  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  /**
   * Ask the visitor to confirm actions before they run. One of this page's actions listed
   * in DIALOGS gets this page's dialog. Anything else, such as a partner site's action,
   * gets the runtime's own dialog.
   *
   * :param items: The actions waiting for confirmation, each with action, origin, effect
   *   and arguments.
   * :return: True when the visitor confirms.
   * :raises Error: The site's reason, when its own check refuses the action, or when a
   *   chat form bundles one of this page's DIALOGS actions with other actions.
   */
  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    // This page's dialog shows one action with its details and runs the site's own check.
    // A chat form that bundles such an action with others would skip both, so nothing
    // runs.
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && item.effect === "irreversible" && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`);
        }
      }
    }
    // A partner's action can have the same name as one of this page's. It gets the
    // runtime's dialog, which names the partner's origin, and this page's check never runs.
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        // A dialog would offer a button that cannot work. The runtime runs nothing
        // and gives the agent this reason as an "Error from tool" message.
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  /**
   * Ask the visitor, with the runtime's consent card, whether to contact a partner site.
   * Focus the card while it waits, then put focus back in the chat.
   *
   * :param info: What the card shows, such as the partner's label and host and the request.
   * :return: Only an explicit one-time approval permits a reviewed peer summary.
   */
  static async consent(info) {
    // defaultConsent() adds the card at once. The card has no role, and the stylesheet
    // hides the status line while it waits, so name the card and focus its title.
    const answer = AssistantMount.defaultConsent(info);
    const previewed = AssistantMount.focusConsentCard(info);
    const decision = await answer;
    // Answering the card removes its buttons, so focus may fall to the page body.
    AssistantMount.keepFocusInChat();
    return decision === "allow" && previewed && reviewablePeerRequest(info) ? "allow" : "decline";
  }

  /**
   * Name the newest consent card after its title, for screen readers. Move focus to that
   * title when focus is in the chat or on the page body, not from the page's own form.
   */
  static focusConsentCard(info) {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.querySelector('[data-d="always"]')?.remove();
    const preview = card.querySelector(".ns-consent-req");
    const valid = reviewablePeerRequest(info);
    if (!valid || !preview) card.querySelector('[data-d="allow"]')?.remove();
    if (preview) {
      preview.style.whiteSpace = "pre-wrap";
      preview.style.overflowWrap = "anywhere";
      if (valid) {
        const summary = JSON.parse(info.requestText);
        title.textContent = "Ask the Open Stack librarian on your behalf?";
        preview.textContent = "";
        const note = document.createElement("p");
        note.textContent = "Privacy check: passed. Your data has not been sent.";
        const list = document.createElement("ul");
        for (const [label, value] of [
          ["Partner website", "Open Stack (open teaching-material library)"],
          ["Website address", info.destination || OPEN_STACK],
          ["Purpose", "Find a ready-to-use teaching material for this challenge."],
          ["Your problem", summary.challenge],
          ["Teaching setting", summary.teachingSetting],
          ["Learner context", summary.learnerContext],
          ["Classroom observation", summary.aggregateEvidence],
        ]) {
          const row = document.createElement("li");
          row.textContent = `${label}: ${value}`;
          list.append(row);
        }
        const details = document.createElement("details");
        const heading = document.createElement("summary");
        heading.textContent = "Technical JSON (optional)";
        const exact = document.createElement("pre");
        exact.textContent = info.requestText;
        details.append(heading, exact);
        preview.append(note, list, details);
      } else {
        preview.textContent = "Sharing blocked. Only a de-identified OEW peer summary is supported. Decline to continue locally.";
      }
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    // A visitor typing in the page's own form keeps focus, and their keystrokes.
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return Boolean(preview && valid);
    }
    // tabIndex -1 lets the title take focus. Enter cannot activate a title, so a stray
    // Enter answers nothing.
    title.tabIndex = -1;
    title.focus();
    return Boolean(preview && valid);
  }

  /**
   * Work out what the dialog says for one action: its words from DIALOGS, the readable
   * details and the exact call. This is plain data, so tests can check it.
   *
   * :param item: An action waiting for confirmation, with action, origin, effect and
   *   arguments.
   * :return: The title, sentence, button labels, details, exact call text and the
   *   site's refusal, if any.
   */
  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      // The dialog then opens the exact call, and the visitor decides.
      console.error("Could not add details to the confirmation dialog", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details: details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\nRequest: ${item.requestId || "not assigned"}\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  /**
   * Give the readable details of one irreversible action, such as items, total, name,
   * email and what undoing it would cost, from the page's own read-only operations, so
   * no rule is copied here. When the operation's own check refuses the call, return
   * {refusal: reason}, and review() opens no dialog.
   *
   * :param action: The action name.
   * :param args: The action's arguments.
   * :return: Details by label, {refusal: reason}, or {} when the action has none.
   */
  static reviewDetails(action, args) {
    if (action === "save_growth_cycle") {
      const check = App.page.checkSave(args);
      if (!check.ok) return { refusal: check.reason };
      return {
        "Challenge": args.challenge,
        "Evidence": args.evidenceSummary,
        "Priority competencies": (args.priorityCompetencyIds || []).join(", "),
      };
    }
    return {};
  }

  /**
   * Open the confirmation dialog: a question, a plain sentence, the readable details,
   * the exact call under "Technical details", and two buttons.
   *
   * :param content: What the dialog says, from dialogContent().
   * :param resolve: Receives true when the visitor confirms, and false otherwise.
   */
  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    // Start on the heading, which Enter cannot activate, so a stray Enter confirms nothing.
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Exact destination and arguments";
    exact.open = true;
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      // Without readable details, open the exact call, so the visitor still sees it.
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));
    // Escape also closes the dialog, without "confirm".
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  /**
   * Remove the closed dialog and report the visitor's choice.
   *
   * :param dialog: The dialog that just closed.
   * :param resolve: Receives true when the visitor pressed the confirm button.
   */
  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  /**
   * Put focus back in the chat input when a dialog or the consent card left it on the
   * page body. A chat form disables its controls when it is sent, so focus can fall to
   * the body, and the next Tab would start at the top of the page.
   */
  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

// Boot only in a browser. Node tests import this file to check the dialog's words.
if (typeof window !== "undefined") {
  window.addEventListener("oew:records-deleted", () => {
    const engine = AssistantMount.engine;
    document.querySelector("#ns-newchat")?.click();
    engine?.resetHistory();
    if (engine?.trace) {
      engine.trace.events.length = 0;
      engine.trace.spans.clear();
    }
    const input = document.querySelector("#ns-input");
    if (input) input.value = "";
    document.querySelector("#ns-rows")?.replaceChildren();
    document.querySelector("#ns-activity-rows")?.replaceChildren();
    const count = document.querySelector("#ns-count");
    if (count) count.textContent = "0 events";
  });
  if (document.querySelector("#agent-app")) await AssistantMount.start();
}
