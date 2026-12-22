// Same-origin BYOK proxy for Ollama Cloud (spec §4 caller-site proxy).
// The visitor's key passes through this site's own endpoint only; it is
// forwarded to ollama.com and never stored or logged. No publisher key
// is ever substituted.

const UPSTREAM = "https://ollama.com";
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > MAX_PER_WINDOW;
}

export async function onRequest(context) {
  const { request, params } = context;
  const url = new URL(request.url);

  // Only accept browser requests from this site's own origin.
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== url.host) {
    return new Response("Forbidden origin", { status: 403 });
  }
  if (!["GET", "POST"].includes(request.method)) {
    return new Response("Method not allowed", { status: 405 });
  }
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (rateLimited(ip)) {
    return new Response("Too many requests", { status: 429 });
  }

  const segments = Array.isArray(params.path) ? params.path : [params.path];
  const rest = segments.filter(Boolean).join("/");
  if (!rest.startsWith("v1/") || rest.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  const auth = request.headers.get("Authorization");
  if (auth) headers.set("Authorization", auth);
  const contentType = request.headers.get("Content-Type");
  if (contentType) headers.set("Content-Type", contentType);
  headers.set("Accept", "application/json");

  const upstream = await fetch(`${UPSTREAM}/${rest}${url.search}`, {
    method: request.method,
    headers,
    body: request.method === "POST" ? request.body : undefined,
  });

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("Content-Type");
  if (upstreamType) responseHeaders.set("Content-Type", upstreamType);
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
