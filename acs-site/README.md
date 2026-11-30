# ACS website rebuild

A rebuild of asiancoding.com as a tested static site. **It runs in demo mode and is not
deployed anywhere.** Nothing here touches the live domain, DNS or traffic; go-live is a
separate Owner decision with its own gate (backup, rollback plan, explicit approval).

PRD: https://claude.ai/artifact/YXVU5Vr7byRo78XAD1rino

## Run it

```sh
npm install
npm run build      # renders dist/ and writes test-results/build-report.json (never into dist/)
npm test           # unit tests (Vitest) → test-results/unit.json
npm run verify     # canonical, sitemap and structured-data rules on a live-config variant → test-results/
npm run stamp      # re-stamp page versions after changing page content; commit the result
npm run e2e        # Playwright + axe against the preview server → test-results/
npm run claims     # ACS claim scanner over the built HTML → test-results/claims.json
npm run cwv        # lab Core Web Vitals on a throttled phone profile → test-results/cwv.json
npm run slice      # builds dist-slice/ and runs one enquiry end to end against a throwaway store
npm run qa         # all of the above, then the T1–T18 matrix → test-results/summary.json
node tests/qa/offline.mjs <scratch-dir>   # T2: clean clone, no network (Linux, root, unshare)
npm run preview    # serve dist/ on http://127.0.0.1:4173
```

`npm run e2e` expects Playwright to be installed globally (it is in the build container).
Do not add it as a project dependency. It starts its own preview server on a free port and
checks that the server answering is this project's, because a fixed port once left it
testing a stale server from an earlier run.

## Increments

| # | What | Unit | E2E | Claims |
|---|---|---|---|---|
| M0 | Skeleton: 20 pages reachable in demo mode, one status config, store boundary, evidence gate, enquiry wizard, basket | 82/82 | 30/30 | BLOCKED 0 |
| M1 | Discoverability: one address per page, self-referencing canonical, sitemap of exactly the indexable pages, robots naming it; family pages say so | 108/108 | 34/34 | BLOCKED 0 |
| M2a | Product structured data with no price, offer, availability or rating; sitemap `lastmod` from a committed content-hash manifest | 125/125 | 35/35 | BLOCKED 0 |
| M2b | Owner decisions D-09, D-10, D-11 built: six category pages, the ribbon category owning the ribbon choice, the approved company copy at `/about/` with `/why-acs` and `/company` redirecting to it; evidence drafts and a recorded-approval path | 169/169 | 41/41 | BLOCKED 0 |
| M2c | Evidence drafts for five of the seven held-back figures, each quoting the manufacturer's own page; the gate now compares number and unit (Thai or English spelling) and rejects a longer number that merely ends the same way | 176/176 | 41/41 | BLOCKED 0 |
| M2d | Brady M510 page read: a ready draft for 300 dpi; the label-width line stays blocked because the source states inches only | 177/177 | 41/41 | BLOCKED 0 |
| M2e | Owner decision D-12: the M510 label width is shown in inches only, as Brady states it. Recorded as an override beside the untouched snapshot; all seven drafts now wait only for an approver | 184/184 | 41/41 | BLOCKED 0 |
| M2f | The Owner approved all seven evidence records. The seven spec figures are now shown, each on its product page with its source named; nothing is held back | 186/186 | 41/41 | BLOCKED 0 |
| M2g | The ZD421 page says, on the Owner's statement, that ACS sells both resolutions. A note from ACS is shown only while every figure in it is stated by an approved evidence record | 197/197 | 41/41 | BLOCKED 0 |
| M2h | The DS3600 page names the eight models ACS sells, on the Owner's statement | 198/198 | 41/41 | BLOCKED 0 |
| L0 | Launch skeleton: every launch condition (PRD G1–G3) has its switch, boundary or plan, all still off. Price and stock wording modes, an image manifest, the enquiry backend contract with two gates, the plan for the 81 dead addresses, and a launch-readiness table on the status page | 231/231 | 42/42 | BLOCKED 0 |
| L1 | Vertical slice: one enquiry travels browser → HTTP → server-side handler → store → receipt, in a preview build with a throwaway file store. The shipped build still refuses. Found and fixed by looking: a success shown in the error colour, and a form that could be sent twice | 264/264 | 42/42 + slice 12/12 | BLOCKED 0 |
| L2 | The build report moved out of the published folder; a check proves no internal file is served. `REVIEW.md` added for the external reviewer. The lab performance check failed on a newer Chromium and was changed to report the browser's own load events separately (Q-05 in `QA.md`; needs review) | 264/264 | 43/43 + slice 12/12 | BLOCKED 0 |
| L3 | Host chosen by the Owner (Vercel, D-14), nothing deployed. `vercel.json` is written from the same rules as the site; the preview server sends the same headers, so every end-to-end check runs under the production content security policy (E40, E41; E41 seen to fail, 40/45, with the policy set to refuse the stylesheet). A read-only check for the deployed address (H01–H10), run so far only against the preview server | 275/275 | 45/45 + slice 12/12 + host 10/10 | BLOCKED 0 |
| R1 | Answer to the first independent review (`reviews/`). Fixed: internal records out of the browser script, with a build gate and a check on the served file (F1); stale form errors (F4); the doubled ribbon sentence (F5); one enquiry stored once on a retry, and an honest failure message (F3); items validated (F6); the size limit over HTTP (F7); stale screenshots and three wrong numbers (F8); the performance check judged by kind of event (F10). Tightened and restated as what they are: the word list for price and stock (F2) and the name comparison for approvals (F9). Copy and content observations left for the Owner (F12) | 370/370 | 47/47 + slice 14/14 + host 10/10 | BLOCKED 0 |
| M3 (author's part) | QA harness, acceptance matrix T1–T18, offline clean-checkout run, lab Core Web Vitals; two defects found and fixed | 127/127 | 39/39 | BLOCKED 0 |

`npm run verify` on the live-config variant: 13/13 at M1, 23/23 at M2a (17 URLs in its sitemap),
25/25 at M2b (24 URLs). The M3 row was measured before M2b; `QA.md` carries the current run.

**M3 is not closed.** The QA pass is in [`QA.md`](QA.md): 17 of 18 acceptance tests pass
and the eighteenth is a human step. The gate still needs M2 complete, a review of the
exact commit by someone other than the author, and Owner UAT.

**M2 is not finished.** Spec figures are done: all seven are shown under approved
records. What is left needs material from ACS: prices need a dated price list; stock
needs dated stock data; product pages need images. See "Still missing".

## Non-negotiables, and where each one lives

| Rule | File |
|---|---|
| One place says live / demo / not connected | `src/config/status.ts` |
| Every write is refused until a backend passes its gate | `src/data/store.ts` |
| An enquiry is sent only when the config says live AND a backend is registered; a backend that throws or returns no reference is a failure | `src/data/store.ts`, `src/data/enquiry-backend.ts` |
| Consent is stored as given, with the version of the wording shown | `toStoredEnquiry`, `consentWordingVersion` |
| Only an approved row of the old-address plan redirects | `src/build/redirects.ts`, `src/data/redirect-plan.json` |
| A launch condition reads "ready" only when the thing exists | `src/build/launch.ts` |
| Nothing about the build is published: no report, plan, approval list or source map in `dist/`, and none of it inside the script either | `scripts/build.ts`, checked by E39 for file names |
| The browser script is made only from a listed set of modules and carries no internal record, name or detail line. It gets eight fields per product, not the catalogue | `src/build/client-bundle.ts`, `src/data/client-catalog.ts`; the build refuses a bad bundle, and E43 reads the served file. **Before 30 Nov 2026 this was false**: a reviewer found the Owner's name, the override records and every detail line in `app.js` |
| A spec figure renders only under an active evidence record | `src/rules/evidence.ts`, `src/rules/figures.ts` |
| Evidence goes draft → active only if the source quotes every figure, a source is named, and the approver is not named as the author; decisions are append-only. **The gate compares names. It cannot establish who really approved** | `src/rules/evidence.ts` |
| Nothing personal in URLs, storage, cookies or logs | `src/client/main.ts` (state in memory), checked by E21–E23 |
| A build that is not live is closed to crawlers | `isIndexable()` in `src/config/status.ts` |
| One address per page; every other spelling is a 301 | `src/build/address.ts` |
| The sitemap lists exactly the pages whose own HTML is indexable | `src/build/site.ts` |
| Structured data never carries a price, offer, availability, rating or review | `src/render/structured.ts` |
| A page's `lastmod` moves only when its content does; a changed page cannot keep its old date | `src/build/versions.ts`, `src/data/page-versions.json` |
| Catalogue data is a verbatim snapshot, never edited to fit | `src/data/catalog.source.json` |
| A note from ACS on a product page is a recorded Owner statement; it may not speak of price, stock or delivery, and its figures need approved evidence | `src/data/product-notes.json`, `src/rules/notes.ts` |
| A catalogue line or note that uses a word for price, discount, stock, delivery, warranty, rank or customer count stops the build. **This is a list of words and a list of units, not an understanding of claims**: a claim worded outside both passes, so each new line still needs the Owner's reading | `src/rules/scope.ts`, `src/rules/figures.ts` |
| A line shown differently from the snapshot needs a recorded Owner decision, and may only say less | `src/data/catalog.overrides.json`, `src/rules/overrides.ts` |
| A category page states only what the catalogue states | `categoryPage` in `src/render/pages.ts`, `tests/unit/category.test.ts` |
| The company copy is the governed draft, character for character | `src/content/about.json`, `tests/unit/about.test.ts` |
| Every claim the company page makes has a CLEARED evidence record | `scripts/claims.ts` |
| A moved address redirects in one hop and never shadows a real page | `src/build/redirects.ts`, `src/build/address.ts` |
| A record becomes active only through a recorded approval by someone other than its author | `applyApprovals` in `src/rules/evidence.ts`, `src/data/evidence-approvals.json` |

## Status rules

`system` is `demo`. A feature moves to `live` only when its acceptance test passes **and**
the material behind it is named. Three features cannot move until ACS supplies something:
prices (a dated price list), stock (dated stock data) and product images (the files).

Spec figures moved to `live` on 2026-11-13, when the Owner approved the seven evidence
records.

The company page moved to `live` on 2026-11-13: the Owner approved the copy and chose its
address (D-11). `live` here means the content is real and approved. The system as a whole
is still `demo`, so the page is still closed to crawlers and nothing is deployed.

## How the live rules are proven while the build stays demo

The shipped build is demo: every page is `noindex`, there is no sitemap, and `robots.txt`
closes the site. Canonicals and the sitemap only exist on a live system, so they are
proven on a **live-config variant rendered in memory** (`renderSite` in
`src/build/site.ts`), never written to `dist/`. `npm run verify` and
`tests/unit/site.test.ts` both do this. Nothing flips the shipped config.

On a live system 24 pages are indexable: home, catalogue, 6 categories, 14 products, the
enquiry page and the about page. The basket, the status page and the error page never
are. The about page and the category pages drop out if their feature is not `live`.

## Owner decisions built in M2b

Recorded in `../acs-seo/data/clusters.json` (`decisions_made`) and
`../acs-seo/09_OWNER_DECISIONS_2026-11-13.md`.

| Decision | What was built |
|---|---|
| D-09: six category pages | `/categories/<id>/`, generated from the catalogue. Not under `/products/`, because two entries are named `labels` and `rfid` like their categories. |
| D-10: the ribbon category owns "ริบบอน" | `/categories/ribbons/` sets the three kinds side by side, using the catalogue's own words. The three ribbon pages stay. |
| D-12: the M510 label width in inches only | The snapshot says "1.5 นิ้ว (38.1 มม.)"; Brady's page states 1.5 in and no millimetre value. The site shows "1.5 นิ้ว". The snapshot file is unchanged; the change lives in `src/data/catalog.overrides.json`. |
| D-11: the company page is `/about/` | The approved copy, verbatim. `/why-acs` and `/company` answer 301 to it in every spelling. |

## Launch skeleton: what each Owner decision switches on

Nothing below changes what the site shows today. Each row is built and tested, and off.

| Decision | Where it is made | What happens |
|---|---|---|
| Price wording | `presentation.prices` in `src/config/status.ts`: `pending` → `quote_on_request` | The waiting notice becomes "ขอใบเสนอราคาจาก ACS". No figure is shown. |
| Stock wording | `presentation.stock`: `pending` → `ask_acs` | The waiting notice becomes "สอบถาม ACS". No availability is claimed. |
| Product images | An entry in `src/data/product-images.json` and the file in `src/assets/products/` | The placeholder becomes the picture, with its size and alt text. The build fails on a missing file. |
| Where enquiries go | A backend registered in `src/data/enquiry-backend.ts`, and `enquiry: 'live'` | The form sends. Both are needed; either alone still refuses. |
| Old addresses | A row's `status` in `src/data/redirect-plan.json`: `proposed` → `approved` | That address answers 301. 30 rows are proposed, 50 have no equivalent and stay 404, 1 is approved. |

`/status/` shows where each stands, read from the same config and data.

## The enquiry slice

`npm run slice` proves the whole enquiry path with real parts: a browser, an HTTP
request, the handler, a file on disk.

| Part | File | What it does |
|---|---|---|
| Browser side | `src/data/http-backend.ts` | Posts JSON with an idempotency key and no cookies. Anything but a 201 with a reference is a failure. |
| Server side | `src/server/enquiry-handler.ts` | Runs every rule again, builds the consent record itself, refuses other origins, oversized bodies and bursts, logs nothing. Written against plain values so it can sit behind any host. |
| Store | `src/server/file-store.ts` | **Preview only.** One JSON line per enquiry in a folder outside the site. Not a production store. |
| Build | `scripts/build-slice.ts` → `dist-slice/` | The shipped site with the enquiry path on against the test store. Still `demo`, still closed to crawlers. |

The slice is never the published site. `dist/` names no endpoint, and S11 checks that on
every run. In the slice, the form says before anyone types that the enquiry does not
reach ACS, and the receipt says it again.

What a production version still needs, none of which is decided or built: a real store,
a way to tell sales, a host for the handler, and a rate limit that survives more than one
process.

## The host: Vercel (chosen, not deployed)

The Owner chose Vercel on 30 Nov 2026 (D-14, `../acs-seo/11_OWNER_DECISIONS_2026-11-30.md`).
**Nothing has been deployed.** Choosing a host is not approval to publish; that is a
separate, explicit step.

| What | Where | How it is kept honest |
|---|---|---|
| The host's instructions: build command, output folder, trailing slash, redirects, headers | `vercel.json`, written by `npm run build` from `src/build/host.ts` | A unit test compares the committed file with what the rules generate, byte for byte |
| Redirects | The active list only (`src/build/redirects.ts`); a proposed row is not in the file | Unit test; E36 on the preview server |
| Headers: a content security policy that allows the site's own stylesheet and script and nothing else, no framing, no sniffing, and `X-Robots-Tag: noindex` while the system is not live | `securityHeaders()` | The preview server sends the same headers, so every end-to-end check runs under them. E40 compares what it sends with `vercel.json`; E41 fails if the browser refused anything under the policy |
| A check for the deployed address | `node tests/host/check.mjs <origin>` (H01–H10). It only sends GET requests | `npm run host` runs it against the preview server. **It has never been run against Vercel** |

In the Vercel project the Root Directory must be `acs-site`. No environment variable is
needed for this build: it is the demo build, it names no enquiry endpoint and it deploys
no function.

What only a real deployment can show, and so is unknown today: whether Vercel answers
`/x/index.html` with 200 (a second address for every page, H03), whether it applies the
listed redirects before its own trailing-slash redirect (H05), and whether a preview is
put behind Vercel's own sign-in (H00).

## Evidence: how a figure gets shown

1. A draft goes in `src/data/evidence.ts` with the source's own words and its address.
2. A named person at ACS, not the draft's author, approves it: one line in
   `src/data/evidence-approvals.json` — `{"recordId": "EV-1950G-01", "approvedBy": "<name and role>", "approvedOn": "<date>"}`.
3. The build runs the gate. If the quote covers every figure and the approver is not the
   author, the figure appears on the product page. If not, it stays hidden and
   `test-results/build-report.json` records the refusal.

Seven records exist, one for every figure line in the catalogue. On 2026-11-13 the Owner
(Arithach Chartariyapong, CEO) approved all seven, so all seven are active and shown:

| Draft | Product | Figure | The manufacturer's words |
|---|---|---|---|
| `EV-1950G-01` | Xenon XP 1950g | IP52 | "IP Rating : IP52" |
| `EV-1950G-02` | Xenon XP 1950g | 0–50 °C | "Operating Temperature : 0 - 50 °C\|32 - 122 °F" |
| `EV-1960G-01` | Xenon Ultra 1960g | IP52 | "IP Rating : IP52" |
| `EV-ZD421-01` | ZD421 | 203 or 300 dpi | "Print Resolution 203 dpi (8 dot/mm)\|300 dpi (12 dot/mm)" |
| `EV-DS2208-01` | DS2208 | 640 × 480 pixels | "IMAGE SENSOR: 640X480 PIXELS" |

| `EV-M510-01` | Brady M510 | 300 dpi | "Print Resolution: 300 dpi" |

| `EV-M510-02` | Brady M510 | 1.5 in label width | "Maximum Label/Tape Width: 1.5 in" |

`EV-M510-02` covers the line as the Owner decided to show it (D-12). Against the
snapshot's own wording, which adds "(38.1 มม.)", the same draft is still refused: the
source does not state that value and the gate does not convert units. A test keeps that
true.

**What "the source states the figure" means** (`quoteCovers` in `src/rules/figures.ts`):
the same number with the same unit. A unit may be spelled in Thai or English (พิกเซล =
pixels, นิ้ว = in, มม. = mm); units are never converted. A list such as "203 หรือ 300 dpi"
needs every alternative. A range needs both ends as a range. "300 dpi" is not covered by
"1300 dpi".

## Limits right now

- **The one-address rule is proven on the preview server only.** `scripts/serve.ts`
  applies `src/build/address.ts`, and e2e checks all 26 pages against it. Whichever host
  serves the site must apply the same rule; a static host that also answers
  `/x/index.html` with 200 would give every page a second address. The canonical tag
  still names the right one, but the redirect is a hosting requirement, not something
  this build can enforce on its own.
- **Structured data is valid schema.org but not rich-result eligible.** Google's product
  rich results need an offer, a review or a rating. ACS has none in evidence, so none is
  emitted. The five supplies and solution entries carry no Product markup at all, since
  they are not products; whether they become category pages is decision D-09.
- **`lastmod` tracks the page's `<main>` only.** A change to the header, the footer or
  the structured data alone does not move a date.
- **Model numbers are recognised from the catalogue only.** `1950g` is no longer read as
  "1950 g" because it is a known model token. A model number that is not in the catalogue
  and ends in a unit letter would still read as a figure and be held back.
- **The DS3600 page names eight models and gives no spec for any of them.** The names are
  the ones Zebra's Asia Pacific series page lists; that ACS sells all eight, corded and
  cordless, is the Owner's statement of 2026-11-14. The page is still a family page: specs
  for each model have to be confirmed with ACS.
- **No production enquiry backend exists.** The path is proven end to end against a file
  store on the test machine. Sales receives nothing; no destination has been chosen.
- **The rate limit is in memory and per process**, and the origin check trusts the
  `Origin` header. Both are right for one preview server and too little for production.
- **The redirect plan was made without traffic or backlink data.** None was available. The
  30 proposed targets are the author's judgement of the nearest page; 50 addresses are
  left as 404 because no page of the new site covers their subject.
- **Demo mode.** The enquiry form validates and then refuses to submit; nothing is stored
  or sent anywhere. The basket keeps product ids in `sessionStorage` and nothing else.
- **Seven figures are shown, on the Owner's approval.** Remove a line from
  `evidence-approvals.json` and that figure is hidden again on the next build. `test-results/build-report.json` lists each.
- **One person approved all seven records, and no one has checked the quotes against the
  pages independently.** The gate checks that the approver is not the author; it cannot
  check that the author transcribed the source correctly.
- **The ZD421 page says "ACS จำหน่ายทั้งรุ่น 203 dpi และ 300 dpi"**, on the Owner's statement of
  2026-11-14. That is a statement about what ACS sells, not about stock: the page still
  shows stock and delivery as waiting for data. The note disappears if the ZD421 evidence
  record is no longer approved.
- **The records cite a web page, not a signed datasheet.** The source is the
  manufacturer's own product page as served on 2026-11-13. It carries no revision number.
  The approver also confirms that the model ACS sells is the one the page describes.
- **Redirects are a hosting requirement.** `/why-acs` and `/company` redirect on the
  preview server. The eventual host has to apply the list in `test-results/build-report.json`.
- **Three categories hold one entry each** (labels, RFID, mobile). The category page and
  its single entry sit close together; the category owns the head term, the entry its own
  name. Worth watching once real search data exists.
- **The audit log is rebuilt on every build** from `evidence-approvals.json`, and written
  to `test-results/build-report.json`. Git history of that file is the durable record.
- **No product images.** The live assets were not available to this build; pages show a
  labelled placeholder.

## Not yet tested

- Core Web Vitals in the field. A lab run passes (`QA.md`), on a local server with no
  real images or web fonts; it says nothing about a deployed site.
- Structured data against an external validator. It is parsed and checked against this
  project's own rules; it has not been run through Google's Rich Results Test or the
  schema.org validator, neither of which is reachable from the build container.
- Screen readers. axe-core passes at 360 px and 1280 px, but no manual pass with a real
  screen reader has been done, and axe does not catch everything.
- Browsers other than Chromium.
- Real fonts. Google Fonts are blocked in the build container, so screenshots in
  `test-results/screens/` use fallback fonts and are not typographically final.
- Touch-target check covers standalone controls only; links inside running text are
  exempt, as WCAG allows.

## Still missing (planned, not built)

- A dated ACS price list, dated stock data, product images.
- Approval of the plan for the 81 dead addresses of the old site
  (`src/data/redirect-plan.json`: 1 approved, 30 proposed, 50 with no equivalent). It was
  drawn up without traffic or backlink data, and the reviewer questioned several targets
  (`reviews/RESPONSE.md`, item 9). Only approved rows redirect.
- A real enquiry backend, once the Owner says where enquiries go. It has to pass the
  contract in `tests/unit/enquiry-backend.test.ts`.
- The Owner's choice of price and stock wording, the product images, and approval of the
  30 proposed redirects.

## Known scanner note

`npm run claims` reports `EVIDENCE_REQUIRED` and `OWNER_REQUIRED` findings and no
`BLOCKED`; the counts are in `test-results/claims.json` and are not repeated here, because
a number typed into this file has already been wrong once. Almost all are CR-06 on a manufacturer's name used as a product brand
(Honeywell, TSC, Zebra, Brady): the rule working as written, since a vendor name needs a
human to confirm it is a spec reference and not a partnership claim.

The about page is different: it does make claims about ACS — the founding year (CR-10)
and the partner programme (CR-06). `npm run claims` therefore checks that every claim row
raised on that page has a `CLEARED` evidence record in
`../acs-seo/packages/about-acs/publish/`, and fails if one does not.

## Review

**Reviewed once, and not accepted.** On 30 Nov 2026 a separate agent that had not seen
the code reviewed commit `9a00523` (`reviews/2026-11-30-on-9a00523.md`). Every automated
count reproduced and all seven evidence quotes matched the manufacturers' pages. It
still refused the commit: the published `app.js` carried internal records, two defects
were visible on screen with every check green, and three numbers in the reports were
wrong. What was done about each finding is in `reviews/RESPONSE.md`.

Everything committed after `9a00523` has been seen by its author only and counts as
**NOT RECEIVED** until it is reviewed on its own commit. The reviewer is not a person and
runs the same kind of model as the builder; it does not replace the Owner's UAT.
