# Production release verification

## Atlas 47.2.8 — November 26, 2026 (Central)
- Owner reviewed the preview and responded “Yes looks good”; prior authorization to promote after required validation remains applicable. This is owner design acceptance, not an independently executed native-device test.
- Release PR #262 exact head `b1aaf5f63ed50ba3ffd9053e414ce3aebf8c70dc`: production workflow 45921930797 passed all five jobs; navigation workflow 45921930806 passed. Validated ZIP artifact 15165311304.
- Protected main merged as `fa3edaa21939fa30cc7d427ef25eccc171fac8a6`; compare against exact tested head reports no changed tracked files. Rollback baseline `cd10e4716e721beea51edbb96a6288a303262f6e`.
- Independent Cloudflare deployed identity remains pending: direct chat web access was unavailable, not evidence of an outage. Existing read-only verifier checks anonymous HTML and exact main SHA; this evidence-path trigger allows the same probe to execute during release reconciliation without touching application code or altering test assertions.
- General GTAE builder confirmed paused, rotation/Leonida/private Forge schedules unchanged. Draft #261 remains separate until reconciliation and its applicable review. Do not activate authentication or claim unverified deployed state.
- Next: inspect exact reconciliation PR CI, record actual live probe response and synchronize development via reviewed PR. Resume general builder only when authorized.


## Elario rights and founder protection v1.0 — November 26, 2026 Central

PR #266 exact candidate `b538ea120a981fb88c4baeb14bd2479c114ca0df` passed all five production jobs in run 45930098959; validated ZIP artifact 15168423314. Merged protected main `0f9e1bd092f4373c91bdd264de7379e017802ded`; comparison confirms no tracked-file changes from tested candidate. Rollback baseline `fa3edaa21939fa30cc7d427ef25eccc171fac8a6`. Independent live verification run 45931250979, job 140284144412: attempt 3 returned anonymous HTML and deployment identity HTTP 200, exact revision 0f9e1bd092f4373c91bdd264de7379e017802ded, verified true at 2026-11-27T02:57:10Z. Reconciled into development via #269. No seasonal asset or navigation candidate included. Preserve guest entry and private technology.


## Thanksgiving welcome and archive — November 26, 2026 Central

PR #271 candidate `e4b0c8793bfcb15d6097af22cebc5fa0d9a0a2dc` passed all seven jobs across production run 45932501668 and seasonal run 45932501671. Validated package artifact 15169332774. Merged protected main `6d2b9e6ef13565b90a1fa1d0ccb034f736474529` with no tracked-file difference from tested candidate. Owner approved artwork and uploaded exact verified WebP; native-device visual review remains separate from CI. Welcome expires December 1 at 00:00 Central; archive retained. Rollback `0f9e1bd092f4373c91bdd264de7379e017802ded`. Request independent exact live SHA probe before claiming deployment verified. Navigation draft #267 excluded.


## Seasonal artwork visibility correction — November 26, 2026 Central

Owner iPhone screenshot revealed artwork hidden behind the welcome background despite successful decoding. PR #273 added foreground stacking, stylesheet cache revision, and hit-testing regression; all four focused workflows passed. Release #274 exact head `8221a9ff3ffdd7a05e2b19c056aa296674b77dd1` passed both production and seasonal workflows 45934169458 and 45934169474; validated package 15170881568. Initial broad Edge run timed out in unchanged VI mobile hub geometry; retry passed. Protected main `4de7bcfedb411a88f609402f6065d098e4d059fe` matches tested files. Rollback `6d2b9e6ef13565b90a1fa1d0ccb034f736474529`. Previous Thanksgiving release was independently live verified in run 45933697877. Current corrected deployment and native iPhone appearance require confirmation. Preserve gold crowned E shield per owner approval. Owner requests future focused release validation and documented equivalence for unaffected tests; no current protected gate bypass.


## November 29 — reusable preview delivery verification
Frozen release #343 (89e8f74d5e5e87815d100b02ce576bc2b0a61907) passed all six workflows and seven production jobs, plus supplemental WebKit emulation in #346. Actual Cloudflare API read 46307777562 confirms canonical main 993fed84ef19678b8c5f419693c8cedf4c6a8254 and three successful exact preview records. Production identity returned HTTP 200 with exact SHA. Preview URLs redirect to Cloudflare Access with browser-like requests; generic requests returned 403. Existing service credential pair was unavailable in 46308725666. Owner can view the protected preview; said it looks good so far, but specific release approval still pending. No new token or policy change is required for local built-site CI, which already executes offline. Do not confuse a successful deployment record with independently verified served identity. Use the existing read-only probe: python scripts/verify_live_deployment.py FULL_SHA --origin https://06aee597.gtae-online.pages.dev --attempts 1 (replace origin and SHA with actual API records on future releases). Preview-only login redirect exits 2; unverified exits 1; exact anonymous HTML and identity exits 0. No redirect following or credential output. Production default and mandatory production retry semantics unchanged. Keep the existing Cloudflare credentials, automated local browser QA, single consolidated owner review, no unnecessary service-token provisioning or Access modifications. Use existing API GET evidence when anonymous preview is protected; native owner signoff is separate. Diagnostic-only #347 is not a runtime or integration candidate. No main promotion.


## November 30 — #373 production receipt
Owner-approved release #373 merged main efa68068c69940e3072ff251df7ebcfa4b72c97d; candidate exact checks passed and main ancestry synchronized. Direct chat transport did not independently verify served identity. This read-only diagnostic PR runs the existing production probes using the current main checkout, anonymous HTTP and Chromium mobile viewport against actual public feed, never fixture or preview. Its per-map receipt separates deployment identity from actual feed and consumer observations. No secret, deployment, hosting policy, public main or feed write. A failed probe records the real stage and does not by itself establish missing permissions. Review exact job evidence; only assert actual successful checks. Retain previous verified release as history.


## December 1 UTC — #412 live identity follow-up
Production #412 merged at `fea3f63c8038fa9ba18129117d5d1ec47e087157`. Owner previously reported matching Cloudflare dashboard revision; anonymous direct chat transport could not fetch the identity JSON. This documentation-only trigger requests the existing read-only verifier against current protected main, without modifying the live site or feed. Await actual workflow receipt; do not treat this note as deployment verification. New release #424 remains frozen and unmerged.


## December 1 UTC — #424 production promotion
Owner approved #424. Exact candidate `5620e9c1ae8bbcc5cde0836a93ffeee758a2346c` passed all seven jobs of 46579342052; validated package artifact 15455320750. Main `c010b636e2d6e513e3c672195110e31bc76b391b` matches tested tracked files exactly. Rollback `fea3f63c8038fa9ba18129117d5d1ec47e087157`. The prior production revision was independently verified HTTP 200 in run 46579422417. Await actual anonymous served SHA for the new revision; do not infer deployment from the merge. Owner acceptance is not independent physical-device testing.
