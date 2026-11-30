# Owner decisions — 30 November 2026

Three answers the Owner gave on 30 Nov 2026 to the three questions that were holding the
launch. His words, as written:

> คำ ส่งหลัก คำ ขอส่งราคาไปที่ไหน ใครเป็นผู้รับ ก็ต้องเป็น ACS อยู่แล้ว ใช้ Host ไหน ใช้ Vercel
> ใครเป็นผู้ตรวจภายนอก แล้วแต่เลย ใครก็ได้ เลือกเอาตามสะดวกเลย ตรวจเองได้เลย

| # | Question | Decision | What it does not settle |
|---|---|---|---|
| D-13 | Where do enquiries go, and who receives them? | ACS. | No address, person or system was named. The rebuild assumes `sales@asiancoding.com`, the address the current site already shows, **and that assumption is not the Owner's statement**. How an enquiry is delivered (which mail service, on whose account) is also open; it needs an account and a key only the Owner can provide. |
| D-14 | Which host? | Vercel. | This names the host. It is not an order to deploy: the standing rule that nothing is deployed, published or pointed at by DNS without the Owner's explicit approval still holds, and no deployment has been made. |
| D-15 | Who is the outside reviewer? | Anyone; the builder may choose, and may check the work itself. | See below. |

## How D-15 was applied

The Owner allowed the builder to review its own work. The builder did not take that
option: a check by the author finds what the author already looked for. The review was
given to a separate agent that had not seen the code or the conversation, with
instructions to break it and report, not to fix (`../acs-site/REVIEW.md`).

What that review is and is not:

- It is a second pass by something that did not write the code, on a named commit.
- It is not a person, it is not from another organisation, and it runs the same kind of
  model as the builder, so it can share the builder's blind spots.
- It does not replace the Owner's UAT (T18) and it is not a security audit.

The review's report and what was done about each finding are in
`../acs-site/reviews/`.

## What changed because of them

- `../acs-site/vercel.json` and `../acs-site/src/build/host.ts`: the host's instructions,
  written from the same rules the site is built from.
- `../acs-site/tests/host/check.mjs`: a read-only check to run against the deployed address
  once a deployment is approved.
- Nothing was deployed. No account, project, domain or DNS record was created or changed.
