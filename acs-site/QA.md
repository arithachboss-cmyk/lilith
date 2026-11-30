# QA report — ACS website rebuild (M3, author's part)

**Commit tested:** `1bcf84a` (L2: nothing internal published; earlier runs were on `1c6841c`, `74d1468`, `f335044`, `45a10e3`, `9c4a07b`, `ab622dc`, `beb6d36`, `611d068`, `124476f` and `b1fd395`) · **Date:** 2026-11-26 · **System status:** demo

**M3 gate: CLOSED.** The automated tests are green, but M3 closes only when all three of
these have happened, and none has:

1. M2 is complete — the decisions are made and built, but it still waits on material from
   ACS (see "Open items").
2. Someone other than the author has reviewed this exact commit and accepted it. One
   review has been made, of the earlier commit `9a00523`, by a separate agent, and it did
   **not** accept that commit (`reviews/2026-11-30-on-9a00523.md`). The fixes made in
   answer (`reviews/RESPONSE.md`) have been seen by their author only. Every result below
   therefore still counts as **NOT RECEIVED**.
3. The Owner has done UAT (checklist at the end).

Everything in this report was produced by `npm run qa` and `node tests/qa/offline.mjs`.
The matrix is generated from the evidence files by `scripts/qa-summary.ts`; a test whose
evidence file is missing is reported NOT RUN, never assumed.

## Acceptance matrix (PRD T1–T18)

<!-- matrix:start (written by scripts/qa-summary.ts; do not edit by hand) -->
| # | What it proves | Result | Evidence in `test-results/` |
|---|---|---|---|
| T1 | Every rule and parser behaves, including on Thai input | PASS · 370/370 unit tests | `unit.json` |
| T2 | A clean checkout builds and tests with no network access | **NOT RUN** · ran on 1bcf84a; 30 code file(s) changed since — run tests/qa/offline.mjs again on a committed tree | `offline.json` |
| T3 | 14 product routes return 200 with distinct headings | PASS · 3/3 checks (E01, E02, E31) | `e2e.json` |
| T4 | Self-referencing canonical on every indexable page; no page answers at two addresses | PASS · 7/7 checks · 3/3 checks (E28, E29, E36) | `canonical.json, links.json` |
| T5 | Product text is present with JavaScript disabled | PASS · 4/4 checks (E07, E08, E33, E37) | `norender.json` |
| T6 | No internal link resolves to a 404 | PASS · 2/2 checks (E05, E06) | `links.json` |
| T7 | The sitemap lists every indexable URL and only those; robots.txt names it | PASS · 10/10 checks | `sitemap.json` |
| T8 | The claim scanner reports zero BLOCKED over the built HTML | PASS · BLOCKED 0 · EVIDENCE_REQUIRED 89 | `claims.json` |
| T9 | No serious or critical accessibility violation at 360 and 1280 px | PASS · 2/2 checks (E26) | `axe.json` |
| T10 | No horizontal page scroll at 360 or 1280 px | PASS · 2/2 checks (E25) | `overflow.json` |
| T11 | The enquiry form refuses an empty required field and announces each error | PASS · 3/3 checks (E15, E16, E24) | `e2e.json` |
| T12 | Submitting returns not-connected and no success message appears | PASS · 2/2 checks (E19, E20) · 4/4 unit tests | `e2e.json` |
| T13 | Consent boxes start unticked; service consent required; marketing consent not | PASS · 3/3 checks (E13, E17, E18) | `e2e.json` |
| T14 | After a filled form, storage and URLs hold nothing personal | PASS · 3/3 checks (E21, E22, E23) | `pii.json` |
| T15 | A figure is shown only under an active evidence record; any other is held back and named | PASS · 7 figures shown, each under an approved record; 0 held back; 7 active records · 1/1 checks (E09) · 6/6 unit tests | `claims.json, norender.json` |
| T16 | An evidence record cannot go active when its approver is named as its author (the gate compares names; it cannot establish who approved) | PASS · 9/9 unit tests | `unit.json` |
| T17 | Product structured data validates and carries no price or availability | PASS · 8/8 checks · 1/1 checks (E32) | `schema.json` |
| T18 | Screenshots of every page type at 360 and 1280 px, reviewed by eye | **HUMAN STEP** · 24 screenshots captured. Looked at by the author only; a second pair of eyes has not seen them. | `screens/*.png` |

**PASS 16 · FAIL 0 · NOT RUN 1 · HUMAN STEP 1.**

| Beyond the PRD matrix | Result |
|---|---|
| Enquiry slice | PASS (test store only) · 14/14 checks: browser to handler to a throwaway file store; nothing reaches ACS |
| Lab performance | PASS (lab only) · 5/5 pages within target on a local server; not field data |
| Host check | PASS (preview server only; never run against the production host) · 10/10 checks against the preview server |
<!-- matrix:end -->

End-to-end, slice and unit counts are in the rows above and in `test-results/`; they are
not repeated in prose here. `../acs-seo/tools/regression.sh`: 44 checks pass.

What these results do **not** say: T4 and T7 are proven on a live-config variant rendered
in memory, because the shipped build is demo and has no canonical or sitemap at all. T2
installs dependencies with the network on and then runs with it off; Playwright and
Chromium come from the build container, not from `npm ci`. T17 is checked against this
project's own rules, not against Google's validator.

## Defects found during this pass

Q-01 and Q-03 were found by looking, not by the tests that existed at the time. Q-01 and
Q-02 now have a test that fails against the old code. Q-05 is a defect in a test, not in
the site. The rows marked R- were found by the independent review, not by the author:
every automated check was green while they were present. The full list of findings and
what was done about each is in `reviews/RESPONSE.md`.

| # | Defect | Found by | Fix | Guard |
|---|---|---|---|---|
| Q-01 | Elements marked `hidden` were displayed wherever CSS set `display`. An empty basket offered "continue to enquiry"; with JavaScript off the catalogue showed a search box that did nothing. | Screenshot review of `basket-360.png` | One rule: `[hidden] { display: none !important; }` | E33, E34, E35 — 4 checks fail on the old stylesheet |
| Q-03 | The acceptance matrix accepted an offline run (T2) made on older code and showed PASS. | Reading the M2b summary | T2 is NOT RUN when code changed since the commit the offline run used | Seen to report NOT RUN before the re-run on `74d1468` |
| Q-04 | In the slice, a successful receipt was drawn in the error colour, and the form stayed up after a success so the same enquiry could be sent again. | Screenshot review of `slice-enquiry-success-360.png`; 11 of 11 checks passed with both present | The receipt is styled by outcome; the form is hidden once sent | S12 |
| Q-05 | The lab performance check failed 0/5 on a newer Chromium (158): it counted hover events the browser dispatches by itself during page load as the slowest "interaction" (408–496 ms). The pages had not changed. | `npm run qa` stopped at this step on 2026-11-26 | Events are split at the moment loading ends: later ones are the interaction and are judged; earlier ones are reported as `loadEvents` and not judged. The browser version is now recorded | None beyond the report itself. **This changes a measuring instrument after it failed, so it needs a reviewer's eye more than any other item here** |
| R-F1 | The published `app.js` carried the Owner's name, the override and note records and every catalogue detail line, shown or not, while this report said "nothing internal is published" | Independent review of `9a00523` | The browser is given eight fields per product and imports no data file | The build refuses a bad bundle; E43 on the served file |
| R-F4 | Errors stayed under fields the visitor had corrected | Independent review | Errors are cleared once the form is valid | E42, seen to fail without the fix |
| R-F5 | The three ribbon pages printed one sentence twice, the second marked as English | Independent review | A repeated line is not printed | 3 unit tests; a ribbon page is now in the screenshot sample |
| R-F3 | One enquiry was stored twice when the answer was lost, and the visitor was told it had not arrived | Independent review | One key per enquiry; a used key refuses a different enquiry; the message says only what is known | S13, seen to fail without the fix |
| R-F8 | Screenshots of a page that no longer existed were kept as evidence, and three numbers in this report and the README disagreed with the evidence files | Independent review | Each run starts with no screenshots of its own; the matrix above is written from the evidence | The matrix can no longer be typed by hand |
| Q-02 | A model number ending in a unit letter (`1950g`) was read as a spec figure, "1950 g". It failed safe (a line would be omitted, not wrongly shown) and needed an exemption in `verify.ts`. | Listed as a known limit at M2a | Catalogue model tokens are excluded by exact match | 2 unit tests; the exemption is removed |

Q-01 is the reason T18 matters: 35/35 automated checks passed while the defect was on
screen.

## Core Web Vitals — lab only

Chromium 158.0.8127.36, 360×800, CPU slowed 4×, slow-4G network shape, local preview server.

| Page | LCP | CLS | Slowest interaction | Browser's own hover events during load (not judged) |
|---|---|---|---|---|
| `/` | 584 ms | 0 | none measured | 400 ms |
| `/products/` | 632 ms | 0 | 32 ms | 448 ms |
| `/products/te200/` | 640 ms | 0 | 40 ms | 456 ms |
| `/products/1950g/` | 644 ms | 0 | 32 ms | 456 ms |
| `/enquiry/` | 600 ms | 0 | 32 ms | 416 ms |

The six category pages and `/about/` were not measured.

Targets: LCP ≤ 2500 ms, CLS ≤ 0.1, interaction ≤ 200 ms. All five pages are inside them.

The last column is new (Q-05). This Chromium dispatches `pointerover`, `pointerenter` and
`mouseover` by itself when a page starts loading and, in these runs, did not process them
until about the first paint (on `/`: dispatched at 188 ms, processed at 567 ms). Nobody
touched the page, and the author reads the wait as the one LCP already measures, so the
figure is reported and not judged. **A reviewer should decide whether that reading is right**; the
raw entries are in `cwv.json` under `loadEvents`.

**This is not field data and should not be quoted as the site's speed.** There is no
host, no real network path, no web fonts (blocked in the build container) and no product
images (placeholders). Real images will raise LCP. The figures show the pages are not
slow by construction; nothing more. The interaction figure is the slowest single event
seen for one interaction per page, an approximation of INP.

## Not tested, and why

| Not tested | Why |
|---|---|
| Field Core Web Vitals | The site is not deployed. Deploying needs the Owner's approval. |
| Google Rich Results Test / schema.org validator | Neither is reachable from the build container. |
| A real screen reader | axe-core finds only what a machine can; nobody has listened to the pages. |
| Firefox, Safari, real phones | Only Chromium is installed in the container. |
| Final typography | Google Fonts are blocked here; all screenshots use fallback fonts. |
| The one-address rule on a real host | It is proven on the preview server. The eventual host must apply the same redirects. |
| Load, abuse and rate limiting | There is no backend to load. |
| Enquiry delivery | Nothing is sent anywhere; the store refuses every write by design. |

## What M2b added, and how it was checked

| Added | Checked by |
|---|---|
| Six category pages (D-09) | `tests/unit/category.test.ts` (13), E01, E37, verify |
| Ribbon category owns the choice (D-10); its table repeats only catalogue text | `category.test.ts`, screenshot |
| `/about/` with the approved copy, verbatim (D-11) | `tests/unit/about.test.ts` (8), claims check |
| `/why-acs` and `/company` → 301 `/about/` | `site.test.ts`, verify, E36 |
| Evidence drafts and the recorded-approval path | `tests/unit/evidence-drafts.test.ts` (9) |
| M2c: five drafts; the quote check compares number and unit | `tests/unit/figures.test.ts` (7 new, incl. refusals) |
| M2g: the note from ACS on the ZD421 page, tied to approved evidence | `tests/unit/notes.test.ts`, E09 |
| M2h: the eight DS3600 models named on the family page, with no spec figure | `tests/unit/notes.test.ts` (11 in all), E09 |
| L0: the enquiry backend contract and the store's two gates | `tests/unit/enquiry-backend.test.ts` (14) |
| L0: price and stock wording modes, image manifest, old-address plan, launch readiness | `tests/unit/launch.test.ts` (19), E38 |
| L1: the enquiry endpoint, the HTTP backend and the slice config | `tests/unit/enquiry-handler.test.ts` (33) |
| L1: one enquiry from a real browser to a file on disk and back | `tests/e2e/slice.mjs` (S01–S12) → `slice.json` |
| L2: no internal file is published. The build report is written to `test-results/`, not `dist/` | E39 — seen to fail (42/43) with `build-report.json` planted in `dist/`, then pass again. **E39 checks file names only; the claim it was first given, "nothing internal is published", was false until R1** |
| L3: the host's instructions and headers (Vercel chosen, nothing deployed) | `tests/unit/host.test.ts` (11), E40, E41 (seen to fail, 40/45, with the policy refusing the stylesheet), `tests/host/check.mjs` H01–H10 against the preview server only |
| R1: the browser script carries nothing internal | `tests/unit/client-bundle.test.ts`, the build's own gate, E43 |
| R1: enquiry endpoint after review (retry, used key, items, size limit, content type, characters) | `tests/unit/enquiry-handler.test.ts`, S13, S14 |
| R1: scope words, units and name comparison, each stated as the filter it is | `tests/unit/scope.test.ts`, `tests/unit/evidence.test.ts` |

## Open items that keep M2 (and so M3) open

Only ACS can supply these. Nothing below was guessed or filled in.

- An ACS price list with an effective date → prices.
- Stock and lead-time data with dates → stock.
- Product images.
- A backend for enquiries, with its own gate.

Spec figures are no longer open: the Owner approved all seven evidence records on
2026-11-13 and the figures are shown. Decisions D-09, D-10, D-11 and D-12 are no longer open: the Owner made them on 2026-11-13.
D-12 shows the M510 label width as "1.5 นิ้ว" only; `tests/unit/overrides.test.ts` (7)
checks that the snapshot is untouched and that an override can only say less.

## For the reviewer

Review commit `1bcf84a` (code) — the commit after it adds only this report and evidence.
`REVIEW.md` lists what to run, what to check by hand and what to try to break.

```sh
cd acs-site && npm ci
npm run qa                                   # everything except T2
node tests/qa/offline.mjs /tmp/acs-offline   # T2; needs Linux, root, unshare
```

Worth an independent look, because the author is the least able to see them:

- Open every file in `test-results/screens/` at full size. Q-01 was visible there.
- Read `dist/products/1950g/index.html` and confirm no number with a unit appears.
- Try to make `submitEnquiry` succeed, and to activate an evidence record you authored.
- Attack `src/server/enquiry-handler.ts`: it is the first code here that accepts input
  from outside. Try to store an enquiry without consent, from another origin, with extra
  fields, or twice.
- Read `src/data/redirect-plan.json`: 30 proposed targets and 50 addresses left as 404
  were chosen by the author with no traffic or backlink data.
- Check that E33–E35 really fail when the `[hidden]` rule is removed from `site.css`.
- Compare `/about/` with `../acs-seo/packages/about-acs/draft-v3-evidenced.md` by eye.
- Read the seven evidence records against the manufacturer pages they cite. **This is the
  check that matters most now**: the figures are on the pages, one person approved all
  seven, and the gate cannot tell whether a quote was transcribed correctly. The author
  transcribed the quotes; nobody has checked the transcription.
- Try to approve a draft as its own author in `src/data/evidence-approvals.json`.

## UAT สำหรับเจ้าของ (ยังไม่ได้ทำ)

รัน `npm run preview` แล้วเปิด http://127.0.0.1:4173 บนมือถือและคอมพิวเตอร์
ติ๊กแต่ละข้อเมื่อเห็นด้วยตาตัวเอง ถ้าข้อใดไม่ตรง ให้จดว่าเห็นอะไร

- [ ] ทุกหน้ามีป้าย "ระบบ: โหมดสาธิต" และหน้า "สถานะระบบ" บอกตรงกับความจริงว่าอะไรยังไม่เชื่อมต่อ
- [ ] หน้าสินค้ามีครบ 14 รายการ ชื่อ ยี่ห้อ และหมวดถูกต้องตามที่ ACS ขายจริง
- [ ] หน้าหมวดทั้ง 6 หน้าแสดงสินค้าถูกหมวด และหน้าหมวดริบบอนเทียบ 3 ชนิดด้วยถ้อยคำที่ ACS ยอมรับ
- [ ] หน้า "เกี่ยวกับ ACS" (/about/) ตรงกับข้อความที่อนุมัติ และ /why-acs พามาที่หน้านี้
- [ ] ไม่มีราคา สต็อก หรือระยะเวลาส่งมอบปรากฏ (ทุกจุดต้องเขียนว่า "รอเจ้าของกำหนด")
- [ ] ตัวเลขสเปก 7 รายการบนหน้า 1950g, 1960g, M510, ZD421, DS2208 ตรงกับสินค้าที่ ACS ขายจริง และแต่ละหน้าบอกแหล่งที่มา
- [ ] หน้า DS3600 ระบุ 8 รุ่นที่ ACS จำหน่ายถูกต้อง และคำว่า "ตามรุ่น" ตรงกับที่ ACS ขายจริง (เช่น KD มีเฉพาะไร้สาย)
- [ ] หน้า ZD421 มีข้อความ "ACS จำหน่ายทั้งรุ่น 203 dpi และ 300 dpi" และอ่านแล้วไม่ทำให้เข้าใจว่ามีของพร้อมส่ง
- [ ] หน้าตระกูลสินค้า (เช่น TC22 / TC27, DS3600) บอกชัดว่าเป็นตระกูล ไม่ใช่รุ่นเดียว
- [ ] ค้นหาและกรองหมวดในหน้าสินค้าได้ผลตามที่คาด
- [ ] เพิ่มสินค้าในรายการขอราคา ลบออก และตะกร้าว่างแสดงข้อความว่าง ไม่มีปุ่มไปต่อ
- [ ] แบบฟอร์มขอราคา: เว้นช่องบังคับแล้วระบบแจ้งข้อผิดพลาดเป็นภาษาไทยที่เข้าใจได้
- [ ] ช่องยินยอมทั้งสองช่องไม่ถูกติ๊กไว้ล่วงหน้า และไม่ติ๊กช่องการตลาดก็ส่งต่อได้
- [ ] กดส่งแล้วระบบบอกว่า "ยังไม่เชื่อมต่อ" ไม่มีข้อความว่าส่งสำเร็จ
- [ ] เบอร์โทร 02-203-0232 และอีเมล sales@asiancoding.com ถูกต้อง
- [ ] ถ้อยคำภาษาไทยทั้งเว็บเป็นน้ำเสียงที่ ACS ใช้กับลูกค้าจริง

ผล UAT: ______ วันที่: ______ ผู้ตรวจ: ______
