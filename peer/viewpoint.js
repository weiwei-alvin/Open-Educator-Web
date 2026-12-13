import { createPeerViewpoint } from "./peer.js";
import { PEER_CONTRACT } from "./catalog.js";

const caller = "https://open-educator-web.pages.dev";
function receive({ origin, source, data }) {
  if (origin !== caller || source !== parent) return;
  window.removeEventListener("message", receive);
  let value = null;
  try {
    if (data?.schemaVersion !== PEER_CONTRACT.schemaVersion ||
        Object.keys(data).some(k => !["schemaVersion", "summary"].includes(k)) ||
        Object.keys(data.summary).some(k => !PEER_CONTRACT.acceptedSummaryFields.includes(k)) ||
        !["group", "one-to-one"].includes(data.summary.teachingSetting)) throw Error();
    value = createPeerViewpoint(data);
  } catch { /* Respond without echoing rejected input. */ }
  parent.postMessage({ type: "oew-result-v1", value }, caller);
}
if (parent !== window && location.origin === "https://open-educator-peer.pages.dev") {
  window.addEventListener("message", receive);
  parent.postMessage("oew-ready-v1", caller);
}
