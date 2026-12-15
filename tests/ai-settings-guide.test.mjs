import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  SERVICES, isUsableRouter, routerFor, serviceForRouter, testConnection,
} from "../ai-settings-guide.js";
import { translateText } from "../i18n.js";

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("settings page carries the guided three-step setup", async () => {
  const page = await read("settings.html");
  for (const marker of [
    'id="ai-guide"', "Step 1 · Choose an AI service", "Step 2 · Paste your API key",
    "Step 3 · Choose a model", 'value="otari"', 'value="openrouter"', 'value="ollama"', 'value="custom"',
    "https://otari.ai/dashboard#/keys", "https://openrouter.ai/settings/keys", "https://ollama.com/settings/keys",
    'id="ai-key"', 'id="ai-key-toggle"', 'id="ai-test"', 'id="ai-save"',
    "sessionStorage", 'src="ai-settings-guide.js"',
  ]) assert.ok(page.includes(marker), `settings.html has ${marker}`);
  assert.match(page, /value="otari" checked/, "Otari is the default service");
  assert.ok(page.indexOf('id="ai-guide"') < page.indexOf('id="agent-app"'),
    "guide comes before the assistant panel");
});

test("service routing: defaults, EU key, custom address", () => {
  assert.equal(SERVICES[0].id, "otari", "Otari listed first as recommended default");
  assert.equal(routerFor("otari", "otk_abc"), "https://api.otari.ai/api/v1");
  assert.equal(routerFor("otari", "otk_v1_eu_abc"), "https://eu.api.otari.ai/api/v1");
  assert.equal(routerFor("openrouter", "sk-or-abc"), "https://openrouter.ai/api/v1");
  assert.equal(routerFor("ollama", "k"), "https://oew-ollama-proxy.alvinthisis.workers.dev/v1");
  assert.equal(SERVICES.find((x) => x.id === "ollama").model, "gpt-oss:120b");
  assert.equal(routerFor("custom", "k", "https://example.com/v1/"), "https://example.com/v1");
  assert.equal(serviceForRouter("https://eu.api.otari.ai/api/v1").id, "otari");
  assert.equal(serviceForRouter("https://openrouter.ai/api/v1").id, "openrouter");
  assert.equal(serviceForRouter("https://oew-ollama-proxy.alvinthisis.workers.dev/v1").id, "ollama");
  assert.equal(serviceForRouter("https://example.com/v1").id, "custom");
  assert.ok(isUsableRouter("https://api.otari.ai/api/v1"));
  assert.ok(isUsableRouter("http://localhost:11434/v1"));
  assert.ok(!isUsableRouter("http://example.com/v1"));
  assert.ok(!isUsableRouter("not a url"));
});

test("test connection reports outcomes without echoing the key", async () => {
  const ok = await testConnection(
    { router: "https://api.otari.ai/api/v1", key: "secret-key", serviceName: "Otari" },
    async (url, opts) => {
      assert.equal(url, "https://api.otari.ai/api/v1/models");
      assert.equal(opts.headers.Authorization, "Bearer secret-key");
      return { ok: true, status: 200 };
    });
  assert.equal(ok.ok, true);
  assert.ok(!ok.message.includes("secret-key"));

  const rejected = await testConnection(
    { router: "https://api.otari.ai/api/v1", key: "bad", serviceName: "Otari" },
    async () => ({ ok: false, status: 401 }));
  assert.equal(rejected.ok, false);
  assert.match(rejected.message, /HTTP 401/);

  const unreachable = await testConnection(
    { router: "https://example.com/v1", key: "k", serviceName: "Custom service" },
    async () => { throw new Error("network"); });
  assert.equal(unreachable.ok, false);
  assert.match(unreachable.message, /Could not reach/);
});

test("guide strings translate to zh-Hant", () => {
  assert.equal(translateText("Step 1 · Choose an AI service"), "第 1 步 · 選擇 AI 服務");
  assert.equal(translateText("Test connection"), "測試連線");
  assert.equal(translateText("Connected. This key works with Otari."),
    "已連線。這把金鑰可以用於 Otari。");
  assert.equal(translateText("Service: Custom service · Model: my-model"),
    "服務：自訂服務 · 模型：my-model");
});
