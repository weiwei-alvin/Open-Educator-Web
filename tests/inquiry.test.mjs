import test from "node:test";
import assert from "node:assert/strict";
import { inquiryRecord, questions } from "../inquiry.js";
import { APPROVED_COURSES } from "../approved-course-catalog.js";
import { exportGrowthCycleJson, createGrowthCyclePersistence } from "../persistence.js";
import { readLocalRecords, deleteAllLocalRecords } from "../dashboard.js";
import { LOCAL_KEYS } from "../local-store.js";

const sample = Object.fromEntries(Object.keys(questions).map(k => [k, "anonymous " + k]));
sample.moduleId = APPROVED_COURSES[0].id;
test("manual inquiry requires evidence on both occasions and teacher decision", () => {
  for (const key of Object.keys(sample)) assert.throws(() => inquiryRecord({...sample, [key]: " "}));
  for (const moduleId of ["unreviewed", "constructor", "<script>"]) assert.throws(() => inquiryRecord({...sample, moduleId}));
  for (const challenge of ["someone@example.org", "API key: example", "Bearer example"])
    assert.throws(() => inquiryRecord({...sample, challenge}));
  assert.equal(inquiryRecord({challenge: "Participation"}, true).draft, true);
});
test("inquiry accepts the complete approved catalog and rejects withheld or unknown IDs", () => {
  for (const course of APPROVED_COURSES) {
    const record = inquiryRecord({ ...sample, moduleId: course.id });
    assert.equal(record.moduleId, course.id);
    assert.equal(record.courseVersion, course.version);
    assert.equal(record.courseId, course.canonicalId);
  }
  assert.equal(inquiryRecord({...sample,moduleId:"MOD-C01"}).courseId, "MOD-C01");
  for (const id of ["MOD-PENDING-99", "not-a-course", "constructor"]) {
    assert.throws(() => inquiryRecord({ ...sample, moduleId: id }));
  }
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
