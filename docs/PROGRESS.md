# Engineering progress

## 2026-12-15 — Card 3: next-lesson experiment designer

- Base: main `bbfd4d9a8c84e9f3686c786944a1ec12fca8b520`. Card 3 now opens a dedicated five-field view inside the existing learning-map session. Neither the homepage path, course recommendations, peer consent nor external action allowlists changed.
- The selected diagnosis and classroom bottleneck drive the editable rule-based prefill. The after-lesson report remains blank until the teacher enters an observation. Markdown download and a print/PDF stylesheet work without a key. Going back to the map retains edits in memory; reload persistence, tracking, outcome comparison, and accounts are intentionally out of scope.
- An explicit BYOK action uses the visitor's configured provider for a bounded lesson-planning suggestion without tools or peer dispatch. Invalid, mock or failed results cannot replace teacher edits; the teacher's report is never generated. Tests used synthetic provider responses only.
- Verification: `node --test "tests/*.test.mjs"` (195 passed, 0 skipped); `node checks/build-networks.mjs /path/to/agentic-web` (pinned `c664b0f`, main and peer 0 errors). `checks/experiment-designer.py` passes the keyless browser path, download, single-page A4 output and retained edits at 390 and 1280 CSS px. Set `OAW_PARTNER_CHECK` to that pin's `check_partner.mjs` to also verify both directions against the local fixtures with matching Pages headers.
- No live provider, Cloudflare production, or teacher pilot verification. No deployment or main push. This engineering note lives outside `research/` as requested.
