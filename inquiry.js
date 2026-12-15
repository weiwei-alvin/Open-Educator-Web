import { LOCAL_KEYS, el, downloadText } from "./local-store.js";
import { createGrowthCyclePersistence, exportGrowthCycleJson, sanitizeGrowthCycle } from "./persistence.js";
import { APPROVED_COURSES, approvedCourse } from "./approved-course-catalog.js";

export const questions = {
  challenge: "想改善哪個可觀察的表現？ · What should change?",
  method: "如何觀察？寫下任務、條件與判準 · Task, conditions and measure",
  baseline: "起點日期與整體證據 · Baseline date and group evidence",
  hypothesis: "暫時的解釋（可修改或推翻） · Tentative hypothesis",
  testMethod: "什麼結果會推翻它？ · What could contradict it?",
  moduleId: "選一門核准課程 · Choose an approved course",
  experiment: "下次只改哪一件事？ · One change to try in the next lesson",
  followUpSameMethod: "用相同判準再次觀察，記下日期與結果 · Follow-up date and comparable evidence",
  confounders: "還有哪些可能解釋？ · Other possible explanations or unknowns",
  reflection: "證據支持什麼、不能說明什麼？ · What can and can’t you conclude?",
  teacherDecision: "下一步要保留、調整、停止或改寫假設？ · Keep, adjust, stop or revise? Why?",
};
const approved = APPROVED_COURSES;

export function inquiryRecord(values, draft = false) {
  const fields = {};
  for (const key of Object.keys(questions)) {
    const value = typeof values[key] === "string" ? values[key].trim() : "";
    if ((!draft || key === "challenge") && !value) throw Error(questions[key]);
    if (value.length > 2000 || /@|\bsk-|\bbearer\s|api[_ -]?key\s*[:=]|09\d{2}[- ]?\d{3}[- ]?\d{3}/i.test(value))
      throw Error("請移除聯絡資訊與憑證，限 2000 字。Remove identifiers or credentials. Limit 2,000 characters.");
    fields[key] = value;
  }
  const course = approvedCourse(fields.moduleId);
  if (fields.moduleId && !course) throw Error("請重新選課 · Choose an approved course");
  return sanitizeGrowthCycle({ ...fields, courseId: course?.canonicalId, mode: "self-directed", draft, courseVersion: course?.version });
}

function mount(root) {
  const form = el("form", "inquiry-form");
  form.autocomplete = "off";
  const status = el("p");
  status.setAttribute("role", "status");
  const history = el("select");
  history.id = "inquiry-history";
  const label = el("label", "", "接續本機紀錄 · Resume a local record");
  label.htmlFor = history.id;
  const read = el("a", "", "閱讀選課 · Read selected course");
  const controls = {};
  let currentId;
  function showCourse() {
    const course = approved.find(m => m.id === controls.moduleId.value);
    read.hidden = !course;
    if (course) read.href = "academy.html#course=" + encodeURIComponent(course.id);
    else read.removeAttribute("href");
  }
  for (const [key, prompt] of Object.entries(questions)) {
    const field = el(key === "moduleId" ? "select" : "textarea");
    field.id = "inquiry-" + key;
    const caption = el("label", "", prompt);
    caption.htmlFor = field.id;
    controls[key] = field;
    form.append(caption, field);
    if (key === "moduleId") {
      field.add(new Option("請選擇 · Select", ""));
      for (const m of approved) field.add(new Option(m.title, m.id));
      field.addEventListener("change", showCourse);
      form.append(read);
    } else field.maxLength = 2000;
  }
  showCourse();
  // Separate namespace keeps local inquiries out of the assistant's savedCycle state.
  const store = () => createGrowthCyclePersistence({storageKey: LOCAL_KEYS.inquiries, legacyStorageKeys: []});
  function refresh() {
    history.replaceChildren(new Option("新增 · New", ""));
    try {
      for (const row of store().list().reverse())
        history.add(new Option(row.savedAt.slice(0,10) + (row.draft ? " · 草稿 Draft · " : " · ") + row.challenge.slice(0,55), row.id));
      history.value = currentId || "";
    } catch { status.textContent = "無法讀取本機紀錄 · Local storage unavailable"; }
  }
  function load(row) {
    currentId = row?.id;
    for (const [key, field] of Object.entries(controls)) field.value = row?.[key] || "";
    controls.moduleId.value = approvedCourse(row?.moduleId)?.id || "";
    showCourse();
    status.textContent = "";
  }
  history.addEventListener("change", () => {
    if (!confirm("切換會清除未儲存的輸入。Discard unsaved edits and switch?")) {
      history.value = currentId || "";
      return;
    }
    try { load(store().list().find(r => r.id === history.value)); }
    catch { status.textContent = "讀取失敗 · Could not load record"; }
  });
  function act(action) {
    const input = Object.fromEntries(Object.entries(controls).map(([key, field]) => [key, field.value]));
    let record;
    try { record = inquiryRecord(input, action === "draft"); }
    catch (error) {
      status.textContent = error.message;
      controls[Object.keys(questions).find(k => questions[k] === error.message)]?.focus();
      return;
    }
    if (action === "export") {
      downloadText("oew-inquiry.json", exportGrowthCycleJson(record), "application/json");
      return;
    }
    if (!confirm("確認已去識別化，儲存在這台裝置？Save anonymized evidence on this device?")) return;
    try {
      const result = store().save({...record, id: currentId || crypto.randomUUID()}, {confirmed: true});
      currentId = result.savedCycle.id;
      refresh();
      window.dispatchEvent(new Event("oew:inquiry-saved"));
      status.textContent = "已儲存在本機 · Saved on this device";
    } catch { status.textContent = "儲存失敗，輸入仍在 · Save failed. Your entries are still here."; }
  }
  const buttons = el("div", "actions");
  for (const [action, title] of [["draft","儲存草稿 · Save draft"],["save","儲存本輪 · Save cycle"],["export","匯出 · Export JSON"]]) {
    const button = el("button", "", title);
    button.type = "button";
    button.addEventListener("click", () => act(action));
    buttons.append(button);
  }
  form.addEventListener("submit", e => e.preventDefault());
  window.addEventListener("oew:records-deleted", () => { load(); refresh(); });
  root.append(label, history, form, buttons, status);
  refresh();
}
if (typeof document !== "undefined") {
  const root = document.querySelector("#inquiry-editor");
  if (root) mount(root);
}
