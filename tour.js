// Four-step introduction for first-time visitors. It opens only when asked, and each
// scene's animation plays once when that scene appears.

/** Wire the homepage introduction. Returns nothing when the page has none. */
export function mountTour(doc) {
  const dialog = doc.getElementById("tour");
  if (!dialog?.showModal) return;
  const byId = (id) => doc.getElementById(id);
  const scenes = [...byId("tour-scenes").children];
  const back = byId("tour-back");
  const next = byId("tour-next");
  const start = byId("tour-start");
  let current = 0;

  const show = (index) => {
    current = index;
    scenes.forEach((scene, i) => { scene.hidden = i !== index; });
    const last = index === scenes.length - 1;
    back.hidden = index === 0;
    next.hidden = last;
    start.hidden = !last;
  };

  byId("tour-open").addEventListener("click", () => {
    show(0);
    dialog.showModal();
    next.focus();
  });
  byId("tour-close").addEventListener("click", () => dialog.close());
  back.addEventListener("click", () => {
    show(current - 1);
    // Back disappears on the first scene, so keep keyboard focus on a visible button.
    (back.hidden ? next : back).focus();
  });
  next.addEventListener("click", () => {
    show(current + 1);
    (next.hidden ? start : next).focus();
  });
  start.addEventListener("click", () => {
    dialog.close();
    const input = byId("bottleneck-input");
    input.focus();
    input.select();
  });
  // A click outside the panel lands on the dialog element itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

if (globalThis.document?.getElementById("tour")) mountTour(globalThis.document);
