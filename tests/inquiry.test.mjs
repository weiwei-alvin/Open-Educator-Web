import test from "node:test";
import assert from "node:assert/strict";
import { inquiryRecord, questions } from "../inquiry.js";
import { MICRO_MODULE_INDEX } from "../micro-modules-index.js";
import { exportGrowthCycleJson, createGrowthCyclePersistence } from "../persistence.js";
import { readLocalRecords, deleteAllLocalRecords } from "../dashboard.js";
import { LOCAL_KEYS } from "../local-store.js";

const sample = Object.fromEntries(Object.keys(questions).map(k => [k, "anonymous " + k]));
sample.moduleId = MICRO_MODULE_INDEX[0].id;
test("manual inquiry requires evidence on both occasions and teacher decision", () => {
  for (const key of Object.keys(sample)) assert.throws(() => inquiryRecord({...sample, [key]: " "}));
  for (const moduleId of ["unreviewed", "constructor", "<script>"]) assert.throws(() => inquiryRecord({...sample, moduleId}));
  for (const challenge of ["someone@example.org", "API key: example", "Bearer example"])
    assert.throws(() => inquiryRecord({...sample, challenge}));
  assert.equal(inquiryRecord({challenge: "Participation"}, true).draft, true);
});
test("manual evidence survives export but stays out of assistant persistence", () => {
  const map = new Map();
  const storage = {getItem:k=>map.get(k), setItem:(k,v)=>map.set(k,v), removeItem:k=>map.delete(k)};
  const row = inquiryRecord({...sample, apiKey:"private", studentName:"private"});
  const records = createGrowthCyclePersistence({storage, storageKey:LOCAL_KEYS.inquiries});
  assert.equal(records.save(row).ok, false);
  records.save(row, {confirmed:true});
  assert.equal(createGrowthCyclePersistence({storage}).load(), null);
  const json = exportGrowthCycleJson(readLocalRecords(storage).cycles[0]);
  assert.doesNotMatch(json, /private/);
  for (const key of Object.keys(sample)) assert.equal(JSON.parse(json).cycle[key], sample[key]);
  deleteAllLocalRecords(storage);
  assert.equal(records.list().length, 0);
});
