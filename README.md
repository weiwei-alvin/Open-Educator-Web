# Open Educator Web — agentic website prototype

[Independent acceptance report](docs/audits/independent-acceptance.md) · [Issue matrix](docs/audits/acceptance-matrix.csv) · [Test output](docs/audits/acceptance-results.txt)

Open Educator Web helps language teachers turn one real classroom challenge into an evidence-based professional growth cycle.

This folder is a static, self-contained Open Agentic Web prototype. It includes a public agent network, the bundled browser runtime with OEW access controls, BYOK model settings, site actions, and a bridge that shares only public de-identified reads with other agent websites.

## Run locally

For the no-AI workflow, serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1` and open [Pathways → My classroom](http://127.0.0.1:8080/#inquiry). Enter anonymous group observations, save a draft before teaching and resume it after the lesson. The inquiry form never calls a model. Its records have a separate storage key from the assistant. Portfolio can export and delete them. Local storage is unencrypted. Avoid shared devices and identifiable data.

For the agent-enabled development server, run from the Open Agentic Web repository root with this folder available as `open-educator-web-agentified`.

```shell
node skills/agentify-website/scripts/serve_site.mjs open-educator-web-agentified --port 8080
```

Then open <http://127.0.0.1:8080/>, expand **AI model settings**, add your own provider key or connect a supported provider, and select **Save and start**.

The assistant sends the visitor's messages and the page data it reads to the LLM provider the visitor chooses. Do not enter student names, school names, class identifiers, or other identifying information.

This branch stores new profiles in sessionStorage only. Older releases may have left saved profiles on disk or loopback cookies. Clear legacy site data separately after exporting any records you want to keep. For a local check, use a key with a low spending limit. Afterwards, delete the saved setup under **Advanced settings (optional)** and close the tab.

## Verify

Run from this directory with Node 24 and Python 3 plus jsonschema. Use [agentic-web ddbb57a](https://github.com/cognizant-ai-labs/agentic-web/tree/ddbb57adcf576c3ab1563766ee2adc59b8a990a3) for both networks. Upstream c664b0f changed website tool declarations and fails on this bundled runtime contract. Upgrade generator, browser runtime and both agent tool lists together in a separate reviewed migration.

```shell
git clone https://github.com/cognizant-ai-labs/agentic-web.git /tmp/oew-tools
git -C /tmp/oew-tools checkout --detach ddbb57adcf576c3ab1563766ee2adc59b8a990a3
node checks/build-networks.mjs /tmp/oew-tools
node --test tests/*.test.mjs
python3 checks/schemas.py
node scripts/validate-curriculum-module-index.mjs
node /tmp/oew-tools/skills/agentify-website/scripts/check_partner.mjs http://localhost:8080/open_educator_web
```

The partner check requires the local server above to be running. The build check verifies the pinned revision and checks both networks. For #25, run `node checks/build-networks.mjs /path/to/separate/checkout --candidate` to measure compatibility without changing the pin.

With Python Playwright and Chromium installed, run the following synthetic checks. Set CHROMIUM to a browser executable if needed. Keep real teacher records and live provider calls out of these tests.

```shell
python3 checks/byok-session.py
python3 checks/public-origins.py --local
python3 checks/mod-c01.py
python3 checks/record-lifecycle.py
python3 checks/inquiry.py
python3 checks/peer-fixture.py
```

See the [pilot protocol](docs/pilot-protocol-qa005.md) for separate human evidence requirements.

## Network and actions

Network: `open_educator_web`

- `growth_companion` — front agent; coordinates the growth cycle.
- `challenge_diagnoser` — forms two or three testable hypotheses from baseline evidence.
- `learning_path_designer` — designs a short learning path and one-lesson experiment.
- `reflection_partner` — compares baseline and post-experiment evidence; returns keep / adjust / stop.

Site actions exposed as `website_*` tools:

| Action | Effect | Purpose |
|---|---|---|
| `get_growth_cycle_state` | read | Current draft, saved cycle, and version |
| `get_competency_framework` | read | Public RS-001 fifteen-domain (D01–D15), 45-competency framework |
| `get_curriculum_map` | read | Five-layer curriculum map, D01–D15, P0 path |
| `get_core_disciplines` | read | 21 core disciplines (L2) under 5 knowledge areas (L1), D01–D15 mapping, L3–L6 hierarchy. The structure is adopted. DISC-17–21 outlines still require content review. |
| `get_pilot_module` | read | MOD-C01 Backward Design pilot module |
| `get_demo_growth_cycle` | read | Public de-identified demo cycle |
| `set_growth_cycle_draft` | write | Replace the in-page draft; does not save permanently |
| `save_growth_cycle` | irreversible | Save in browser local storage after confirmation |

The main bridge exposes nine public reads and the peer exposes three. See [the exact allowlist](tests/public-bridge-scope.test.mjs) and [peer protocol](docs/interoperability.md). Local drafts, inquiry evidence and saved cycles are excluded.

## Workspace integration (Issues #4–#7)

`workspace-integration.js` wires the isolated modules into the guided-demo workspace:

- **Persistence (#6):** save with explicit confirmation, reload/restore guided-demo decisions on boot, Markdown/JSON export downloads, delete-all with confirmation. API keys and identifiers are sanitized out.
- **Micro-modules (#5):** the 14 candidate resources were rewritten as original OEW micro-learning modules in `micro-modules.json` (batches in `modules/`), readable in-page with no external fetch; external sources are reference-only links. All 14 modules are creator-approved (2026-12-11) and eligible for learning paths; external resources remain pending/reference-only and are not approved for reuse. Future pending modules are refused by the approval gate. `get_micro_modules` is a public read shared through the bridge. Coverage gaps remain: D03, D04, D06, D09, D13.
- **Live diagnosis validation (#4):** structured diagnosis JSON submitted in the workspace panel, or via the `diagnosis` field of the draft/save site actions, is validated (approved competency IDs, approved-only resource IDs, no citations, no numeric confidence) before entering a cycle; invalid output is rejected with the draft preserved. Limitation: the copied runtime exposes no model-output interception hook, so free-text chat replies are not validated — only structured output at those seams is. Live provider verification with a real key is still outstanding.
- **Peer viewpoint (#7)** requires a summary preview and per-attempt consent. The example uses a deterministic rule-based response. On the configured production origin the receiver runs in a separate peer frame. Other origins run the local preview. A real provider-backed viewpoint still needs separate verification.

## Curriculum P0

`curriculum-map.json` maps five layers (Foundation/Core/Applied/Specialization/Advanced) across D01–D15 with prerequisites and a highlighted P0 path. `backward-design-module.json` is the complete MOD-C01 pilot module (creator-approved 2026-12-11), connected to the grammar selected-response/free-writing demo: diagnosis shortfall -> module -> authentic practice task -> feedback/reflection -> dimension-level progress. Human-readable versions: `docs/curriculum-map.md` and `docs/modules/backward-design-for-language-teachers.md`.

`core-disciplines.json` is the foundation layer under the curriculum map: five L1 knowledge areas and twenty-one L2 core disciplines (stable ids DISC-01..DISC-21 with display numbers 01-21; 21-discipline structure adopted by creator 2026-12-12, existing content approved 2026-12-11, new discipline outlines pending review), each mapped to D01–D15 competency domains (cross-cutting layer, not a hierarchy level). Data hierarchy: L1 Domain > L2 Discipline > L3 Module > L4 Course > L5 Unit > L6 Knowledge Node; MOD-C01 is the L4 Backward Design course under DISC-09, and the 14 micro-modules are classified as L4 courses. Human-readable version: `docs/core-disciplines.md`. System 01 (Curriculum System): the 21 disciplines are a knowledge skeleton, not a fixed course order; `knowledge-graph.json` holds 63 L6 knowledge nodes stored once and referenced across disciplines/competencies/courses with 57 typed edges, and the competency framework is the system core, not the course catalog. Doctrine: `docs/system-01-curriculum-system.md`.

## Key files

- `index.html` — public page and assistant mount.
- `script.js` — page state, demo data, draft/save rules.
- `framework-data.js` — RS-001 fifteen-domain framework summary shared by page state and validation.
- `site.js` — runtime mount, greeting, and save-confirmation dialog.
- `site-actions.js` — local page actions.
- `open_educator_web.hocon` — source of truth for the agent network.
- `open_educator_web.network.json` — generated public network definition; do not edit by hand.
- `agent-manifest.json` — network, BYOK router, peer policy, and action metadata.
- `links.json` — linking metadata.
- `agent-mcp.json`, `.well-known/` — generated discovery files; do not edit by hand.
- `bridge/action-bridge.html`, `bridge/agent-manifest.json` — generated bridge files; do not edit by hand.
- `bridge/bridge-actions.js` — public reads shared with other agent sites.
- `runtime/` — bundled browser runtime with reviewed OEW changes. Preserve the policy and session storage changes on upgrades.
- `competency-framework.json`, `demo-growth-cycle.json` — public framework and demo data.
- `tests/` — Node integration tests using a scripted model; no LLM provider is called.

## Static hosting

Use HTTPS in production. Serve these public files with `Access-Control-Allow-Origin: *`:

- `/agent-manifest.json`
- `/open_educator_web.network.json`
- `/links.json`
- `/agent-mcp.json`
- `/.well-known/nsdeploy.json`
- `/.well-known/nsdeploy-agent.json`

Serve `/runtime/sandbox-worker.js` with:

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

A Netlify-compatible `_headers` file is included. Do not send `X-Frame-Options` or a `frame-ancestors` policy for `bridge/`; callers load `bridge/action-bridge.html` in a hidden frame. If the site is hosted under a subpath, prefix each `_headers` path with that subpath.

## Limits

- Static hosting only, with the skill's patched copy of the nsdeploy browser runtime.
- `set_growth_cycle_draft` is a reversible write and runs without a confirmation dialog. Saving requires confirmation because it is marked irreversible.
- Both bundled runners restrict website actions by agent at discovery, presentation and dispatch. See [ENG-001](docs/eng-001.md). An external caller running its own software is constrained by the public bridge, not by our local role filter.
- Open issue #9 describes two public reads. The existing deployed bridge also shares seven public curriculum reads. Reconcile scope before signing off.
- The LLM provider must allow browser CORS requests.
- Everything in `open_educator_web.network.json`, including agent instructions, is public.
- Public discovery was verified on the two existing origins on 2026-12-13. This integration branch and its receiver have not been released.

## RS-001 refactor

The guided demo now uses the RS-001 case: learners answer grammar multiple-choice items correctly but cannot use the target grammar accurately in free writing. The competency framework is the fifteen-domain D01–D15 working framework (45 competencies, Foundation/Application/Integration/Innovation stages) with original OEW descriptors; unlicensed external framework text is not included. The workspace shows dimension-level teacher shortfalls and baseline-to-revised/transfer progress change without ranking, certification, or a single teacher score.

Rebuild from HOCON with the pinned tool and verify generated files before release. Keep the generated network and bridge scaffolding under generator control.
