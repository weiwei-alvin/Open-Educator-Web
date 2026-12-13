import test from "node:test";
import assert from "node:assert/strict";
import { LOCAL_KEYS } from "../local-store.js";
import { App } from "../script.js";
import { createWorkspaceController } from "../workspace-integration.js";
import { deleteAllLocalRecords } from "../dashboard.js";

function setup(confirmed = true) {
  const map = new Map([["unrelated","safe"], ["nsweb-dev","0"]]);
  const storage = {
    getItem: k => map.get(k) ?? null,
    setItem: (k,v) => map.set(k,v),
    removeItem: k => map.delete(k)
  };
  for (const key of Object.values(LOCAL_KEYS)) storage.setItem(key, JSON.stringify({ cycles:[{challenge:"private example"}] }));
  const downloads = [];
  const controller = createWorkspaceController({ storage, confirm:()=>confirmed, download:(...args)=>downloads.push(args) });
  App.page.draft = { challenge:"private example" };
  App.page.liveDiagnosis = { status:"diagnosis-ready", draft:App.page.draft };
  return { storage, controller, downloads, map };
}
for (const entry of ["workspace", "dashboard"]) {
  test(entry + " delete clears shared records, current diagnosis and both export formats immediately", () => {
    const {controller,storage,downloads,map} = setup();
    assert.ok(controller.savedCycle);
    const result = entry === "dashboard" ? deleteAllLocalRecords(storage) : controller.deleteAllLocalData();
    assert.equal(controller.exportSavedCycle("json").ok, false);
    assert.equal(controller.exportSavedCycle("markdown").ok, false);
    assert.equal(downloads.length, 0);
    assert.equal(controller.savedCycle, null);
    assert.equal(App.page.draft, null);
    assert.doesNotMatch(JSON.stringify(App.page.liveDiagnosis), /private example/);
    for (const key of Object.values(LOCAL_KEYS)) assert.equal(storage.getItem(key), null, key);
    assert.deepEqual([...map.keys()], ["unrelated","nsweb-dev"]);
    assert.equal(result.ok, true);
    assert.equal(App.page.configureStorage(storage), null);
  });
}
test("cancel preserves saved data and diagnosis", () => {
  const {controller, map} = setup(false);
  const before = [...map];
  assert.equal(controller.deleteAllLocalData().ok,false);
  assert.deepEqual([...map],before);
  assert.equal(App.page.liveDiagnosis.status,"diagnosis-ready");
  assert.equal(controller.exportSavedCycle("json").ok,true);
});
test("failure to remove one key is reported and does not skip other keys", () => {
  const {storage,controller,map} = setup();
  storage.removeItem = k => { if (k === LOCAL_KEYS.inquiries) throw Error("blocked"); map.delete(k); };
  assert.equal(controller.deleteAllLocalData().ok, false);
  assert.equal(storage.getItem(LOCAL_KEYS.studioDrafts), null);
  assert.equal(controller.exportSavedCycle("json").ok, false);
});
