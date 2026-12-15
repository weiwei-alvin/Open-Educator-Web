import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

for (const path of ["../runtime/", "../peer/runtime/"]) {
  const { ActionRegistry } = await import(path + "actions.js");
  const { Engine } = await import(path + "engine.js");
  const { TraceBus } = await import(path + "trace.js");
  const { activityText, renderActivity } = await import(path + "activity.js");
  const { websiteToolRefusal } = await import(path + "runner.js");
  const { resolveUrl } = await import(path + "remote.js");
  const scope = { base: "https://educator.example", network: "test" };
  const schema = { type: "object", properties: { value: { type: "string" } }, required: ["value"] };
  const setup = (effect, handler) => {
    const registry = new ActionRegistry();
    const ref = registry.register(scope, { name: "update", description: "Update draft", effect, inputSchema: schema }, handler);
    const plan = registry.prepare({ kind: "action", action: ref, arguments: { value: "original" } });
    return { registry, plan, entry: registry.entries.get(ref) };
  };
  test(path + "writes and irreversible operations fail closed: no handler, undefined, deny, nonboolean", async () => {
    for (const effect of ["write", "irreversible"]) {
      let calls = 0;
      const { registry, plan, entry } = setup(effect, () => { calls++; return { ok: true }; });
      assert.match(websiteToolRefusal({ isTop: true, manifest: { actions: { agentTools: ["update"] } } }, entry), /confirmation/);
      for (const confirm of [undefined, async () => undefined, async () => false, async () => "allow"]) {
        const trace = new TraceBus();
        assert.equal(await registry.execute(plan, confirm, "test", { trace }), null);
        assert.equal(trace.events.at(-1).status, "declined");
        assert.equal(trace.events.some(e => e.kind === "action_execution"), false);
      }
      assert.equal(calls, 0);
    }
  });
  test(path + "review binds destination, exact snapshot and request ID; receipt follows approval", async () => {
    let actual;
    const { registry, plan } = setup("write", (args, ctx) => { actual = { args, id: ctx.requestId }; return { ok: true }; });
    const trace = new TraceBus();
    const receipts = await registry.execute(plan, async items => {
      assert.equal(actual, undefined);
      assert.deepEqual(items[0].arguments, { value: "original" });
      assert.equal(items[0].origin, scope.base);
      assert.equal(items[0].requestId, "approved:0");
      assert.equal(trace.events.at(-1).kind, "action_review");
      assert.equal(trace.events.at(-1).status, "running");
      items[0].arguments.value = "tampered";
      plan[0].args.value = "also tampered";
      return true;
    }, "approved", { trace });
    assert.deepEqual(actual, { args: { value: "original" }, id: "approved:0" });
    assert.equal(receipts[0].requestId, "approved:0");
    assert.deepEqual(trace.events.map(e => [e.kind, e.status]), [
      ["action_review", "running"], ["action_review", "approved"],
      ["action_execution", "running"], ["action_execution", "succeeded"],
    ]);
    assert.equal(trace.events.at(-1).receipt, true);
  });
  test(path + "failed/uncertain writes never look successful; unknown write is not retried", async () => {
    let calls = 0;
    const { registry, plan } = setup("write", () => { calls++; throw Error("private data"); });
    const trace = new TraceBus();
    assert.equal((await registry.execute(plan, () => true, "first", { trace }))[0].status, "unknown");
    assert.equal(trace.events.at(-1).status, "unknown");
    await assert.rejects(registry.execute(plan, () => true, "second", { trace }), /outcome unknown/i);
    assert.equal(calls, 1);
    const refused = setup("write", () => ({ ok: false, reason: "not valid" }));
    assert.equal((await refused.registry.execute(refused.plan, () => true, "refused"))[0].status, "refused");
  });
  test(path + "peer approval is explicit and per attempt, even headless", async () => {
    const engine = new Engine({ originUrl: scope.base });
    const info = { kind: "network", peerOrigin: "peer.example", destination: "https://peer.example", requestText: "private" };
    assert.equal(await engine.requestConsent(info), "decline");
    for (const invalid of [undefined, "always", true, "decline"]) {
      engine.onConsent = () => invalid;
      assert.equal(await engine.requestConsent(info), "decline");
    }
    let calls = 0;
    engine.onConsent = () => ++calls === 1 ? "allow" : "decline";
    assert.equal(await engine.requestConsent(info), "allow");
    assert.equal(await engine.requestConsent(info), "decline");
    assert.equal(calls, 2);
    assert.equal(engine.trace.events.filter(e => e.kind === "consent" && e.status === "approved").length, 1);
    assert.ok(!JSON.stringify(engine.trace.export()).includes("private"));
  });
  test(path + "activity shows observed lifecycle and exports metadata only", () => {
    const rows = [];
    const container = { ownerDocument: { createElement: () => ({ dataset: {} }) },
      querySelector: selector => rows.find(row => selector === `[data-span="${row.dataset.span}"]`),
      appendChild: row => rows.push(row) };
    const trace = new TraceBus();
    trace.protectSecret("secret-provider-key");
    trace.addEventListener("event", e => renderActivity(container, trace.publicEvent(e.detail)));
    const a = trace.start("agent", { agent: "growth_companion", origin: "educator.example", input: "private prompt" });
    const m = trace.start("model_call", { parent: a, model: "model-secret-provider-key", routerHost: "provider.example", headers: { Authorization: "secret-provider-key" } });
    const c = trace.start("consent", { parent: a, purpose: "Peer delegation", peerOrigin: "peer.example", requestPayload: "private payload" });
    assert.match(rows.at(-1).textContent, /Waiting for your approval/);
    trace.end(c, { status: "declined", decision: "decline" });
    assert.match(rows.at(-1).textContent, /Declined — not run/);
    trace.fail(m, Error("private failure secret-provider-key"));
    trace.end(a);
    assert.equal(rows.length, 3);
    assert.match(rows[1].textContent, /provider.example.*Failed/);
    const exported = JSON.stringify(trace.export());
    for (const forbidden of ["secret-provider-key", "private prompt", "private payload", "private failure", "Authorization"]) assert.ok(!exported.includes(forbidden));
    assert.ok(activityText(trace.events[0]).includes("growth_companion"));
  });
  test(path + "cross-origin artifact references are rejected", () => {
    assert.equal(resolveUrl(scope.base, "./network.json"), scope.base + "/network.json");
    assert.throws(() => resolveUrl(scope.base, "https://unapproved.example/network.json"), /cross-origin/i);
    assert.throws(() => resolveUrl(scope.base, "//unapproved.example/network.json"), /cross-origin/i);
  });
  test(path + "activity is visible by default, outside Developer mode", async () => {
    const source = await readFile(new URL(path + "ui.js", import.meta.url), "utf8");
    assert.match(source, /<details class="ns-activity" open>/);
    assert.match(source, /id="ns-activity-rows" role="log" aria-live="polite"/);
    assert.match(source, /id="ns-activity-export"/);
    assert.ok(!source.includes('data-d="always"'));
    assert.ok(!source.includes('info.requestText.slice(0, 140)'));
  });
}
