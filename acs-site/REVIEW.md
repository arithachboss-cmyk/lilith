# For the reviewer

You are being asked to check work you did not write. Until you have, every result in
`QA.md` counts as NOT RECEIVED. Report what you find; do not fix it. If you could not
check something, say so rather than leaving it out.

**Review the commit named at the top of `QA.md`**, and state the SHA you reviewed.

A first review was made of `9a00523` and did not accept it. Its report and the builder's
answer are in `reviews/`. The answer has not been reviewed: check each fix it claims
before looking for anything new, and say which of them you could not confirm.

## 1. Run it

```sh
cd acs-site && npm ci
npm run qa                                   # everything except the offline run
node tests/qa/offline.mjs /tmp/acs-offline   # clean clone, no network; needs Linux, root, unshare
```

Report every count, and any failure with its output. Playwright and Chromium must
already be installed on the machine; the project does not install them.

## 2. Check what the tests cannot

| What | Where | Why it needs a person |
|---|---|---|
| The seven evidence quotes | `src/data/evidence.ts`, against the manufacturer page each one cites | The author transcribed them. The gate checks the approver is not the author; it cannot check the transcription. |
| Every screenshot, at full size | `test-results/screens/` | Two defects reached the screen while every automated check passed (Q-01, Q-04 in `QA.md`). |
| The company copy | `/about/`, against `../acs-seo/packages/about-acs/draft-v3-evidenced.md` | A test compares the text; read it for sense. |
| The plan for the old addresses | `src/data/redirect-plan.json` | 30 proposed targets and 50 addresses left as 404 were chosen without traffic or backlink data. |
| The change to the performance check (Q-05 in `QA.md`) | `tests/e2e/cwv.mjs` | The check failed on a newer Chromium and the author changed what it counts. Decide whether hover events the browser dispatches during load should be judged. |
| The host's instructions | `vercel.json`, `src/build/host.ts` | Nothing has been deployed, so no test has seen Vercel apply them. Read the file as Vercel would: is anything missing, or wrong for a static site? |
| The two notes from ACS | `src/data/product-notes.json` | They rest on the Owner's statement alone. Check the wording claims no stock and no price. |

## 3. Try to break it

- **The enquiry endpoint** (`src/server/enquiry-handler.ts`) is the only code here that
  accepts input from outside. Try to store an enquiry without consent, from another
  origin, with extra fields, oversized, or twice.
- Try to make `submitEnquiry` report success without a backend, or with one that fails.
- Try to approve an evidence record as its own author in `src/data/evidence-approvals.json`.
- Add a figure to a note or an override and see whether the build stops you.
- Remove the `[hidden]` rule from `src/styles/site.css` and confirm E33–E35 fail.
- Look in `dist/` for anything that should not be published.
- Import `products` from `src/data/catalog.ts` in `src/client/main.ts` and confirm the
  build refuses the bundle. Then look inside `dist/assets/app.js` yourself: the check
  knows only the internal text it was told about.
- Loosen or break the content security policy in `src/build/host.ts` and confirm the
  unit test on `vercel.json`, E40 or E41 stops you.

## 4. What is known to be missing

Do not report these as findings; they are stated in `README.md` and `QA.md`:
no production enquiry backend, no prices, no stock, no product images, no deployment
(Vercel is chosen; `tests/host/check.mjs` has only ever run against the preview server),
no field performance data, no check in any browser but Chromium, no screen-reader pass.

## 5. What to send back

- The SHA reviewed and the commands run, with their counts.
- Findings, most serious first, each with the file and how to reproduce it.
- What you did not check, and why.
