# Engineering progress

## 2026-12-15 — English / 繁體中文 language toggle

- Every page carries an EN / 繁中 toggle in the primary nav (`i18n.js`). English is the default and the review path is unchanged; the choice persists in `localStorage` (`oew-lang`) across pages, and switching reloads so each module renders in the chosen language.
- zh-Hant mode translates rendered text through a dictionary (700+ entries) plus templated-string patterns, with a MutationObserver covering dynamically rendered diagnosis options, the consent card, the three learning-map cards, and the experiment designer (including prefilled field values). Teacher-entered text matches no entry and is never rewritten. Course titles keep English with a Chinese gloss; full course-body text and internal validation errors remain English.
- Verification: `node --test "tests/*.test.mjs"` (202 passed, 0 skipped, including `tests/i18n.test.mjs`: default-English homepage has no Chinese, persistence, key-string coverage); pinned `c664b0f` build-networks main and peer PASS.

## 2026-12-15 — Multi-page site architecture

- The single page split into shareable pages: Home (`index.html`, diagnosis entry, three-card learning map, experiment designer, Trust Inspector), Academy (`academy.html`, featured courses, search, diagnostic check, course reader), Knowledge (`knowledge.html`, 21 disciplines, knowledge graph), Studio (`studio.html`), My Growth (`growth.html`, renamed from Portfolio: growth record, pathways, example case, inquiry, saved-cycle tools), About (`about.html`), AI Settings (`settings.html`, BYOK assistant). Shared static header/footer nav with `aria-current="page"`; each page loads only its own scripts.
- Legacy hashes on the homepage redirect to the owning page (`views.js`): `#academy`, `#knowledge`, `#studio`, `#portfolio`, `#example-case`, `#assistant`, `#course=<id>`, and the other former workspace anchors. Cross-page links updated throughout; My Growth need cards preset the Academy finder via `academy.html?skill=…&q=…#find`.
- Verification: `node --test "tests/*.test.mjs"` (198 passed, 0 skipped); pinned `c664b0f` `checks/build-networks.mjs` main and peer PASS 0 errors; `check_partner.mjs` OK for both networks against local fixtures. No local browser was available for visual/console smoke; page structure, nav, rename, and redirects are covered by `tests/independent-pages.test.mjs`.

## 2026-12-15 — Card 3: next-lesson experiment designer

- Base: main `bbfd4d9a8c84e9f3686c786944a1ec12fca8b520`. Card 3 now opens a dedicated five-field view inside the existing learning-map session. Neither the homepage path, course recommendations, peer consent nor external action allowlists changed.
- The selected diagnosis and classroom bottleneck drive the editable rule-based prefill. The after-lesson report remains blank until the teacher enters an observation. Markdown download and a print/PDF stylesheet work without a key. Going back to the map retains edits in memory; reload persistence, tracking, outcome comparison, and accounts are intentionally out of scope.
- An explicit BYOK action uses the visitor's configured provider for a bounded lesson-planning suggestion without tools or peer dispatch. Invalid, mock or failed results cannot replace teacher edits; the teacher's report is never generated. Tests used synthetic provider responses only.
- Verification: `node --test "tests/*.test.mjs"` (195 passed, 0 skipped); `node checks/build-networks.mjs /path/to/agentic-web` (pinned `c664b0f`, main and peer 0 errors). `checks/experiment-designer.py` passes the keyless browser path, download, single-page A4 output and retained edits at 390 and 1280 CSS px. Set `OAW_PARTNER_CHECK` to that pin's `check_partner.mjs` to also verify both directions against the local fixtures with matching Pages headers.
- No live provider, Cloudflare production, or teacher pilot verification. No deployment or main push. This engineering note lives outside `research/` as requested.
