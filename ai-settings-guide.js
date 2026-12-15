// ai-settings-guide.js — guided three-step BYOK setup on settings.html.
// Writes the same tab-session setup the runtime reads (runtime/byok.js):
// the key lives only in sessionStorage and is cleared with the tab.
import {
  deleteByokProfile,
  getSelectedByokProfile,
  loadTabByokSetup,
  saveTabByokSetup,
  upsertByokProfile,
} from "./runtime/byok.js";

export const VERIFIED_ITEM = "oew-byok-verified";

export const SERVICES = [
  {
    id: "otari",
    name: "Otari",
    router: "https://api.otari.ai/api/v1",
    euRouter: "https://eu.api.otari.ai/api/v1",
    euKeyPrefix: "otk_v1_eu_",
    model: "alibaba/qwen3.8-flash",
    keyUrl: "https://otari.ai/dashboard#/keys",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    router: "https://openrouter.ai/api/v1",
    model: "google/gemma-4-31b-it:free",
    keyUrl: "https://openrouter.ai/settings/keys",
  },
  {
    id: "ollama",
    name: "Ollama Cloud",
    router: "https://oew-ollama-proxy.alvinthisis.workers.dev/v1",
    model: "gpt-oss:120b",
    keyUrl: "https://ollama.com/settings/keys",
  },
  { id: "custom", name: "Custom service", router: "", model: "", keyUrl: "" },
];

export function serviceById(id) {
  return SERVICES.find((s) => s.id === id) || SERVICES[0];
}

// The router a setup will actually call. An Otari EU key must go to the EU
// gateway; a custom service uses the address the teacher typed.
export function routerFor(serviceId, key, customRouter) {
  const service = serviceById(serviceId);
  if (service.id === "custom") return String(customRouter || "").trim().replace(/\/$/, "");
  if (service.euRouter && String(key || "").trim().startsWith(service.euKeyPrefix)) {
    return service.euRouter;
  }
  return service.router;
}

export function serviceForRouter(router) {
  const value = String(router || "").trim().replace(/\/$/, "");
  return SERVICES.find((s) => s.router === value || s.euRouter === value) || serviceById("custom");
}

export function isUsableRouter(router) {
  try {
    const url = new URL(router);
    return url.protocol === "https:"
      || (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
  } catch { return false; }
}

// One lightweight authenticated call. Returns a status the page can show
// without ever echoing the key.
export async function testConnection({ router, key, serviceName }, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl(`${router}/models`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return { ok: false, message: "Could not reach the service. Check the address and your connection, then try again." };
  }
  if (response.ok) return { ok: true, message: `Connected. This key works with ${serviceName}.` };
  if (response.status === 401 || response.status === 403) {
    return { ok: false, message: `The service rejected this key (HTTP ${response.status}). Check the key and try again.` };
  }
  return { ok: false, message: `The service answered HTTP ${response.status}. The key may still work; you can save and try.` };
}

function verifiedMark(router, model) { return `${router}|${model}`; }

function init() {
  const root = document.querySelector("#ai-guide");
  if (!root) return;
  const $ = (sel) => root.querySelector(sel);
  const keyInput = $("#ai-key");
  const customRouterRow = $("#ai-custom-router-row");
  const customRouterInput = $("#ai-custom-router");
  const recommendedModel = $("#ai-model-recommended");
  const recommendedLabel = $("#ai-model-recommended-label");
  const customModelInput = $("#ai-model-custom");
  const result = $("#ai-test-result");
  const statusBox = $("#ai-guide-status");

  const selectedService = () => root.querySelector("input[name='ai-service']:checked")?.value || "otari";
  const chosenModel = () => {
    const mode = root.querySelector("input[name='ai-model-mode']:checked")?.value;
    return (mode === "custom" ? customModelInput.value : recommendedModel.value).trim();
  };
  const currentSetup = () => {
    const service = serviceById(selectedService());
    const key = keyInput.value.trim();
    return {
      service,
      key,
      router: routerFor(service.id, key, customRouterInput.value),
      model: chosenModel(),
    };
  };

  let testedOkFor = "";
  const invalidateTest = () => { testedOkFor = ""; };

  function refreshService() {
    const service = serviceById(selectedService());
    customRouterRow.hidden = service.id !== "custom";
    if (service.model) {
      recommendedModel.value = service.model;
      recommendedLabel.textContent = service.model;
      root.querySelector("#ai-model-recommended-row").hidden = false;
    } else {
      root.querySelector("#ai-model-recommended-row").hidden = true;
      root.querySelector("input[name='ai-model-mode'][value='custom']").checked = true;
    }
    invalidateTest();
  }

  for (const radio of root.querySelectorAll("input[name='ai-service']")) {
    radio.addEventListener("change", refreshService);
  }
  for (const el of [keyInput, customRouterInput, customModelInput]) {
    el.addEventListener("input", invalidateTest);
  }
  for (const radio of root.querySelectorAll("input[name='ai-model-mode']")) {
    radio.addEventListener("change", invalidateTest);
  }

  $("#ai-key-toggle").addEventListener("click", (event) => {
    const show = keyInput.type === "password";
    keyInput.type = show ? "text" : "password";
    event.currentTarget.textContent = show ? "Hide" : "Show";
    keyInput.focus();
  });

  $("#ai-test").addEventListener("click", async () => {
    const { service, key, router, model } = currentSetup();
    if (!key) { result.textContent = "Paste your API key first."; keyInput.focus(); return; }
    if (!isUsableRouter(router)) {
      result.textContent = "Enter the service address first (it starts with https://).";
      customRouterInput.focus();
      return;
    }
    result.textContent = "Testing connection…";
    const outcome = await testConnection({ router, key, serviceName: service.name });
    result.textContent = outcome.message;
    testedOkFor = outcome.ok ? verifiedMark(router, model) : "";
  });

  $("#ai-save").addEventListener("click", () => {
    const { service, key, router, model } = currentSetup();
    if (!key) { result.textContent = "Paste your API key first."; keyInput.focus(); return; }
    if (!isUsableRouter(router)) {
      result.textContent = "Enter the service address first (it starts with https://).";
      customRouterInput.focus();
      return;
    }
    if (!model) { result.textContent = "Choose or type a model name first."; customModelInput.focus(); return; }
    upsertByokProfile({ name: service.name, key, router, model });
    saveTabByokSetup({ key, router, model });
    try {
      if (testedOkFor === verifiedMark(router, model)) {
        sessionStorage.setItem(VERIFIED_ITEM, testedOkFor);
      } else {
        sessionStorage.removeItem(VERIFIED_ITEM);
      }
    } catch { /* session storage unavailable; setup still saved above if possible */ }
    result.textContent = "Saved. Reloading so the assistant uses this setup…";
    location.reload();
  });

  // Prefill from an existing tab setup and show the completion state.
  const existing = loadTabByokSetup();
  if (existing.key) {
    const service = serviceForRouter(existing.router);
    root.querySelector(`input[name='ai-service'][value='${service.id}']`).checked = true;
    if (service.id === "custom") customRouterInput.value = existing.router;
    keyInput.value = existing.key;
    refreshService();
    if (existing.model && existing.model !== service.model) {
      root.querySelector("input[name='ai-model-mode'][value='custom']").checked = true;
      customModelInput.value = existing.model;
    }
    let verified = false;
    try { verified = sessionStorage.getItem(VERIFIED_ITEM) === verifiedMark(existing.router, existing.model); } catch {}
    statusBox.hidden = false;
    statusBox.innerHTML = "";
    const heading = document.createElement("strong");
    heading.textContent = verified ? "Connected" : "Saved in this tab";
    const detail = document.createElement("span");
    detail.textContent = `Service: ${service.name} · Model: ${existing.model || "site default"}`;
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "btn";
    clear.textContent = "Clear saved key";
    clear.addEventListener("click", () => {
      const profile = getSelectedByokProfile();
      if (profile) deleteByokProfile(profile.id);
      saveTabByokSetup(null);
      try { sessionStorage.removeItem(VERIFIED_ITEM); } catch {}
      location.reload();
    });
    statusBox.append(heading, detail, clear);
  } else {
    refreshService();
  }
}

if (typeof document !== "undefined") init();
