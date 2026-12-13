# Open Educator Web — Research & Integration Progress

Last updated: 2026-12-12 (GOV-001, GOV-002, QA-001, QA-002, QA-003, MAP-001/002/003, PILOT-001, PILOT-002 acceptance complete; pilot fixes await independent re-review)
Rule: update this file after each completed work order; decisions needed go to HANDOFF.md.
All Phase gates: NEEDS REVIEW (not PASS). Author ≠ reviewer for acceptance.

## Completed

### Phase 1 — 21 discipline research (B1–B6)
- 21 disciplines × 8 files in `research/disciplines/OEW-R-01/` … `OEW-R-21/`; 434 sources.
- Authors: Muse (B1, B4–B6, R-12), agy (R-07); B2/B3 originally Codex/agy, completed/verified via Muse.
- Cross-AI reviews: 29 reports in `research/reviews/`; Critical/Major fixed with fix logs.

### Phase 2 — Knowledge integration INT-001–007
- 434 claims audited (HOLD 87; QA-003 ingested R-12 S021–S023, Barbieri merged with R-03), 760 concepts, terminology, dependencies, classification, graph 2,000 nodes / 6,173 edges.
- agy review Critical 0 / Major 7 / Minor 7, all dispositioned: `research/integration/INT-FIX-LOG-2026-12-12.md`.

### Phase 3 — Competency architecture COMP-001–005
- CD01–CD12, 78 competencies, 5 levels L1–L5, evidence matrix, diagnosis spec.
- agy review Critical 0 / Major 6 / Minor 7, all dispositioned: `research/competency/COMP-FIX-LOG-2026-12-12.md`.

### Phase 4 — Curriculum architecture CURR-001–005
- 21-course blueprint, 157 units, 6 pathways, assessment blueprint, 610-item backlog.
- agy review Critical 0 / Major 6 / Minor 7, all fixed: `research/curriculum/CURR-FIX-LOG-2026-12-12.md`.

### GOV-001 — Creator decisions 2026-12-12 + SSOT fix
- Decision record: `research/governance/GOV-001-decisions-2026-12-12.md`.
- Course approval register (research/content/publication states separated): `research/governance/course-approval-register.md`.
- Backlog: 32 items → `approved-for-draft-pilot`; 572 hold-scaling; 6 blocked; no `ready-for-writing`.
- SSOT + governance docs corrected (framework layering, D15 name, IA dual view, phase namespaces).

## Completed (QA)
- QA-001 agy spot re-verification of 3 fix logs: all Verified-with-minor-discrepancies (0 Critical/Major, 6 Minor); fix-log re-verification status cleared, gates remain NEEDS REVIEW. `research/governance/QA-001-fix-log-reverification.md`
- QA-003 R-12 S021–S023 incremental ingestion INT-001–007 complete; COMP/CURR impact documented, no status upgrades. `research/governance/QA-003-r12-ingestion.md`

### MAP-001/002/003 — Framework & graph mapping (research/mapping/)
- MAP-001 crosswalk D01–D15/45 ↔ CD01–CD12/78 ↔ OEW-D01–D05/21 disciplines: 120 relation rows
  (PARTIAL 62, RELATED 42, UNCERTAIN 5, EQ 3, NARROW 3, NONE 5); site 45/45 and CD 78/78 present,
  CD directly carried 56, needs-review-only 4, RELATED/NONE-only 18. EQ only 3 — no rename migration.
- MAP-002 4-stage→5-level migration spec + 78-row per-competency evidence CSV: candidate anchors
  Foundation≈L1, Application≈L2, Integration≈L3/L4, Innovation≈L5 ceiling; NOT direct conversion;
  teacherProgress evidence/state/goal/next, no-evidence≠not-met, no ranking/total/numeric change;
  additive data migration preserving saved cycles. Spec only, no site code change.
- MAP-003 graph mapping 63 KN ↔ INT-007 concepts: 210 rows, KN 63/63, concepts touched 201/760,
  research unmatched 1,799/2,000 listed; public-layer candidate-after-review 86 rows, rest hold/research-only.
  Public layer stays 63 nodes; unverified nodes not for formal teaching/agent advice.
- All NEEDS REVIEW, awaiting cross-AI/expert review (author ≠ reviewer); no push, no deployment.

- QA-002 P0 COURSE-11 evidence/blockers verification complete: 32 pilot items = 24 GO-CONDITIONAL (draft-only) / 8 NO-GO (U-0076/0077/0079/0082 lesson+case) pending per-concept source-trace repair + core-original (UbD/Tyler/Taba/Stenhouse/Bruner) HOLD resolution; formal isolation from 6 blocked units / 4 needs-review competencies / 8 gap-blocking verified, but concept source_ids are module-shared and several definitions mismatched; OECD S014 + Kreijkes S020 full texts located, no status upgrades, gates NEEDS REVIEW. `research/governance/QA-002-p0-evidence-blockers.md` + `QA-002-p0-pilot-verdicts.csv`

### GOV-002 — License/privacy/publication review
- Private repo: CONDITIONAL GO after 3 cleanups (exclude prompts/ logs + QA raw
  local paths, replace key-parameter NCL download URL in 2 files, add research/
  rights notice) + verify private visibility/access list.
- Public repo / website / public JSON / agent / submission: NO-GO.
  CC BY 4.0 release of research: NO-GO yet (257/434 source rows license
  not-recorded; 393 unique sources; UNESCO CC BY-SA 3.0 IGO 3 rows/2 works
  cannot be absorbed into CC BY; CAST/OECD/CEFR/DigCompEdu non-CC or
  unverified; no LICENSE/NOTICE yet).
- Sensitive scan: 0 credentials, 0 TW mobile/ID, 0 address terms, no real
  student data (fictional/deidentified only); email/card hits all false
  positives (DOI/ISBN/URL path).
- Privacy protocol gaps P-1–P-8 block real evidence collection, not private push.
- `research/governance/GOV-002-license-privacy-publication.md`; nothing pushed.

### PILOT-001 — Backward Design draft course (research/pilot/, NEEDS REVIEW)
- Five-step draft-pilot course produced: (1) theory = MOD-C01 bridge + U-0075/0078/0080/0081 lessons only,
  (2) analyze teaching needs, (3) Studio UbD practice task, (4) provisional rubric review, (5) reflect/revise;
  plus 8 synthetic cases with provisional keys, accessible-format spec, source/claim register, 32-item manifest.
- QA-002 honored: 24 GO-CONDITIONAL items produced (16 full + 8 NO-GO-unit practice/accessible skeletons only);
  8 NO-GO (U-0076/0077/0079/0082 lesson+case) excluded, not written around; six needs-review concepts named
  as gaps only; HOLD sources disclosed (Wiggins & McTighe bibliographic only, DOK secondary-labelled);
  no causal/effect claims; original writing; acceptance NOT passed (expert review + license backfill pending).
- Incomplete COURSE-11 excerpt with prerequisite gaps; gates NEEDS REVIEW; no push, no deployment.
  `research/pilot/README.md`, `PILOT-001-execution-record.md`.

### PILOT-002 — Independent acceptance by agy (research/pilot/, NEEDS REVIEW)
- Verdict ACCEPT-WITH-FIXES: Critical 2 / Major 7 / Minor 6. Raw output
  `research/pilot/PILOT-002-agy-raw-output.md`; synthesis + fix log
  `research/pilot/PILOT-002-acceptance.md`. Gate explicitly NOT PASS.
- Criticals: excluded K-0377/K-0374 smuggled via scope columns + Enduring
  understanding; non-MOD-C01 UbD template fields via studio.js without HOLD
  disclosure. Majors: Biggs K-0372 (NO-GO U-0077) taught in U-0080, K-0389
  leakage, incomplete source register, five-step chain breaks, covert rubric
  scale, no worked example + accessible overclaims, manifest imprecision.
- Fixes applied 2026-12-12 (author Muse): scope two-column, step 3 rewritten
  to MOD-C01 fields with S010/trademark tool disclosure, step 4 rubric
  rewritten as checklist+fallacy patterns+non-applicability, baseline
  worksheet E, new worked-example.md, register 13→27 rows, manifest
  precise mapping. Fixes are substantial → independent re-review required
  before expert review/teacher pilot. Status draft-pilot NEEDS REVIEW;
  no push, no deployment.

## Queued (in order)
1. Creator decision B-P0-2 (original-text verification vs authoritative-secondary support with disclosure) + per-concept trace repair / INT-001 re-verification.
2. PUSH-PREP: GOV-002 §5 cleanups → private repo push + privacy verification (parent/creator).
3. PILOT-002 fix re-review by different AI (fixes substantial; before expert review/teacher pilot).
4. LIC-001/002 license backfill (257 rows) + LICENSE/NOTICE; PRIV-001 legal review.
5. MAP review (different AI) → creator decision on CD replacing D on site + teacherProgress implementation.

## Directive reconciliation 2026-12-12 (OEW-DEC-20261212-01)
- Authoritative files read: OEW_Decision-Directive.md v1.0, OECreator-Decisions-2026-12-12.md.
- DEC-01..07 recorded; pipeline already executed GOV-001/QA-001/QA-003/MAP-001-003/QA-002/PILOT-001/GOV-002; PILOT-002 in progress.
- Corrections vs earlier working assumptions: 32 candidates NOT blanket-approved — only QA-002 eligible 24 GO-CONDITIONAL entered draft, 8 NO-GO excluded; D15 name, Open Educator OS branding, 7-vs-8 areas, phase mapping NOT decided by DEC file (remain open, reversible work only).
- OVERRIDE: creator explicitly ordered "都推送" after directive; parent pushed research/ to public GitHub main. Recorded, not undone. This supersedes DEC-03 internal-only handling for that push; future public releases still need review per GOV-002.

- 2026-12-12 創作者確認維持公開：research/ 公開推送為覆寫裁決。

## 2026-12-13 · OEW integration/oew-p0-p2 · P0 review

Base c736f5b, Node 24.24.0, 136/138 baseline. #8 invalid URL decoding fixed in
8ea7cf6, 138/138. GitHub #1–11 and #15 retained, merged PRs #12–14 predate
current two-view router. Repository now tracks issues in Open-Educator-Web.
Three independent gpt-6-luna worktrees, lead integration and release review.
Local worktree IDs below are provenance only. Public commits are in the integration branch.

| Issue / state | Ownership and evidence | Next dependency |
| --- | --- | --- |
| #15 READY_FOR_HUMAN_REVIEW | A 9992a57, docs/core-disciplines.md, System 01, knowledge-graph.json, two backlinks, five individual reviews | Creator reviews DISC-17–21 |
| #16 IN_REVIEW | A/C + lead, design prototype and docs, reference implementation, tests/agent-current-framework-contract.test.mjs | Recheck 21/5/63 and recommendations after integration |
| #17 IN_REVIEW | B d9932d8 System 02 JSON, docs and cases | #22 manual learning |
| #18 IN_REVIEW | B f4d0101 System 03 JSON, docs and rubric | #20 templates → #21 journey |
| #19 IN_REVIEW | C d43f198 System 04 JSON, docs and privacy constraints | #22, #4 and #9 → #7 |

Lead reran node --test tests/*.test.mjs after B, A and C (140, 141, 144 passes).
No package build or lint script. Historical design audits retained as dated evidence.
#20 also depends on #16. #23 planning only pending #20/#21 and scaling decision.
No pilot, deployment, content approval or change of framework IDs inferred.
