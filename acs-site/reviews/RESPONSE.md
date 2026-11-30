# What was done about the review of `9a00523`

The report is `2026-11-30-on-9a00523.md`. This file is the builder's answer to it.

- **Fixed** means a check now exists that fails without the fix, and where the cost
  allowed, the check was seen to fail. The check is named so the fix can be reviewed.
- **Restated** means the code was tightened but the finding is a limit of the approach,
  so the claim made about it was cut down to what is true.
- **Open** means nothing was done, and why.

**None of these fixes has been reviewed.** The fixes are the builder's own work and count
as NOT RECEIVED until someone else checks them on their commit (named in `QA.md`).

| # | Finding | Status | What changed | The check |
|---|---|---|---|---|
| F1 | The published `app.js` carried internal records, the Owner's name and a figure D-12 removed | **Fixed** | The browser no longer imports the catalogue. It is given eight fields per product as a build-time constant (`src/data/client-catalog.ts`) and the ids from `src/data/catalog-ids.ts`. The file went from 46,641 to about 21,000 bytes | The build refuses a bundle made from any module not on a list, or holding an internal field name or internal text (`src/build/client-bundle.ts`). It refused the old bundle with 30+ problems before the fix. E43 reads the served file again, taking the forbidden text straight from the data files. 32 unit tests |
| F2 | A price, stock, delivery time or warranty could be published with every check green | **Restated**, and tightened | The word list now applies to catalogue lines as well as notes, and the build stops on a hit. It gained warranty, free, cheapest, "have stock", rank and customer-count wording. The figure gate gained kg, m, GB, years, days, the inch mark, `IP-67` and Thai digits | `tests/unit/scope.test.ts` runs the reviewer's examples. **It is still a list of words and units.** A claim worded outside it passes, and one test records exactly that. README no longer says the rule is more than a filter |
| F3 | One enquiry was stored twice when the answer was lost, and the visitor was told it had not arrived | **Fixed** | The form keeps one key per enquiry while what was typed is unchanged. A store answers the first receipt for the same enquiry and refuses a different one under a used key (409). The failure message no longer says the enquiry "has not reached ACS" | S13 drops the answer in a real browser, sends again and counts one row; it was seen to fail (13/14, rows 1 → 2 → 3) with the key made fresh each time. Unit tests for the 409 on both stores |
| F4 | Errors stayed on screen under corrected fields | **Fixed** | Every error is cleared once the whole form is valid | E42, on the exact path E17→E19 already walked; seen to fail (46/47) without the fix. A screenshot of the form after a submit is now captured |
| F5 | The three ribbon pages printed the same Thai sentence twice, the second marked as English | **Fixed** | A repeated line is not printed; only text with no Thai in it is marked `lang="en"` | 3 unit tests. A ribbon product page is now in the screenshot sample |
| F6 | `items` was stored unvalidated | **Fixed** | Items must be catalogue ids, each once. The same interest twice is refused too | 7 unit tests with the reviewer's payloads |
| F7 | The preview server's size limit did not do what its comment said | **Fixed** | An oversized body is handed to the handler as oversized, however it was chunked or padded | S14 sends 40 KB, valid JSON + 100 KB and valid JSON + 1 MB over HTTP and expects 413 each time |
| F8 | Stale screenshots in the evidence; three hand-typed numbers disagreed with it | **Fixed** | Each run deletes the screenshots it owns before taking new ones, so a page that no longer exists cannot survive as evidence. `company-*.png` are gone. The three numbers are corrected from the evidence files | The count in `QA.md` now equals `summary.json`. Hand-typed numbers remain a risk: `QA.md` is written by hand |
| F9 | "The approver is not the author" is a comparison of names | **Restated**, and tightened | Case, spacing and punctuation no longer matter, and a name made only of words from the other name is the same party ("Claude", "The drafting assistant") | 11 unit tests. **The gate still compares what was written down. It cannot establish who approved**; `QA.md` T16 and the README now say so |
| F10 | The performance check cut by time, not by kind of event | **Fixed** | An event the browser itself counts as an interaction is judged whenever it happens; only events with no interaction id during loading are set aside | No test of the check itself exists. The caveats in `cwv.json` now say that responsiveness during loading is not measured and that the home page performs no interaction |
| F11 | Handler details | **Fixed** in part | Blank reference → 503. Content type must be exactly JSON. Control and direction-override characters are refused in name and company. The rate limiter forgets clients whose window has passed | Unit tests for each. **Not changed:** the `Host` header is not checked (the `Origin` check is the control), and a body longer than its `Content-Length` is the preview server's HTTP parser, not this code |
| F12 | Screen and copy observations | **Open** | Nothing changed. These are decisions about wording and content, most of them about text the Owner approved or the catalogue states. They are listed for the Owner below | — |
| F13 | Tests that could pass without proving their name | **Fixed** in part | E27 now measures buttons inside `p.actions` (15 per width, none under 44 px). E39 is joined by E43 | **Not changed:** S12 still checks one colour value; the performance check still passes an interaction too quick to record |
| F14 | README out of date in two places | **Fixed** | Both lines corrected | — |

## F12: for the Owner to decide

The reviewer read every screen as a Thai B2B customer would. These are not defects in the
code; each is a choice about what the site says. None was changed.

1. **The price and stock boxes read like project notes**: "รอเจ้าของกำหนด", "รอรายการราคา ACS
   พร้อมวันที่มีผล". They disappear when the Owner chooses the price and stock wording
   (recommended: quote on request).
2. **The status page is in the main menu and footer** and shows visitors the open
   decisions and the plan for old addresses. It should come out of the menu, or be
   removed, before launch.
3. **Mixed signals**: every page says "โหมดสาธิต" while the status page marks the product
   pages "ทำงานจริง". The "ข้อมูลสาธิต" chip sits on the basket and form, which hold no demo
   data.
4. **Dates in three styles**: `ปี 1994`, `กันยายน 2569` and `2026-11-13`. One style should
   be chosen.
5. **Thai words break across lines** at 360 px ("พาร์ท|เนอร์", "มือ|ถือ") and the phone
   number wraps. This can be fixed in the stylesheet without changing any wording; it was
   left for its own increment so that this one stays about the review's defects.
6. **English-only detail lines on Thai pages** carry no `lang` attribute. They are the
   catalogue's own text.
7. **Wording that reads oddly**, all from the catalogue or the approved copy:
   "กลุ่มริบบอนที่ ACS อ้างอิงสำหรับบริบทฉลากกระดาษ", the heading "อยู่ข้างหน้างานจริงตั้งแต่ปี 1994",
   "ระบบระบุตัวตน", and the 1950g alone being titled "แบบมือถือ".
8. **Controls**: the step pills look tappable and are not; at 360 px the ribbon comparison
   loses its column headings; the consent sentence links to no privacy notice.
9. **Redirect plan**: 11 of the 30 proposed targets point at the scanners category,
   including the wireless and long-range addresses, although the category holds no
   cordless model. `/ads/barcode-scanner` is not in the plan at all.
10. **Sources are the manufacturers' US pages.** Honeywell's site maps Thailand to its
    Australian pages, and the 1950g page lists part numbers marked "ASIA Only".

## What the review did not cover

The reviewer said so itself: Zebra's Asia Pacific page for the eight DS3600 model names,
the manufacturer pages behind the qualitative lines, the exact punctuation of the two
Brady quotes, other browsers, a screen reader, real fonts, a real host and the live site.
