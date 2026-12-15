// Shared browser-local records. Everything here stays on the teacher's
// device; nothing is sent anywhere. Keys are namespaced under "oew-".
export const LOCAL_KEYS = {
  inquiries: "oew-local-inquiries",
  cycles: "oew-growth-cycles",
  legacyCycle: "oew-growth-cycle",
  courseProgress: "oew-course-progress",
  studioDrafts: "oew-studio-drafts",
  wizardDraft: "oew-growth-wizard-draft",
  diagnosisCache: "oew-diagnosis-cache-v1",
  learningInput: "oew-learning-input-v1",
};

export function readLocal(storage, key, fallback) {
  try {
    const raw = storage?.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(storage, key) {
  try {
    storage?.removeItem(key);
  } catch {
    // Storage unavailable; nothing else to do.
  }
}

export function downloadText(filename, content, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function textList(items) {
  const ul = el("ul");
  for (const item of items || []) ul.append(el("li", "", String(item)));
  return ul;
}
