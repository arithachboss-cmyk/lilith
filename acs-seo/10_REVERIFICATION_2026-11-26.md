# 10 · Re-check of three live addresses, 26 November 2026

A narrower check than `08_REVERIFICATION_2026-11-13.md`: three addresses only, fetched on
26 November 2026 through Brightdata as plain text. **No JavaScript was run**, so nothing a
page loads after the first response was requested or seen.

| Address | 13 Nov | 26 Nov |
|---|---|---|
| `www.asiancoding.com/sales` | 200, unauthenticated | **Unchanged: 200, no sign-in asked for.** Title `รายการจากลูกค้า \| ACS Sales`; the body is the sales-desk shell with the placeholder `กำลังโหลดรายการ…`. |
| `www.asiancoding.com/contact` | 404 | **Unchanged: 404.** The footer link to it was not re-read on this date. |
| `www.asiancoding.com/sitemap.xml` | 404 | **Unchanged: 404.** |

## What this does and does not show

- **Shown:** the `/sales` page still answers anyone who asks for it, five weeks after it was
  first reported on 23 October.
- **Not shown:** whether customer records are readable. The records load after the first
  response, and that request was deliberately not made — retrieving real customer data to
  prove the exposure would itself be the harm. The finding stays **open and unverified**.
- **Not re-checked on this date:** the catalogue file, the five dead product links, and the
  footer. Their last observation is 13 November.

## Who can close it

Nobody working in this repository. Closing `/sales` and applying the dead-link patch
(`packages/site-fixes/DEAD_LINK_FIX_SPEC.md`) both need access to the `yacht369` workspace
that hosts the current site. Until then the two items stay on the Owner's list.
