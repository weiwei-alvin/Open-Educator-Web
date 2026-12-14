// Read-only compatibility check. Working directory is irrelevant.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const pinned = "ddbb57adcf576c3ab1563766ee2adc59b8a990a3";
const [checkout, mode] = process.argv.slice(2);
if (!checkout || (mode && mode !== "--candidate")) {
  throw Error("Usage: node checks/build-networks.mjs <agentic-web checkout> [--candidate]");
}
const toolRoot = resolve(checkout);
const git = (...args) => {
  const r = spawnSync("git", ["-C", toolRoot, ...args], {encoding:"utf8"});
  if (r.status !== 0) throw Error("Cannot verify agentic-web checkout.");
  return r.stdout.trim();
};
const sha = git("rev-parse", "HEAD");
if (!mode && sha !== pinned) throw Error("Wrong build tool revision. Expected " + pinned);
if (git("status","--porcelain","--","skills/agentify-website")) throw Error("Modified builder or runtime.");
console.log(mode ? "Compatibility probe only" : "Pinned build", sha);
const script = resolve(toolRoot,"skills/agentify-website/scripts/build_network.mjs");
for (const [site, folder] of [["web","../"], ["peer","../peer/"]]) {
  const r = spawnSync(process.execPath, [script, "open_educator_" + site + ".hocon",
    "--manifest","agent-manifest.json","--check"], {cwd:fileURLToPath(new URL(folder, import.meta.url)),encoding:"utf8"});
  if (r.error) throw r.error;
  const output = r.stdout + r.stderr;
  const errors = output.match(/^ERROR:.*$/gm) || [];
  console.log(site, r.status === 0 ? "PASS" : "FAIL", errors.length, "errors");
  if (r.status !== 0) {
    console.error(errors.length ? errors.join("\n") : output);
    process.exitCode = 1;
  }
}
