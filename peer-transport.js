// A fresh, origin-bound document per approved attempt. Never include the
// summary in the URL, referrer, cookies, window name, or a server request.
export const MAIN = "https://open-educator-web.pages.dev";
export const PEER = "https://open-educator-peer.pages.dev";
export const OPEN_STACK = "https://open-stack.pages.dev";
export const RECEIVER = PEER + "/viewpoint.html";

export function sendViewpoint(payload) {
  return new Promise((resolve, reject) => {
    if (location.origin !== MAIN) return reject(Error("Peer unavailable on this origin."));
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.title = "One-time peer viewpoint";
    frame.referrerPolicy = "no-referrer";
    frame.sandbox = "allow-scripts allow-same-origin";
    frame.src = RECEIVER;
    let sent = false;
    function finish(value) {
      clearTimeout(timer);
      window.removeEventListener("message", receive);
      frame.remove();
      if (value) resolve(value);
      else reject(Error("Peer unavailable. Continue locally."));
    }
    function receive(event) {
      if (event.origin !== PEER || event.source !== frame.contentWindow) return;
      if (!sent && event.data === "oew-ready-v1") {
        sent = true;
        event.source.postMessage(payload, PEER);
      } else if (sent && event.data?.type === "oew-result-v1") {
        finish(event.data.value);
      }
    }
    const timer = setTimeout(() => finish(null), 12000);
    window.addEventListener("message", receive);
    document.body.append(frame);
  });
}
