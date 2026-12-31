# CardFitSG continuous improvement log

Last updated: 2026-12-31

## 2026-12-31 — Upcoming signup expiry notice

Fixed the 10-day notice so expired signup offers no longer hide the next deadline. Added regression checks for overlapping deadlines, offers ending today, and all offers expired. Version 2026.12.31.3.

## 2026-12-31 — Saved scenario keyboard focus

Kept keyboard focus on saved scenario actions after Use and Singapore date refreshes. Remove now focuses the next or previous action, or the scenario name field when the list is empty. Added regression checks for these transitions. Version 2026.12.31.2.

## 2026-12-31 — Spend input validation

Fixed browser validation that blocked Recalculate fit when one-off or monthly spend was not a multiple of S$50. Added a regression check for both inputs. Version 2026.12.31.1.

## 2026-12-29 — Catalog refresh

Extended the OCBC 365 and INFINITY welcome offers through 28 February 2027 and clarified the SC Simply Cash Amazon shares application dates. Next review is due 5 January 2027. Version 2026.12.29.1.

## 2026-12-10 — Installable app icon

Added a scalable manifest icon based on the existing SG favicon so browsers can use it when installing CardFitSG. Version 2026.12.10.2.

## 2026-12-10 — Top-fit dock accessibility

The dock's accessible name starts with its visible summary. A labelled navigation landmark carries the dock's sticky positioning and follows the header as it hides and reappears. Version 2026.12.10.1.

## 2026-12-09 — Catalog recheck

Reviewed all six cards against official issuer pages and terms. Removed the expired UOB Absolute Samsonite gift and refreshed the SC Simply Cash and UOB One offer notes. Catalog asOf is 2026-12-09 and reviewBy is 2026-12-28. Version 2026.12.09.1. [Issuer review](docs/CATALOG_REVIEW_2026-12-09.md).

## 2026-10-15 — Small ghost icon standard

Applied 32px ghost controls with 18px outline icons, 44px hit areas, and touch labels. Top-fit actions show Why this card, Copy link, and More options; grouped sharing and offer actions open below. Recalculate fit uses a gold outline. Version 2026.10.15.5.

## 2026-10-15 — Unified icon set and toolbars

Every control icon is one Lucide-style outline SVG. Form options and saved scenarios share a toolbar; the top fit groups why, more, copy result, and copy link in one row, with panels below. Expanded toggles change colour instead of showing a second chevron. A touch shows the tooltip under the button for 1.5 seconds. Version 2026.10.15.4.

## 2026-10-15 — Icon controls with tooltips

Secondary controls now use accessible icons with hover and keyboard-focus tooltips and touch titles. Copy feedback preserves the icons. Version 2026.10.15.3.

## 2026-10-15 — First-screen declutter

Presets, spend, horizon, goal, and Recalculate fit stay on the first screen. Cards already held, preferences, saved scenarios, compare tools, and the scoring write-up open from secondary toggles. The top fit still shows the card, issuer, four figures, signup timing, and the official product page; reasons, notes, and the extra actions open on demand and start collapsed again after each result render. Ranking, catalog data, the catalog review banner, and the soft signup banner are unchanged. Version 2026.10.15.2.

## Latest cycle: remove a saved named scenario (6 October 2026)

Each saved scenario row now has Use and Remove buttons. The accessible name
on each button includes that scenario's name. Removing a scenario deletes it
from browser storage and refreshes the list and the assumption comparison.
Saving when storage is full or unavailable says so, instead of asking for a
name. Release version: 2026.10.06.3. `data/cards.json` and the scoring engine
are untouched.

## Previous cycle: OCBC 365 November rates by date + catalog recheck (6 October 2026)

Official product pages and terms for all six cards were re-fetched on
2026-10-06; no drift since the 2 October audit. OCBC 365's revised programme
from 1 November 2026 (posting date) is now modeled as a dated `rateSchedule`
on the card: one S$800 minimum, S$160 monthly cap, 6% on dining (now incl.
fast food), groceries, land transport and petrol, 3% Watsons until 31 March
2027, and telco/utilities/streaming/EV at the 0.25% base. `CardFitEngine.cardAsOf`
resolves the terms in force on the scenario's Singapore market day; before
2026-11-01 the listed card object is returned unchanged, so ranking, compare and
pills are identical. Estimates apply the terms in force on the calculation date
to the whole horizon, and a note discloses an upcoming change inside the horizon.
asOf 2026-10-06, reviewBy 2026-10-30 (UOB Absolute's gift window ends
2026-10-31). Release version: 2026.10.06.2.

## Previous cycle: reconcile catalog audits and release renewal timing

Fetched and preserved upstream September/October audit commits b326a12 and
40e6dbe alongside CARD-09; no history was rewritten. Official OCBC and UOB
October terms were independently rechecked. The renewal line names month 13,
or says when it falls beyond the selected horizon, without changing fee cents.
Release version: 2026.10.06.1. Catalog review remains due 2026-10-16.

Review caught a UOB Absolute eligibility mismatch: a single S$2,000 purchase
cannot satisfy S$1,000 in each of two consecutive months. Declarative monthly
spend requirements now suppress the gift for an insufficient second month or
short horizon, and invalid metadata fails closed. Non-cash value remains out of
ranking. All gates pass: 255 engine, 19 freshness and 14 workflow assertions,
plus app/site/syntax checks and the actual freshness gate.

## Previous cycle: name the renewal-fee month

CARD-09 was initially held against the stale local September catalog. The
upstream October audit resolves that hold. Its fee-timing implementation and
regressions are retained in this release.

## Latest cycle: post-cliff catalog recheck (2 October 2026)

Official product pages and promotion terms for all six cards were re-fetched on
2026-10-02. Base rates, annual fees, 6/12-month issuer lookbacks, UOB One's
S$60/S$100/S$200 quarterly awards, and AMEX's six-month 3% intro (S$150 cap on
S$5,000) are unchanged. The 30 September 2026 signup windows ended. OCBC
published new welcome terms for 1 October–31 December 2026: OCBC 365 now pays
S$300 cashback on S$800 within 60 days, and INFINITY pays a 14.4% bonus on the
first S$2,000 within 60 days (capped at S$288, modeled conservatively as S$288
once S$2,000 is spent). UOB Absolute has a 1–31 October 2026 Samsonite gift
(worth S$600, non-cash, outside the ranked net). Standard Chartered Simply Cash
(new offer needs a Bonus$aver deposit bundle) and UOB One (no listed welcome
gift) now carry no signup value. OCBC 365's 1 November 2026 cashback revision is
disclosed but not yet modeled. Engine/app mechanics tests now use a frozen
30 September fixture; live-catalog tests prove ended offers rank S$0 signup
cash. Snapshot `asOf` is 2026-10-02; `reviewBy` is 2026-10-16, before the
earliest remaining end (2026-10-31). Soft signup-ending banner logic is
untouched. Version `2026.10.02.1`.

## Previous cycle: catalog recheck before the 30 September offer cliff

Official product pages and acquisition terms for all six cards were re-fetched on
2026-09-28. Base rates, annual fees, networks, 6/12-month issuer lookbacks,
UOB One's S$60/S$100/S$200 quarterly awards, AMEX's six-month S$5,000 intro,
and the dated offer ends are unchanged. OCBC's welcome terms (version
1 September 2026), UOB's July–September 2026 acquisition terms, and Standard
Chartered's April 2025–September 2026 terms still end on 30 September 2026;
those ends were not extended. Snapshot `asOf` is 2026-09-28. `reviewBy` is
2026-09-29, before that earliest end. Soft signup-ending banner logic is
untouched. Version `2026.09.28.1`.

## Earlier cycle: catalog recheck, month math, named scenarios


Official product pages and acquisition terms for all six cards were fetched on
2026-09-25. Base rates, annual fees, networks, 6/12-month issuer lookbacks,
UOB One's S$60/S$100/S$200 quarterly awards, AMEX's six-month S$5,000 intro,
and the dated offer ends are unchanged. OCBC's welcome terms (version
1 September 2026), UOB's July–September 2026 acquisition terms, and Standard
Chartered's April 2025–September 2026 terms still end on 30 September 2026;
those ends were not extended. Snapshot `asOf` is 2026-09-25. `reviewBy` is
2026-09-28, before that earliest end. Version `2026.09.25.1`.

The top-fit summary can open a month-by-month split of base cashback, intro
effect, signup cash, quarterly awards, and fees. Those displayed cents add up
to the ranked net. Non-cash gifts, and signup cash excluded in long-term mode,
stay outside that total. Named scenarios are stored locally and can be compared
without changing the active scenario's share URL. URL parsing, serialization,
and scenario persistence live in `js/scenario.js`; scoring stays in `js/engine.js`.
If a result stays open across Singapore midnight on the review date or a
promotion end, labels and eligibility recompute from the current form.

## Previous cycle: correct Simply Cash's card network


A complete six-card recheck against the official product pages and the current
OCBC, UOB, and Standard Chartered acquisition terms found one factual mismatch:
Standard Chartered's current Simply Cash card art is a World Mastercard, not a
Visa. The catalog now displays Mastercard and an engine assertion protects that
public card-detail contract. Rates, fees, reward mechanics, dated offers, and
the issuers' 6/12-month principal-card lookbacks remain unchanged. Snapshot
`asOf` is 2026-09-12; `reviewBy` remains 2026-09-25. Version `2026.09.12.1`.

## Latest cycle: announce when spend is capped

Huge URL, saved, and typed amounts still normalize to S$100,000,000, but the
form now tells visitors through an aria-live status that names the cap.
In-range amounts stay quiet. Engine math is unchanged. Version `2026.09.11.3`.

## Latest cycle: 11 September issuer recheck and shared spend bounds

Official OCBC INFINITY and Standard Chartered Simply Cash product pages still
date the modeled welcome promotions through 30 September 2026. Snapshot `asOf`
is 2026-09-11; `reviewBy` remains 2026-09-25. Version `2026.09.11.2`.

## Latest cycle: keep restored, shared, and scored spend in agreement

Scenario precedence now begins only when a recognized scenario query parameter
is present, so tracking-only links no longer replace a saved scenario with
synthetic zeroes. Explicit zero remains distinct from a missing amount.

One shared spend boundary now normalizes negative values to zero and finite
over-cap values to S$100,000,000, while rejecting missing, malformed, and
non-finite values. The visible inputs expose that same cap, and each run writes
the normalized amounts back to the form before persistence, URL encoding, and
engine scoring. Decimal amounts also survive share-link encoding without the
previous silent rounding.

The DOM-composed app harness covers tracking-only URLs, explicit URL zeroes,
recognized-but-invalid queries, saved-state repair, raw form input, exact share
encoding, persistence, and engine agreement. Static checks bind both input
maximums and the app parser to the engine's spend boundary.

## Latest cycle: reverify September issuer offers

The official OCBC, UOB, Standard Chartered, and American Express product pages
and acquisition terms were rechecked on 8 September. The six modeled cards,
cashback rates, annual fees, issuer lookbacks, and signup mechanics remain
unchanged. The catalog snapshot advanced to `2026-09-08`; its enforced
`2026-09-25` review remains ahead of the earliest dated offers.

## Latest cycle: faster first paint and amount edits

The versioned catalog preload now exactly matches the fetch. The top-fit panel,
plan, and comparison paint immediately while the full ranking waits one frame;
stale ranked paints are cancelled. Amount edits share a shorter debounce for
quicker, coalesced recalculation.

## Current state

- Branch: `main`; continuous-improvement commits are published to `origin/main` after verification.
- Runtime: zero-build static HTML/CSS/JavaScript.
- Verification on 2026-09-25: `node tools/test-engine.mjs` (222 assertions),
  `node tools/test-catalog-freshness.mjs` (19 assertions), the live
  catalog-deadline check (3 days remaining; earliest offer ends 2026-09-30),
  `node tools/test-site.mjs` (11 local references, 4 fragments), 
  `node tools/test-app.mjs` (startup through midnight refresh), and
  `node --check js/*.js`.
- Catalog snapshot: all six cards and the current OCBC/UOB/SC promotion terms
  were rechecked from official sources on 2026-09-25; `data/cards.json`
  declares `asOf` 2026-09-25 and `reviewBy` 2026-09-28 (before the earliest
  2026-09-30 offer ends). Modeled rates, fees, caps, networks, and offer ends
  were unchanged. The soft signup-ending banner from origin is kept.
- UOB One's product page on 2026-09-25 still shows fixed S$60/S$100/S$200
  quarterly awards at S$600/S$1,000/S$2,000 with 10 purchases each month.
  The separate partner, grocery, and Singapore Power cashback is still not
  modeled.
- AMEX True Cashback's official page on 2026-09-25 still shows 3% on up to
  S$5,000 of eligible spend in the first six months for new members (up to
  S$150), then 1.5%, with a S$174.40 annual fee waived for the first year.
- OCBC, UOB, and Standard Chartered acquisition terms on 2026-09-25 still
  require respectively 12, 6, and 12 months without that issuer's principal
  credit cards. The OCBC terms are version 1 September 2026 and still end on
  30 September 2026.
- Catalog review policy: recheck by 2026-09-28, before the dated offers end
  on 2026-09-30; daily CI enforces the boundary.
- Deployment version: `2026.09.25.1`.

## Latest cycle: restore current September signup windows (2026-09-01)

### Why this was selected

The enforced 30 August review date had passed, and the catalog still ended the
OCBC and Standard Chartered welcome offers on 31 August. Their official product
pages now show the same modeled offers extended through 30 September, so the
live calculator was excluding valid signup value from September scenarios.

### Changes

- Rechecked all six official product pages and the governing OCBC/UOB/SC terms.
- Extended both OCBC card offers and Standard Chartered Simply Cash through
  30 September without changing their spend, cash, gift, or issuer-lookback
  mechanics.
- Advanced the catalog snapshot to 1 September and its enforced review date to
  25 September.
- Added regression assertions for all three renewed windows and bumped the site
  to `2026.09.01.1`.

## Previous cycle: bind dated offers to official terms (2026-08-28)

### Why this was selected

The scheduled source audit found no modeled reward change, but it exposed a
verification gap: product-page links established each card's identity while
the separate acquisition terms established offer dates and 6/12-month issuer
lookbacks. Those governing terms were neither retained in the catalog nor
reachable from a recommendation.

### Changes

- Rechecked all six products and current OCBC, UOB, and Standard Chartered
  acquisition terms. Modeled rates, fees, eligibility windows, and dated
  offers remain unchanged; the audit date advances to 2026-08-28.
- Clarified OCBC 365's separate 0.5% advertising-instalment disclosure and the
  4 August start of UOB Absolute's temporary contactless bonus without adding
  either category-specific rate to generic-spend rankings.
- Added `signup.termsUrl` to every dated offer and an `Offer terms` action on
  the top recommendation.
- Extended the issuer URL boundary so a dated offer fails catalog validation
  when its terms link is missing, non-HTTPS, credentialed, or outside that
  card's official issuer domain.
- Documented the offer-terms field and bumped deployment version to
  `2026.08.28.1`.

### Verification and scores

- Test-first: engine baseline was 123 passed / 4 failed for the stale audit
  date, missing terms links, and absent validation; the app render contract
  also failed before the action existed.
- The three distinct OCBC, UOB, and Standard Chartered terms URLs each
  returned HTTP 200 from their official domains.
- Engine 128, freshness 17, app 86, site 13 references/fragments, workflow 14,
  live two-day deadline, recursive syntax, catalog/manifest JSON, and diff
  checks pass locally.
- Hosted CI run `33097431797` passed every gate; Pages run `33097430186`
  deployed successfully. The public site serves version `2026.08.28.1`, audit
  date 2026-08-28, review date 2026-08-30, all five dated terms links, and the
  `Offer terms` action. Each of the three distinct deployed terms URLs returns
  HTTP 200 from its issuer domain.
- Correctness/reliability: 7/10 -> 10/10 (offer claims now carry their own
  validated source rather than borrowing a product-page citation).
- Verifiability: 7/10 -> 10/10 (presence, issuer binding, rendering, and live
  reachability are independently checked).
- Maintainability: 8/10 -> 9/10 (the existing issuer-domain policy owns both
  product and offer URLs).
- User experience: 7/10 -> 9/10 (the exact eligibility terms are one action
  away from the recommendation).
- Performance: 10/10 -> 10/10; security/robustness: 9/10 -> 10/10.

### Lessons and process improvements

- A product page and acquisition terms support different facts; retain both
  instead of expecting one generic source URL to prove the whole model.
- Bind acquisition links to the modeled issuer at startup, before rendering,
  so catalog drift cannot silently redirect users to unrelated terms.
- The 28 August audit is useful new evidence but does not replace the final
  pre-expiry check enforced for 30 August.

### Next opportunity

Recheck the expiring OCBC and Standard Chartered offers on 30 August 2026. At
workspace scope, rotate until that enforced financial-data deadline.

## Previous cycle: share wallet and issuer history in the URL (2026-08-25)

### Why this was selected

Copy link restored spend and flags, but not cards already held or recent
issuer lookbacks. A partner reopening the URL saw signup cash that the sender
had already excluded.

### Changes

- Encode held catalog cards as `hold=` and extra recent issuers as `issuers=`.
- Boot restores those checkboxes; unknown tokens are dropped.
- Version `2026.08.25.5`.

## Previous cycle: share a scenario as a URL (2026-08-25)

### Why this was selected

Copy result pasted the generic site URL. Partners on WhatsApp could not reopen
the same one-off, monthly, horizon, and flags. Saved localStorage helped only
the same browser.

### Changes

- Encode oneOff, monthly, months, goal, fuss, optimizer, and Amex into the query.
- Boot prefers the shared URL over the last local scenario.
- Ranking `replaceState`s the canonical query so the address bar matches the screen.
- Top fit adds Copy link; Copy result now includes that same scenario URL.
- Version `2026.08.25.4`.

### Next opportunity

Recheck the expiring OCBC and Standard Chartered offers on 30 August 2026.

## Previous cycle: cancel duplicate and stale CI work (2026-08-25)

### Why this was selected

Cycle 51's code push unexpectedly launched two complete CI runs for the same
commit (`32774933691` and `32774934265`). CardFit's workflow had no concurrency
group, so duplicated events or rapid superseding pushes could consume two
hosted gates and let obsolete work continue. This was new, measured evidence
and a small compounding process fix that did not require changing dated card
facts.

### Changes

- Added a workflow/ref-scoped concurrency group with
  `cancel-in-progress: true`.
- Added a zero-dependency workflow-policy suite covering triggers, scheduled
  deadline enforcement, least privilege, timeout, supported actions/Node,
  self-execution order, and concurrency behavior.
- Made the policy suite the first CI test after Node setup.
- Runtime files, catalog facts, and deployment version remain unchanged.

### Verification and scores

- Test-first: the new policy suite failed on the absent concurrency group.
- Workflow policy 14, engine 124, catalog freshness 17, live five-day deadline,
  app 68, site references/fragments, recursive syntax, catalog/manifest JSON,
  and diff checks passed locally.
- Push CI `32775192959` passed the policy first and then every product gate;
  Pages `32775191543` also passed.
- Controlled same-ref proof: dispatch `32775252976` was cancelled when
  `32775256228` arrived two seconds later. The replacement passed all gates in
  10s.
- Correctness/reliability: 9/10 → 9/10 (runtime behavior is unchanged).
- Verifiability: 3/10 → 10/10 (policy and real cancellation both execute).
- Maintainability/process: 6/10 → 9/10 (workflow assumptions are executable).
- Performance/resources: 4/10 → 10/10 (obsolete same-ref work is cancelled).
- Security/robustness: 9/10 → 9/10 (read-only permission remains enforced).
- User experience: 9/10 → 9/10 (no calculator behavior changed).

### Lessons and process improvements

- Hosted run history is an observability surface: duplicate successful runs can
  reveal waste even when no test fails.
- A concurrency declaration deserves both a source contract and a controlled
  two-run proof; either alone leaves part of the behavior assumed.
- Process-only workflow changes should keep the runtime version stable.

### Next opportunity

Recheck the expiring OCBC and Standard Chartered offers on 30 August 2026. At
workspace scope, rotate until that enforced financial-data deadline.

## Previous cycle: fail closed on unsafe or mismatched issuer links (2026-08-25)

### Why this was selected

Catalog text was escaped consistently, but official product URLs were only
attribute-encoded before entering `href`. Encoding quotes does not make a
`javascript:` URL safe or prove that an HTTPS hostname belongs to the card's
issuer. The positional `meta.sources` fallback also had no contract tying each
URL to its corresponding card, so a reorder could send users to the wrong
bank's product page.

### Changes

- Added one issuer-domain policy covering OCBC, UOB, American Express, and
  Standard Chartered.
- Require exactly one source URL per card, absolute HTTPS, no URL credentials,
  and an exact or subdomain match for that card's issuer.
- Apply the same policy to optional per-card `officialUrl` overrides.
- Added engine contracts for unsafe schemes, issuer mismatches, lookalike
  domains, and unsafe overrides, plus app-level fail-closed startup coverage.
- Bumped deployment version to `2026.08.25.3`; card facts and dates are unchanged.

### Verification and scores

- Test-first: all four unsafe/mismatched URL fixtures passed validation, and
  the application continued startup instead of showing its safe fatal state.
- Engine 124, catalog freshness 17, app 68, site references/fragments, live
  five-day deadline sentinel, recursive syntax, catalog/manifest JSON parsing,
  and diff checks passed.
- CardFit has no package manifest, lockfile, or runtime dependency; an
  exploratory `npm audit` was therefore inapplicable and made no changes.
- Duplicate hosted CI runs `32774933691` and `32774934265` both passed the same
  commit. Pages run `32774933278` deployed successfully, and the live site
  serves version `2026.08.25.3`.
- Correctness/reliability: 5/10 → 10/10 (each source is tied to its card issuer).
- Verifiability: 4/10 → 10/10 (four URL attacks and app startup are executable).
- Maintainability: 7/10 → 9/10 (one domain policy owns both catalog URL paths).
- Performance: 10/10 → 10/10 (six tiny URL parses occur once at startup).
- Security/robustness: 3/10 → 10/10 (unsafe schemes and lookalikes fail closed).
- User experience: 6/10 → 9/10 (an “Official page” link now proves its claim).

### Lessons and process improvements

- HTML attribute escaping and URL authorization solve different problems; a
  safe `href` needs both.
- Positional metadata needs a semantic alignment check, not only equal lengths.
- Check whether a project has dependency metadata before running package-manager
  audits; zero-dependency static checks are the correct gate here.
- Two CI runs started for one push. Add ref-scoped stale-run cancellation so a
  duplicated or superseded event cannot consume two complete hosted gates.

### Next opportunity

Add tested ref-scoped concurrency cancellation to CardFit CI, then rotate until
the enforced 30 August official-source review date.

## Previous cycle: reconcile completed backlog state (2026-08-25)

### Why this was selected

State loading found that Cycle 49's style-aware comparison was fully shipped
and verified, but the prioritized table and `Next cycle` section still named
that same work as pending. Both active rows also omitted the table's Status
field. That stale handoff could send future improvement cycles back through
already-completed work, directly violating the workspace's anti-loop rule.

### Changes

- Marked the comparison and persistence work completed with its Cycle 49
  evidence instead of leaving it as priority 2.
- Marked the official-source recheck explicitly pending with its enforced 30
  August deadline.
- Replaced the stale local handoff with the only currently scheduled CardFitSG
  work and retained the instruction to rotate until the deadline.
- Runtime files, catalog facts, and deployment version remain unchanged.

### Verification and scores

- Cross-checked the backlog against the Cycle 49 log, current 65-assertion app
  baseline, and deployment version `2026.08.25.2`.
- Engine 120, catalog freshness 17, app 65, and site reference/fragment
  contracts passed. The live deadline sentinel reports five days remaining.
- Recursive JavaScript syntax, catalog/manifest JSON parsing, and diff checks
  passed.
- Correctness/reliability: 6/10 → 10/10 (planning state matches shipped state).
- Verifiability: 7/10 → 9/10 (the completed row points to its exact evidence).
- Maintainability/process: 4/10 → 10/10 (the next cycle cannot select completed work).
- Performance, security, and user experience: unchanged (no runtime change).

### Lessons and process improvements

- Completion must be reflected in every active planning surface, not only the
  narrative cycle log.
- Treat a stale `Next cycle` pointer as a real process defect because it can
  waste autonomous cycles and distort prioritization.

### Next opportunity

Recheck the expiring OCBC and Standard Chartered offers on 30 August 2026; at
workspace scope, rotate to another repository until that enforced date.

## Previous cycle: truthful style-aware card comparison (2026-08-25)

### Why this was selected

The comparison panel described every card using `flatRate`. That made UOB One
look like a 0.0% product and rounded OCBC 365's 0.25% base to 0.3%, obscuring
the conditions users most need when comparing non-flat products. The existing
app harness only checked that comparison markup existed and provided no
`localStorage`, leaving both selection and scenario recovery unverified.

### Changes

- Replaced the generic base-rate line with catalog-driven summaries for flat,
  intro-then-flat, category, and fixed-period tiered products.
- UOB One now shows its S$60–S$200 award range, three-month qualifying period,
  and S$600–S$2,000 monthly thresholds instead of `0.0% base`.
- OCBC 365 now distinguishes its exact 0.25% base from category rates up to
  6.0% and the S$800 monthly threshold. AMEX True separates its 3.0% capped
  six-month intro from the 1.5% ongoing rate.
- Expanded the VM harness with a real in-memory storage boundary. Compare
  selection, valid scenario restoration, mutually exclusive saved modes,
  malformed JSON recovery, and replacement with valid persisted state are now
  behavioral contracts.
- Bumped the deployed version to `2026.08.25.2` and clarified the README feature.

### Verification and scores

- Test-first: the new tiered-card assertion failed on the observed `UOB One ·
  0.0% base` output before the implementation.
- `node tools/test-engine.mjs`: 120 passed, 0 failed.
- `node tools/test-catalog-freshness.mjs`: 17 passed; the live sentinel reports
  five days until the enforced review date.
- `node tools/test-app.mjs`: 65 passed, up from 47. `node tools/test-site.mjs`:
  9 local references and 4 fragments passed.
- Recursive JavaScript syntax checks, catalog/manifest JSON parsing, and
  `git diff --check` passed.
- Hosted CI run `32763011108` and Pages run `32763009847` passed; the public
  site serves version `2026.08.25.2` and the style-aware comparison formatter.
- Correctness/reliability: 8/10 → 9/10 (conditional products are no longer flattened or rounded misleadingly).
- Verifiability: 7/10 → 9/10 (selection and both storage recovery paths execute in the app harness).
- Maintainability: 8/10 → 9/10 (one style dispatcher derives copy from validated catalog fields).
- Performance: 10/10 → 10/10 (six tiny synchronous summaries per render).
- Security/robustness: 9/10 → 9/10 (rendered summaries pass through HTML escaping).
- User experience: 7/10 → 9/10 (comparison now explains the qualification model at a glance).

### Lessons and process improvements

- A common field is not necessarily a common user-facing concept; rendering
  must follow the product's earning model, not merely schema availability.
- Exact sub-percent rates need two-decimal precision even when most rates fit
  the interface's one-decimal convention.
- A persistence claim should include executable storage recovery coverage, not
  just a source-string assertion.

### Next opportunity

Rotate to ChristoDay and reload its ranked backlog before selecting a new
small, test-backed reliability improvement; avoid another financial-data cycle
unless the 30 August review deadline is reached.

## Previous cycle: official-source audit and conservative disclosures (2026-08-25)

### Why this was selected

The catalog had only three days until its enforced review date, and its two
OCBC/SC signup campaigns end on 31 August. Financial correctness and a fresh
source trail outranked another interface feature. Durable state also lagged the
already-shipped comparison feature by one cycle.

### Changes

- Rechecked all six official issuer product pages plus OCBC, UOB, and Standard
  Chartered acquisition terms. Base rates, annual fees, 6/12-month issuer
  lookbacks, signup amounts/windows, UOB One fixed quarterly awards, and AMEX's
  six-month/S$5,000 intro remain unchanged.
- Recorded OCBC 365's newly advertised 1% marketing-expense rate with no usual
  minimum or cap as a disclosure. Generic-spend rankings do not assume a
  marketing category or incorrectly apply the lifestyle cap to it.
- Clarified that UOB One's estimate models the fixed quarterly award but not
  its additional partner, grocery, and Singapore Power cashback because the
  form does not collect a category mix.
- Advanced `asOf` to 2026-08-25, `reviewBy` to 2026-08-30, and deployed version
  to `2026.08.25.1`. README and this state now include Cycle 47's compare and
  local scenario-restore features.

### Verification and scores

- Test-first: four assertions failed on the stale audit/review dates and absent
  OCBC/UOB disclosures before the catalog change.
- `node tools/test-engine.mjs`: 120 passed, 0 failed (up from 117).
- `node tools/test-catalog-freshness.mjs`: 17 passed; the live sentinel reports
  five days to review and 2026-08-31 as the earliest dated offer end.
- `node tools/test-app.mjs`: 47 startup, event, eligibility, preset, dock, and
  render assertions passed. `node tools/test-site.mjs`: 9 references and 4
  fragments passed.
- Hosted CI run `32759372374` and Pages run `32759370029` passed; the live site
  serves `2026.08.25.1`, `asOf` 2026-08-25, and `reviewBy` 2026-08-30.
- Correctness/reliability: 8/10 → 10/10 (current facts and omitted-rate scope are explicit).
- Verifiability: 8/10 → 10/10 (snapshot date, next deadline, and both new disclosures are locked).
- Maintainability: 8/10 → 9/10 (conditions stay in dated catalog data, not UI code).
- Performance: 10/10 → 10/10 (data-only runtime change).
- Security/robustness: 9/10 → 9/10 (no new external boundary; estimates remain conservative).
- User experience: 8/10 → 9/10 (users can see what the generic estimate omits and why).

### Lessons and process improvements

- A new rate with different qualification/cap semantics should be disclosed,
  not inserted into a shared rate bucket that would silently inherit the wrong
  rules.
- Source audits must compare both modeled values and explicit omissions.
- Update durable state in the same shipping cycle; the comparison feature's
  missing Cycle 47 entry made prioritization noisier than necessary.

### Next opportunity

Make card comparison truthful for non-flat products: replace the current raw
`flatRate` line with style-aware summaries and add behavioral tests for compare
selection plus saved-scenario recovery.

## Previous cycle: compare cards and restore the last scenario (2026-08-18)

### Why this was selected

Rankings answered “what wins” but did not let users inspect two alternatives,
and refreshing discarded a carefully entered scenario.

### Changes

- Added side-by-side card selectors with current-scenario net estimates and
  direct official issuer links.
- Added best-effort local persistence for one-off/monthly spend, horizon,
  intent, modes, and Amex acceptance; malformed or unavailable storage fails
  closed.
- Added the top recommendation's official product link and bumped version to
  `2026.08.18.5` (`4c9478d`).

### Verification

- The app harness confirms catalog options, compare output, official links,
  and the local scenario key. The full 47 app assertions and existing engine,
  freshness, site, syntax, CI, and Pages gates passed when shipped.

### Next opportunity

Execute the official-source catalog audit before the enforced review date.

## Previous cycle: official catalog re-audit (2026-08-18)

### Why this was selected

The approved feature plan’s first cycle is the issuer audit due before
2026-08-24. OCBC and SC welcome windows still end 2026-08-31.

### Changes

- Rechecked official product pages for all six cards. Base rates, UOB One
  fixed quarterly awards, AMEX 6-month/S$5,000 intro, and 6/12-month
  lookbacks are unchanged. OCBC S$180 and SC S$100+luggage still end
  31 August 2026; UOB gifts still list 30 September 2026.
- Advanced `asOf` to 2026-08-18 and `reviewBy` to 2026-08-28.
- Top-fit card now shows remaining SGT days on dated signup value and a
  Copy result line for WhatsApp.
- Version `2026.08.18.4`.

## Previous cycle: glanceable spend presets and ranking UX

### Why this was selected

The calculator already ranked fuss-free cashback correctly, but the first
visible screen still asked users to invent amounts and then hunt for the
answer below a stacked form on phones. The honeymoon / monthly / big-trip
scenarios were buried in copy. A ranking that printed signup, rate cash, and
reasons in one dense line was accurate and unread.

### Changes

- Added three gold outline preset chips above the amount fields: Honeymoon
  S$3,500, Monthly only, and Big trip S$8,000. Chips write `#oneOff` /
  `#monthly` and call the existing live `run()` path; fields stay editable.
- Added a sticky top-fit dock under the header summarizing
  `Top fit · CARD · S$NET · RATE%`. It jumps to `#primary`, matches the
  topbar blur and gold line, tracks header auto-hide, and collapses when
  there is no spend ranking.
- Made S$ net the ranking hero, added a thin gold bar scaled to the best
  net, and moved signup / rate cash plus `rankReasons` into a
  `Why this rank` `<details>`. The `.is-top` gold ring is unchanged.
- Presentation only: engine scoring is untouched. Version is `2026.08.18.2`.

### Verification and scores

- `node tools/test-engine.mjs`: 117 passed, 0 failed.
- `node tools/test-app.mjs`: 47 startup, event, eligibility, preset, dock,
  and render assertions passed (up from 31), including honeymoon default
  state, monthly-only / big-trip live updates, dock show/hide, hero net,
  bars, and tucked reasons.
- `node tools/test-site.mjs`: local references and fragments still resolve,
  including the new `#primary` dock target.
- Recursive `node --check js/*.js`, catalog JSON, and `git diff --check`
  pass; scoring contracts were not changed.
- Correctness/reliability: 10/10 → 10/10 (no scoring change).
- Verifiability: 9/10 → 10/10 (preset, dock, and ranking presentation now
  have harness contracts).
- Maintainability: 9/10 → 9/10 (chips reuse `run()`; dock is a sibling of
  the existing sticky header).
- Performance: 10/10 → 10/10 (three buttons and one extra render string).
- Security/robustness: 9/10 → 9/10 (preset values are static; card names
  stay escaped).
- User experience: 6/10 → 9/10 (a first-screen scenario, a phone-visible
  top pick, and a scannable ranking).

### Lessons and process improvements

- A correct ranking is still a form-first page on mobile unless the answer
  can travel with the header.
- Presets should write the same fields a person would type so the live
  path stays the single source of truth.
- Keep warnings outside collapsed details: they are the line the optimizer
  and eligibility tests already treat as the visible ranking signal.

### Next opportunity

Execute the official-source catalog audit by 2026-08-24 and advance both
`asOf` and `reviewBy`.

## Previous cycle: collect issuer-level current/recent card history

### Why this was selected

Workspace rotation returned here after Seeking Biblical Truth. The scheduled
full catalog audit remains 6 days early. Cycle 43 could exclude signup value
only when one of the six catalog cards implied the issuer, so an unlisted or
recently cancelled OCBC, UOB, or Standard Chartered principal card still kept
impossible welcome value and the tool told users that history was uncollected.

### Changes

- Added `issuersWithSignupLookback()` to list unique official lookback windows
  from catalog metadata.
- Added current-or-recent principal-card checkboxes independent of the six
  wallet cards, then merged those issuers into the existing eligibility set.
- Treat catalog holdings and unlisted/recent issuer marks as the same
  current-or-recent principal-card signal.
- Drop the contradictory “history is not collected” note now that the form
  asks the lookback question.
- Documented the control and bumped the deployed version to `2026.08.18.1`.

### Verification and scores

- Test-first evidence: the engine already zeroed OCBC 365 when `existingIssuers`
  contained OCBC, but the warning still said a catalog card was “held”, the
  lookback helper did not exist, and an app scenario with only a UOB recent-
  issuer mark produced an empty issuer list.
- `node tools/test-engine.mjs`: 117 passed, 0 failed (up from 113).
- `node tools/test-app.mjs`: 31 startup, event, eligibility, and render
  assertions passed (up from 27), including rendered lookback banks and
  composed recent-issuer → ranking exclusion.
- All 117 engine assertions pass under `TZ=UTC`, `America/Los_Angeles`, and
  `Pacific/Kiritimati`; 17 freshness contracts, the live deadline check
  (6 days remaining), 14 site references/fragments, catalog JSON parsing,
  recursive syntax, and `git diff --check` pass.
- Correctness/reliability: 6/10 → 10/10 (unlisted and cancelled issuer history
  can now suppress welcome value).
- Verifiability: 7/10 → 10/10 (helper, empty-metadata, unlisted OCBC, and
  composed UOB ranking contracts cover the new path).
- Maintainability: 8/10 → 9/10 (one catalog-derived issuer list drives the form
  and keeps lookback months out of hardcoded UI).
- Performance: 10/10 → 10/10 (three extra checkboxes and a tiny issuer set).
- Security/robustness: 9/10 → 9/10 (malformed lookbacks still fail closed).
- User experience: 6/10 → 9/10 (users can resolve the 6/12-month rule without
  leaving the tool).

### Lessons and process improvements

- A binary eligibility rule is only as complete as the inputs that can set it;
  catalog wallet cards are a convenience, not the official lookback domain.
- Once the form collects a signal, stop claiming that signal is uncollected.
- Derive optional form options from validated catalog metadata so a later
  issuer lookback does not require a second hardcoded bank list.

### Next opportunity

Execute the official-source catalog audit by 2026-08-24 and advance both
`asOf` and `reviewBy`.

## Previous cycle: exclude known same-issuer signup ineligibility

### Why this was selected

The scheduled full catalog audit remains 13 days early. The application already
derived issuers from cards marked in the wallet, but the engine used that fact
only for a 10-point soft penalty. A user holding OCBC INFINITY could still be
awarded OCBC 365's S$180 signup cash even though the live promotion is only for
new OCBC cardmembers; the same gap affected Standard Chartered cash and UOB
non-cash gifts.

### Changes

- Added declarative `signup.newToIssuerMonths` lookbacks: 12 months for OCBC,
  six for UOB, and 12 for Standard Chartered, matching current official terms.
- Validate optional lookbacks as positive whole months up to 120; malformed
  direct calls fail closed with no signup value and a precise warning.
- Exclude cash and gift value when the wallet identifies the same issuer, name
  the relevant lookback, and remove the contradictory older “may be weaker”
  note while retaining the issuer-overlap ranking penalty.
- When no known same-issuer holding exists, retain eligible value but disclose
  that recent closed-card history is not collected and must be confirmed.
- Extended the app harness to carry selected wallet cards through issuer
  derivation into a real recommendation; documented the rule and bumped the
  deployed version to `2026.08.11.6`.

### Verification and scores

- Official OCBC welcome terms dated 30 June 2026 require no current principal
  OCBC card and none in the prior 12 months; UOB's updated July terms require no
  current principal UOB card and no cancellation in the prior six months;
  Standard Chartered's current promotion requires neither current nor cancelled
  principal SC cards in the prior 12 months.
- Test-first evidence: 10 assertions failed on absent catalog lookbacks/schema,
  retained S$180 OCBC and S$100 SC value, missing eligibility disclosure, and
  unsafe malformed direct calls; the eligible-spend control remained green.
- Self-review added three UOB gift and truthful-note contracts; the old soft
  eligibility note failed before it was removed.
- `node tools/test-engine.mjs`: 113 passed, 0 failed (up from 99).
- `node tools/test-app.mjs`: 27 startup, event, eligibility, and render
  assertions passed (up from 25), including composed wallet → issuer → ranking
  behavior.
- All 113 engine assertions pass under `TZ=UTC`, `America/Los_Angeles`, and
  `Pacific/Kiritimati`; 17 freshness contracts, the live deadline check, 14
  site references/fragments, catalog JSON parsing, recursive syntax, and diff
  checks pass.
- Hosted CI for `2ed0474` passed every engine, freshness, deadline, site, app,
  and syntax step in 8s; GitHub Pages deployed successfully.
- The live site responds HTTP 200 and serves `2026.08.11.6` plus the new known-
  issuer eligibility and recent-history disclosure text.
- Correctness/reliability: 4/10 → 10/10 (known issuer ineligibility removes impossible signup value).
- Verifiability: 6/10 → 10/10 (three issuers, cash/gift, schema, bypass, disclosure, and app composition are covered).
- Maintainability: 7/10 → 9/10 (one declarative lookback and generic rule replace card-specific assumptions).
- Performance: 10/10 → 10/10 (one six-item issuer set and constant-time lookup per score).
- Security/robustness: 5/10 → 9/10 (malformed eligibility metadata fails toward zero promotional value).
- User experience: 5/10 → 9/10 (rankings no longer promise known-ineligible value and name uncollected history).

### Lessons and process improvements

- An issuer-overlap penalty cannot stand in for a binary official eligibility
  rule; separate ranking preference from reward qualification.
- Model the lookback as catalog data because banks use different six- and
  twelve-month definitions even for superficially similar “new customer” copy.
- Carry financial facts through a composed app test. Pure engine correctness is
  insufficient if the form never supplies the issuer signal.
- When the UI lacks enough history to decide, preserve value only with an
  explicit disclosure rather than silently assuming eligibility.
- Verification commands are code too: a first timezone loop interpolated a
  slash-containing zone into `sed` and stopped after two green runs. Replacing
  the presentation step with `printf` completed all three zones safely.

### Next opportunity

Add issuer-level current/recent-card history independent of the six catalog
cards so users can resolve the disclosed lookback instead of only confirming it
outside the tool.

## Previous cycle: evaluate offers on Singapore's calendar date

### Why this was selected

The scheduled issuer review remains 13 days early, so another catalog audit
would repeat recent work without new evidence. Runtime review instead found
that expiring offers were compared with the browser device's local calendar
date. A user outside Singapore could therefore gain or lose a day of modeled
signup value even though the catalog and product market are Singapore-specific.

### Changes

- Changed the engine's public `todayYmd()` helper to project the current instant
  into `Asia/Singapore` using `Intl.DateTimeFormat`, matching the existing
  catalog-freshness policy.
- Kept the optional instant injectable so timezone boundaries are deterministic
  in tests while the application continues calling the helper with no argument.
- Added three contracts around the exact UTC+8 midnight boundary and across the
  Singapore market day; engine coverage increased from 96 to 99 assertions.
- Documented the market-date behavior and bumped the deployed version to
  `2026.08.11.5`.

### Verification and scores

- Test-first evidence: the pre-fix helper failed the boundary contract because
  it ignored the injected instant and read local date fields from a new device-
  timezone `Date`.
- `node tools/test-engine.mjs`: 99 passed, 0 failed.
- The same 99 assertions also pass under `TZ=UTC`, `TZ=America/Los_Angeles`, and
  `TZ=Pacific/Kiritimati`, proving host timezone independence across UTC−7 to
  UTC+14.
- The full freshness, site, app, JSON, recursive syntax, diff, hosted CI, Pages,
  and live-version results are recorded in the Cycle 136 completion summary.
- Correctness/reliability: 7/10 → 10/10 (offer expiry follows the market day).
- Verifiability: 6/10 → 10/10 (both sides of UTC+8 midnight and three hostile
  host timezones are exercised directly).
- Maintainability: 8/10 → 9/10 (runtime and CI now use the same named market
  timezone convention).
- Performance: 10/10 → 10/10 (one formatter call during initial rendering).
- Security/robustness: 8/10 → 9/10 (device settings cannot shift promo state).
- User experience: 7/10 → 10/10 (traveling users see Singapore offer dates).

### Lessons and process improvements

- A market-specific financial catalog needs an explicit market clock; local
  date getters silently make user location part of the recommendation model.
- Injecting the instant into date helpers makes midnight boundaries testable
  without global fake timers.
- Run date contracts under multiple hostile `TZ` values even when the unit
  cases pass, because that proves independence from the surrounding process.

### Next opportunity

Rotate to AlpArcade and audit runtime persistence plus browser failure isolation
for the next small, reproducible correctness or verification gap.

## Previous cycle: model UOB One as fixed quarterly awards

### Why this was selected

The scheduled full catalog audit remains 13 days early. Engine review exposed a
current financial correctness bug instead: UOB One's S$60/S$100/S$200 fixed
quarterly awards were represented only as 3.33% rate proxies. The engine applied
that rate to every dollar above a tier threshold, substantially overstating
cashback between thresholds even though exact-threshold tests stayed green.

### Changes

- Added declarative `periodCashback` values of S$60, S$100, and S$200 to the
  three UOB One tiers while retaining the issuer's “up to 3.33%” display proxy.
- Fixed-tier scoring now multiplies the selected award by complete qualifying
  periods rather than multiplying a percentage by actual monthly spend.
- Validates fixed awards as non-negative numbers and requires a valid
  `qualifyingPeriodMonths`; malformed direct calls fail closed to zero category
  value with an explicit warning.
- Added nine catalog, schema, between-threshold, upper-tier, direct-call, and
  disclosure assertions; engine coverage increased from 87 to 96.
- Clarified the fixed-award feature and bumped version to `2026.08.11.4`.

### Verification and scores

- Official issuer evidence: UOB's current product page and promotion terms both
  state that S$600/S$1,000/S$2,000 monthly tiers earn fixed S$60/S$100/S$200
  cashback per qualifying quarter after three statement months with ten
  purchases each month.
- Test-first evidence: eight initial assertions failed on missing catalog data,
  absent validation, all four between/above-threshold calculations, unsafe
  direct-call fallback, and missing disclosure. Self-review added a ninth red
  contract for fixed awards without a qualifying period.
- At S$800/month, modeled annual UOB One cashback fell from S$320 to S$240; at
  S$1,200 it fell from S$480 to S$400; at S$1,999 it fell from about S$800 to
  S$400. S$2,500 remains correctly capped at S$800 across four quarters.
- `node tools/test-engine.mjs`: 96 passed, 0 failed.
- All 17 freshness contracts passed; the live deadline check still reports 13
  days until review. Fourteen site references/fragments and 25 app startup,
  event, and render assertions passed.
- Catalog JSON parsing, recursive syntax, and diff checks passed; hosted CI,
  Pages, and live-version evidence are recorded in the Cycle 127 completion
  summary.
- Correctness/reliability: 4/10 → 10/10 (cashback is now constant within each
  award band instead of rising beyond the published fixed award).
- Verifiability: 6/10 → 10/10 (thresholds, between-threshold points, the top
  band, schema dependencies, and bypassed validation are directly covered).
- Maintainability: 7/10 → 9/10 (fixed periodic economics are declarative and
  reusable rather than encoded by card identity).
- Performance: 10/10 → 10/10 (constant-time fixed-period arithmetic replaces
  constant-time percentage arithmetic).
- Security/robustness: 7/10 → 9/10 (malformed fixed-award metadata cannot
  silently reactivate the overstating percentage proxy).
- User experience: 5/10 → 10/10 (optimizer rankings no longer promise
  impossible base cashback for ordinary between-tier spend).

### Lessons and process improvements

- Exact-threshold tests can validate a percentage proxy accidentally; every
  tiered fixed award needs at least one between-threshold contract.
- “Up to N%” marketing language is not always the calculation primitive. Model
  the actual award mechanism and retain the percentage only as disclosure.
- When new metadata changes arithmetic, validate both its value and the fields
  needed to interpret its time unit before accepting the catalog at startup.

## Previous cycle: bound intro cashback by its acquisition window

### Why this was selected

The scheduled full catalog audit remains 13 days early. Engine review exposed
a current correctness bug instead: `introMonths` was catalog-validated but
never used. AMEX True Cashback therefore applied 3% to the first S$5,000 even
when low recurring spend reached that amount after the six-month welcome
window, and it also awarded the new-member rate to an already-held card.

### Changes

- Limits intro-eligible spend to the one-off purchase plus recurring spend in
  the lesser of the scenario horizon and declared intro months.
- Applies the standard rate to all later or above-cap spend and names the month
  window in result notes.
- Excludes new-member intro rates when the card is already in the wallet.
- Makes malformed direct-call intro windows fail safely to the standard rate
  with an explicit warning instead of extending promotional value.
- Added eight official-term, six-/twelve-month, disclosure, invalid-metadata,
  and existing-card assertions; engine coverage increased from 79 to 87.
- Documented the model and bumped version to `2026.08.11.3`.

### Verification and scores

- Official issuer evidence: AMEX's live True Cashback page states 3% on up to
  S$5,000 of eligible purchases in the first six months for new card members,
  then 1.5% on subsequent eligible purchases.
- Test-first evidence: the initial contracts left the six-month case green but
  failed four times on the 12-month amount, missing window disclosure, unsafe
  direct-call value, and absent warning.
- At S$500/month, twelve-month modeled cashback fell from S$165 to the correct
  S$135 (S$90 intro plus S$45 standard); six months remain S$90.
- An already-held card now models S$45 across six months instead of incorrectly
  awarding S$90 of new-member value.
- `node tools/test-engine.mjs`: 87 passed, 0 failed.
- All 17 freshness contracts passed; the live deadline check still reports 13
  days until review. Fourteen site references/fragments and 25 app startup,
  event, and render assertions passed.
- Catalog JSON parsing, recursive syntax, and diff checks passed; hosted CI,
  Pages, and live-version evidence are recorded in the Cycle 117 completion
  summary.
- Correctness/reliability: 5/10 → 10/10 (both spend and membership eligibility
  now obey the declared acquisition window).
- Verifiability: 7/10 → 10/10 (window boundary, later spend, direct bypass, and
  tenure all have exact contracts).
- Maintainability: 7/10 → 9/10 (the existing catalog field finally owns the
  engine rule rather than remaining dead metadata).
- Performance: 10/10 → 10/10 (constant-time arithmetic only).
- Security/robustness: 7/10 → 9/10 (malformed direct inputs remain finite and
  fail toward lower promotional value).
- User experience: 7/10 → 10/10 (rankings and notes no longer overstate a
  time-limited or new-member-only offer).

### Lessons and process improvements

- A validated field is not a behavioral contract until a boundary test proves
  the calculation consumes it.
- Promotional spend needs both a monetary cap and a temporal cap; applying only
  the first can overstate low-cadence users most severely.
- “Already hold” must suppress acquisition economics, not only signup cash.

## Previous cycle: count only complete qualifying quarters

### Why this was selected

The scheduled catalog audit is not due until 2026-08-24, so repeating it after
two days would be a low-information loop. The remaining engine edge was real:
UOB One's 3.33% proxy accrued cashback for every horizon month even though its
S$60/S$100/S$200 award requires a complete qualifying quarter. Direct callers
could therefore claim impossible value at one or two months and overcount a
trailing partial quarter at four or five months.

### Changes

- Added a declarative `qualifyingPeriodMonths: 3` catalog property to UOB One
  rather than hard-coding card identity in the engine.
- Validated optional qualifying periods as positive whole months from one to
  twelve.
- Limited optimistic category cashback to complete qualifying periods while
  preserving base-rate one-off handling and all 6/12/24-month UI results.
- Added a precise warning when an arbitrary direct-call horizon contains an
  incomplete period.
- Made `scoreCard` fall back safely when called directly with an invalid period,
  preventing `NaN` even if catalog validation was bypassed.
- Added eight catalog, validation, complete/partial-period, disclosure, and
  direct-call assertions; documented the behavior and bumped version to
  `2026.08.11.2`.

### Verification and scores

- Official-source evidence: UOB's live product page still describes quarterly
  S$60/S$100/S$200 cashback based on the applicable monthly spend and minimum
  10 purchases for each qualifying quarter.
- Test-first evidence: six of the first seven new assertions failed—the absent
  catalog period, absent validation, two incorrect partial-horizon amounts, and
  two missing warnings. The unchanged 12-month S$400 result already passed.
- A follow-up adversarial direct-call assertion reproduced `NaN` with a zero
  period before the calculation guard was added.
- `node tools/test-engine.mjs`: 79 passed, 0 failed (up from 71).
- Two months at S$1,000 now model S$0 instead of ~S$66.67; four months model one
  complete S$100 quarter instead of ~S$133.33; twelve months remain S$400.
- Process failure: the first combined gate tried to parse a nonexistent
  `package.json`, revealing stale “manifest JSON” verification wording in this
  dependency-free repo. The gate and historical state now name only the tracked
  catalog JSON.
- All freshness, deadline, site, app, catalog JSON, recursive syntax, and diff
  gates pass; the catalog check still reports 13 days until its scheduled
  review.
- Correctness/reliability: 6/10 → 10/10 (cashback now follows the award period,
  not a fractional-quarter proxy).
- Verifiability: 8/10 → 10/10 (schema, complete periods, partial periods,
  warnings, and bypassed validation are directly covered).
- Maintainability: 7/10 → 9/10 (period semantics are declarative and reusable).
- Performance: 10/10 → 10/10 (constant-time arithmetic replaces constant-time
  arithmetic).
- Security/robustness: 8/10 → 9/10 (invalid public-helper input remains finite
  and estimates no longer overclaim rewards).

### Lessons and process improvements

- Percentage proxies for periodic lump-sum rewards must be bounded by complete
  qualification periods; warnings alone do not correct the estimate.
- Product-specific timing belongs in validated catalog data so the engine stays
  generic.
- Public pure helpers need safe arithmetic even when their normal caller has
  already validated the catalog.

## Previous cycle: align opposing mode events with rendered rankings

### Why this was selected

Fuss-free and optimizer checkboxes are intentionally mutually exclusive, but the app's generic `change` listener was registered before the listener that corrected the opposing checkbox. A user click therefore rendered once from a transient state where both modes were enabled, then changed only the visible checkbox state. The ranking could disagree with the controls until another event.

### Changes

- Extended the dependency-free app harness to retain ordered event listeners, dispatch real form events, and record every scenario sent to the recommendation engine.
- Added eight event assertions covering mutual exclusion in both directions, exactly one render per change, and agreement between corrected checkbox state and engine mode flags.
- Registered the two mutual-exclusion handlers before the existing generic change handler, so correction happens before the single ranking render.
- Bumped the deployed version to `2026.08.11.1`.

### Verification and scores

- Test-first evidence: enabling optimizer mode unchecked the fuss-free box but the captured recommendation scenario still had `preferFussFree: true`, reproducing the UI/ranking mismatch.
- `node tools/test-engine.mjs`: 71 passed, 0 failed.
- `node tools/test-catalog-freshness.mjs`: 17 boundary, scheduling, and runtime-policy assertions passed.
- `node tools/catalog-freshness.mjs`: reports 13 days remaining before review and the 2026-08-31 earliest offer end; the deterministic deadline contract still fails on 2026-08-24 as required.
- `node tools/test-app.mjs`: 25 startup, event, and render assertions passed, up from 17.
- `node tools/test-site.mjs`: 9 local references and 5 fragments verified.
- Local runtime: Node `v24.14.1`.
- Recursive `node --check` across `js/` and `tools/`: passed.
- Catalog JSON parsing: passed.
- `git diff --check`: passed.
- Correctness/reliability: 10/10 (rendered ranking and visible mode state now come from the same corrected event).
- Verifiability: 10/10 (ordered dispatch, engine scenario capture, mutual exclusion, and render counts are explicit).
- Maintainability: 9/10 (one listener-order invariant preserves the existing generic handler without duplicate mode code).
- Performance: 10/10 (each toggle still triggers exactly one recommendation/render pass).
- Security/robustness: 9/10 (no external boundary changed; catalog and input guards remain intact).
- User experience: 10/10 (users cannot see optimizer controls paired with a fuss-free-influenced ranking, or vice versa).

### Lessons and process improvements

- Listener registration order is observable application state when handlers mutate inputs consumed by later handlers.
- A DOM harness that only records `addEventListener` calls cannot verify interaction correctness; ordered dispatch and downstream scenario capture expose transient-state bugs cheaply.
- Assert one render as well as final flags: calling `run()` again inside corrective handlers would hide the mismatch but double work and briefly paint the wrong result.

## Previous cycles

- Cycle 45: shipped spend-preset chips, a sticky mobile top-fit dock, and
  glanceable ranking bars without changing engine math.
- Cycle 44: collected issuer-level current/recent principal-card history so
  unlisted and cancelled cards can exclude official welcome value.
- Cycle 43: excluded known same-issuer signup cash and gifts using official
  6/12-month lookbacks.
- Cycle 41: modeled UOB One's fixed quarterly awards across threshold bands and
  rejected incomplete fixed-period metadata.
- Cycle 40: bounded AMEX welcome cashback by its six-month/new-member window.
- Cycle 39: limited UOB One optimizer value to complete declarative qualifying
  quarters across arbitrary engine horizons.
- Cycle 38: aligned opposing mode events with exactly one corrected ranking render.
- Cycle 37 (`699fa42`): upgraded CI actions to v7 and moved project tests to Node 24 LTS.
- Cycle 36 (`aa2e66f`): added a deterministic catalog review deadline and daily CI sentinel.
- Cycle 35 (`28bc6bc`): surfaced official UOB One statement-month and qualifying-quarter conditions in optimizer results.
- Cycle 34 (`05833f8`): executed real app startup/rendering and failure paths in a dependency-free VM harness.
- Cycle 33 (`d64dcf9`): honored 30/60-day signup windows and applied spend hurdles to non-cash gifts; assertions increased from 63 to 68.
- Cycle 32 (`c8d877b`): added zero-dependency static deployment checks and wired them into CI.
- Cycle 31 (`13bf421`): refreshed all six cards from official sources, expanded representation, and increased engine assertions from 39 to 63.
- Cycle 30 (`cd20640`): accounted for repeated annual fees across arbitrary horizons; assertions increased from 34 to 39.
- Cycle 29 (`de57158`): added least-privilege GitHub Actions coverage for engine and syntax checks.
- Cycle 28 (`062eaea`): validated catalog snapshots before ranking/rendering; assertions increased from 29 to 34.
- Cycle 27 (`73407b8`): normalized invalid horizons, added strict calendar parsing, and made malformed promotion windows fail closed; assertions increased from 23 to 29.

## Prioritized opportunities

| Priority | Opportunity | Category | Impact | Effort / risk | Evidence / dependency | Status |
|---|---|---|---|---|---|---|
| — | Recheck and extend the OCBC and SC offers into September | Process / data | High | Small / low | Official pages now end all three offers on 2026-09-30; freshness, engine, app, site, and workflow checks pass on the 2026-09-01 snapshot | Completed in Cycle 56 |
| — | Bind each dated offer to its issuer's official acquisition terms | Correctness / security / UX | High | Small / low | Engine 128 and app 86 cover required issuer-bound URLs and the top-fit action; all three distinct links returned HTTP 200 | Completed in Cycle 55 |
| — | Add ref-scoped stale/duplicate CI cancellation | Process / efficiency | Medium | Small / low | Controlled dispatch 32775252976 cancelled; replacement 32775256228 passed | Completed in Cycle 52 |
| — | Validate official URLs against each card issuer | Correctness / security | High | Small / low | Engine 124 and app 68 reject schemes, lookalikes, mismatches, and unsafe overrides | Completed in Cycle 51 |
| — | Make compare summaries style-aware and behaviorally test selection/persistence | Correctness / UX / tests | Medium-high | Small / low | Cycle 49 derives all four earning styles and exercises 65 app/storage assertions | Completed in Cycle 49 |
| — | Glanceable spend presets, sticky top-fit dock, ranking bars | UX | Medium | Small / low | 47 app assertions cover presets, dock show/hide, hero net, and tucked reasons | Completed in Cycle 45 |
| — | Collect issuer-level current/recent card history | Correctness / UX | Medium-high | Small-medium / low | Unlisted and cancelled principal cards now set the same eligibility set as catalog holdings | Completed in Cycle 44 |
| — | Exclude known same-issuer signup ineligibility | Correctness / safety | High | Small-medium / low | 117 engine and 31 app assertions cover official 6/12-month rules, cash/gift suppression, schema, bypass, and composition | Completed in Cycle 43 |
| — | Model fixed quarterly awards between UOB One thresholds | Correctness / safety | High | Small-medium / low | Nine contracts cover fixed bands, schema dependencies, and direct-call fallback | Completed in Cycle 41 |
| — | Apply intro rates only inside their acquisition window | Correctness / safety | Medium-high | Small-medium / low | Eight contracts cover time, cap, tenure, disclosure, and direct-call fallback | Completed in Cycle 40 |
| — | Model qualifying-quarter completeness for arbitrary horizons | Correctness / safety | Low-medium | Medium / medium | Declarative three-month periods now exclude incomplete quarters and preserve standard horizons | Completed in Cycle 39 |
| — | Align opposing optimizer/fuss-free toggle events | Correctness / UI tests | Medium | Small / low | Ordered event tests prove corrected controls reach the single ranking render | Completed in Cycle 38 |

## Next cycle

Local next: recheck all dated offers by 2026-09-28, before they end on
2026-09-30. Do not extend an end date unless the official terms say so.


## 2026-10-07 — Copy named spending comparisons

The saved-scenario comparison can be copied as plain text using the displayed estimated nets, with gifts described separately. Copy does not modify the active scenario URL; invalid selections disable copying and clipboard denial gives recovery guidance. All app, engine (285 assertions), catalog, site and workflow gates passed. Newer upstream catalog/rate-switch and named-scenario removal work was retained.


## 2026-10-07 — Bound the next Singapore midnight refresh

The market-date timer is capped at one day. Future-pinned clocks cannot overflow a browser timer and cause a rapid refresh loop. A timer-capture regression checks the bound. Validation: app and 285 engine assertions passed; official catalog dates and date-gated issuer terms remain unchanged. Version 2026.10.07.2.


## 2026-10-07 — Report saved-scenario replacement and eviction

Named-scenario saves distinguish Updated from Saved and disclose the oldest scenario removed by the existing storage cap. The store returns replacement/eviction metadata without changing scoring or catalog facts. Validation: app, 285 engine, freshness, site and workflow gates passed, including replacement and cap-eviction fixtures. Version 2026.10.07.3.

## 2026-10-07 — Offer selectable text when comparison copying fails

A rejected/unavailable clipboard reveals and selects the complete plain-text scenario comparison in a readonly field, including the gift and educational caveats. A new comparison clears the fallback. App, 285 engine assertions, freshness, site and workflow gates passed. Catalog facts and ranking math stay unchanged.

## 2026-10-10 — Pin soft signup-ending banner boundaries

The soft banner itself shipped in PR #8 (32aca79); this adds frozen-date app tests at exactly 10 days (shown), 11 days (hidden), and on/after reviewBy with a near signup end (overdue copy wins). Catalog facts, data/cards.json and the engine are unchanged. Version 2026.10.11.2 (after merging main). Built with Codex CLI.

## 2026-10-11 — Preserve named scenarios after a failed storage read

Saving stops with a storage failure when existing named scenarios cannot be read or parsed. It no longer treats that failure as an empty collection and overwrites previous scenarios. Dated catalog facts are unchanged.

Validation: App/storage regression, 285 engine assertions, catalog freshness, site and workflow gates.

## 2026-10-11 — Reject invalid named-scenario storage shapes

A valid JSON value that is not a scenario array is now a storage failure. Save and delete cannot replace such a value with an empty or newly created list. Newer upstream frozen-date signup-banner checks were retained; catalog facts stay unchanged.

Validation: App/storage regressions, 285 engine assertions, catalog freshness, site and workflow gates.

## 2026-10-13 — Protect named scenarios from malformed stored entries

Reject malformed named rows and duplicate IDs before saving or deleting. A valid neighboring scenario can no longer be silently lost during filtering. Catalog facts stay unchanged.

Validation: App/storage, 285 engine assertions, freshness, site and workflow gates passed.


## 2026-10-13 — Keep clipboard feedback on the current comparison

Delayed clipboard success or rejection cannot restore feedback or focus a fallback after the saved comparison changes or disappears. Each copy captures its text, and only the latest request for the current comparison may update the interface.

Validation: deterministic deferred-clipboard regressions cover out-of-order success/rejection and deleting a comparison while copying; the regression fails against the previous production code. App/storage, 285 engine assertions, 19 freshness assertions, live catalog deadline, site, 14 workflow assertions, and individual JavaScript syntax checks passed. Catalog facts remain unchanged. Version 2026.10.13.2.


## 2026-10-14 — Add an optional monthly OCBC 365 category planner

Researched official current and November terms and documented CARD-07 scope and next priorities in `docs/FEATURE_ROADMAP.md` before implementation. A folded opt-in planner estimates eligible posted monthly category spending, remaining base spend, minimum progress, applicable cap and cap reduction. It reuses the catalog's dated November and April schedules. Separate advertising arithmetic stays outside lifestyle totals and rankings. Invalid allocations/amounts replace prior estimates with an error. The generic ranking, active share URL and saved scenario remain unchanged. Catalog facts and dates stay unchanged.

October's per-transaction precision cannot be reproduced from monthly totals, so the interface states actual cashback may be lower; other exclusions and model boundaries are visible. Narrow-screen grid children now permit contained tables to scroll without widening the page.

Validation: 285 engine assertions, 19 freshness assertions, live catalog deadline, 14 workflow assertions, app/storage and site gates, the new category arithmetic gate and individual JS syntax passed. Real Chromium journeys at 1280px and 320px passed opt-in, month switching, allocation rejection, separate advertising arithmetic, unchanged ranking/URL/storage and no horizontal overflow. Version 2026.10.14.1.

## 2026-10-14 — Visible last checked date

Added “Last checked” beneath the page title, sourced from catalog meta.asOf
with a semantic time datetime attribute. Current full-catalog issuer review
remains 2026-10-06; deployment does not imply a new rates audit. Existing
method/review-deadline labels and catalog facts are unchanged.

Validation: app/storage, 285 engine assertions, 19 freshness assertions, current
review deadline, site, category planner, 14 workflow assertions, runtime JS syntax
and desktop/320px Chromium date/overflow checks passed. Version 2026.10.14.2.

## 2026-10-14 — Compact top-fit actions

Official product page, Offer terms, Copy result and Copy link now use a scoped
wrapping flex row with smaller text/padding and 36px minimum height. Removed
inline/full-width mixing that made links overlap and copy buttons fill the card.
Other calculator buttons retain their sizing.

Validation: app/storage, 285 engine, 19 freshness, live deadline, site, category
planner and14 workflow gates passed, plus runtime syntax and diff checks. Chromium
at320/375/768/1280px verified all four controls have no overlap, clipping or page
overflow and both clipboard actions work.320px screenshot inspected.
Version2026.10.14.3; catalog facts and dates unchanged.

## 2026-10-14 — Smaller actions and refreshed browser assets

Reduced the four top-fit controls to 32px minimum height with 12px type and
tighter horizontal padding/gaps. Full labels now fit in two rows at 320px and
375px, and one row at 768px and 1280px. Existing copy actions still work.
Versioned the stylesheet and all local runtime script URLs together so returning
browsers request the matching compact styles and action markup. Site integrity
now checks deployment versions on those assets.

Validation: all existing app, 285 engine, freshness, deadline, site, planner and
workflow gates passed. Chromium verified no overlap, clipped text or horizontal
overflow across four widths, working copy actions, and bypass of simulated stale
unversioned assets. Final 320px screenshot inspected. Version 2026.10.14.4.
Catalog facts and dates remain unchanged.

## 2026-10-14 — Expanded UI sizing audit

Audited 320/375/768/1280px at default and 200% root text size across scenario,
saved actions, comparisons, top fit, disclosures, planner and footer. Fixed
minimum-content grid overflow, long saved-name/action wrapping, native text-field
styling, and enlarged monetary/text wrapping. Raised compact checkbox labels and
disclosure/footer targets while preserving 32px result actions. Initial 534px
page width under enlarged text is now contained at the viewport width.

Audit scope, evidence, intentional scrolling and limits: docs/UI_SIZING_AUDIT.md.
All required Node/syntax gates and eight rendered configurations passed.
Version 2026.10.14.5; catalog facts and ranking logic unchanged.

Follow-up: visual review replaced the fixed rank-number column with intrinsic
width to improve readability at enlarged text. The eight-configuration reflow
matrix remains contained. Version 2026.10.14.6.

## 2026-10-15 — Say the spend steps in fewer words

Empty-spend, held-card, and booking lines keep the S$3,500 example, the S$0 fuss-free result, MCC and airline exclusions, merchant currency, and the dynamic-currency warning. Signup lookback stays 6–12 months. Catalog facts and dates are unchanged. Version 2026.10.15.1.

Validation: site and app node gates passed. The catalog engine suite was not rerun.


## 2026-10-16 — Keep open explanations during automatic date refresh

The automatic Singapore-date rollover refresh now restores expanded top-fit explanations and offer tools, plus the focused top-fit action, after repainting updated estimates. Manual amount changes keep the existing collapsed-result behavior. The desktop and 320px planner journeys reproduce the original collapse and verify the fix without changing catalog facts, saved scenarios or URL semantics. Deployment stamp: 2026.10.16.1.

Validation: all engine, planner, app, site, freshness and workflow gates passed. The expanded Chromium planner journey passed at 1280px and 320px after reproducing the collapse before the fix. JavaScript syntax and whitespace checks passed.


## 2026-10-17 — Recover share text when clipboard access is blocked

Copy result and Copy link expose selected read-only text when clipboard access fails or is unavailable. Recalculating clears old recovery content; request revisions prevent obsolete asynchronous copies from exposing stale text. Copy feedback resets per button. The recovery panel stays hidden until needed and fits 320px. Version 2026.10.17.1.

Validation: All Node app/engine/site/freshness/workflow/planner gates passed. The extended Chromium planner journey passed at 1280px and 320px with denied clipboard access and unchanged financial assumptions.

## 2026-11-04 — Review November issuer terms and date welcome cash

Reverified the six official issuer pages and relevant terms; source evidence and
model limitations are recorded in docs/CATALOG_REVIEW_2026-11-04.md. Renewed the
UOB Absolute November gift window, keeping its separate qualifying spend periods
and non-cash treatment. OCBC 365's welcome cash becomes S$365 for November and
December applications while October remains S$300. A narrowly validated signup
cash schedule resolves independently of earn-rate schedules and keeps existing
issuer exclusions, spend requirements and expiry. Clarified OCBC application
channels, approval deadline and cancellation clawback in catalog notes. Catalog
asOf is 2026-11-04; next review is 2026-11-27. Web version 2026.11.04.1.

Validation: 300 engine assertions, app startup/storage/render/rollover checks,
19 freshness and 14 workflow assertions, live freshness, site, category-planner,
per-file syntax and whitespace gates passed. The app regression verifies the
October-to-November welcome award on Singapore date rollover. Chromium journeys
passed at 1280px and 320px, including the current S$365 rendered welcome metric,
review date, no overdue banner and no page overflow. Historical September banner
fixtures explicitly omit the later welcome schedule.

## 2026-11-05 — Preserve composed Escape in offer tools

More options stays open for input-method composition, legacy key-code 229, consumed Escape and Ctrl/Meta/Alt chords. Ordinary Escape still dismisses the tools and returns focus to More options. Version 2026.11.05.1; issuer facts and ranking arithmetic remain unchanged.

Validation: the added app regression fails against the original handler and passes with the guard. All app, 300 engine, 19 freshness, site, category-planner and 14 workflow gates passed. Chromium journeys at 1280px and 320px verify ignored keys, ordinary Escape/focus, planner arithmetic, rollover, clipboard recovery and no horizontal overflow. Per-file JavaScript syntax and whitespace checks passed.

## 2026-11-05 — Clear manual comparison recovery when copying again

A new Copy comparison attempt clears the previous manual recovery text and
feedback. A successful clipboard retry leaves the recovery field hidden and
empty; denied attempts still expose selectable text. Revision guards continue
to discard outdated clipboard results. Version 2026.11.05.2. Catalog facts and
ranking arithmetic remain unchanged.

Validation: the added retry regression failed against the previous handler.
All app, 300 engine, 19 freshness, site, category-planner and 14 workflow gates
passed. Extended Chromium journeys passed at 1280px and 320px, including denied
comparison copying followed by a successful retry, existing rollover/planner
checks and no page overflow. Per-file syntax and whitespace checks passed.


## 2026-11-05 — Ignore unsupported saved spending horizons

Restoring the last or a named scenario now applies a horizon only when it is
6, 12 or 24 months. Corrupt stored values previously assigned an unsupported
select value, leaving the browser's horizon blank. Valid saved spend and other
preferences still restore. Version and asset stamps: 2026.11.05.3.

Validation: the new app cases for zero, negative, fractional, unsupported and
string horizons fail before the fix. App, 300 engine, 19 freshness, site,
category-planner, 14 workflow and current catalog checks passed. Chromium
journeys passed at 1280px and 320px; per-file syntax and whitespace checks
passed. Catalog facts and ranking arithmetic are unchanged.

## 2026-11-06 — Save a named scenario with Enter

Enter in the scenario-name field saves the current assumptions and keeps focus
in the field. Composition, consumed events, shortcut chords and repeated keys
do not trigger saving. Existing Save scenario behavior and storage-failure
feedback are reused. Version and asset stamps: 2026.11.06.1.

Validation: the new app regression failed before the handler was added. App,
300 engine, 19 freshness, site, category-planner, 14 workflow and current catalog
gates passed. Chromium journeys passed at 1280px and 320px, including Enter
saving, retained focus, planner arithmetic, rollover and clipboard recovery.
Per-file JavaScript syntax and whitespace checks passed. Catalog facts and
ranking arithmetic are unchanged.
