# The Branches

Saturday home fellowship in Calgary. Every Saturday, 7–9 pm Mountain Time, in Calgary homes and online. Led by Pastor Cheryl Bay.

[https://lioneltchami.github.io/the-branches/](https://lioneltchami.github.io/the-branches/)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Notes

- Contact form (`src/components/JoinForm.tsx`): with no Formspree form ID set, it opens a `mailto:` draft to `CONTACT_EMAIL` (`fellowship@thebranches.ca`) and says nothing was sent until the visitor presses send. Set `VITE_FORMSPREE_FORM_ID` (see `.env.example`) and the form posts to Formspree, shows "Message sent" only on a 2xx response, and keeps a mailto link underneath as the fallback. TODO: the inbox is unconfirmed — King/Cheryl need to confirm a real monitored inbox before any form ID is set.
- YouTube and book links are set in `src/App.tsx` (`YOUTUBE`, `BOOK`).
- No Google Business Profile has been created for the fellowship. A home fellowship is not clearly covered by Google's service-area model, and the home address must never be published. If King/Cheryl decide otherwise, that is a Google-account task, not a code change — the site itself stays address-free.
- Accessibility: the site was self-checked (44 px minimum touch targets; rust `#9c3328` on paper `#f7f4ef` measures 6.56:1, which passes WCAG 2.1 AA for normal text). It has not been independently audited — the footer says so honestly.

## Change what we are reading

Edit `src/content/reading.ts`: set `title`, and optionally `passage` or `note` (empty ones show nothing).
Commit to `main`; the GitHub Pages deploy publishes in a couple of minutes.
No computer setup needed: open the file on GitHub, press the pencil icon to edit in the web editor, and commit.

## Change the next gathering date

Edit `src/content/next.ts`: set `date` and `dateIso` together to the next Saturday (for example `Saturday, December 5, 2026` and `2026-12-05`). Set `passage` to the passage for that Saturday — leave it `''` until Cheryl supplies it; never invent a passage. We meet every Saturday; do not list exception dates there. If a Saturday is ever skipped, say so in `note`, and add its ISO date to `exceptions` in `src/data/gathering.ts` so the calendar buttons hide and a "No gathering" notice shows instead.

## Change the calendar buttons

The next-Saturday event lives in `src/data/gathering.ts` (single source of truth): the date comes from `src/content/next.ts`, the times are 6–9 pm Mountain Time (`America/Edmonton`), and the location is an area label only — never a street address. The buttons offer the next single Saturday only, never a recurring series. The `.ics` file is generated in the visitor's browser when they tap the button, so no server content-type is involved; a static `.ics` file on GitHub Pages has not been tested, and its content-type there is unverified.

## Change the teachings

Edit `src/data/teachings.ts`: one entry per teaching (date, title, passage, duration, YouTube video ID). Leave `date`, `passage`, and `duration` as `''` until Cheryl supplies the real values — never re-date, never guess. The year is shown when no exact date is known. Set `TEACHING_PLAYLIST_ID` to a public YouTube playlist ID to show a playlist embed; leave it `''` and nothing renders. Videos are embedded from YouTube on demand (click to play) — never self-host video files.

## Change what we believe

Edit `src/content/beliefs.ts`. The sentences there are a draft marked `[DRAFT — Cheryl to confirm]` — plain words only, no theology copied from another church. Do not treat them as a finished statement of faith until Cheryl approves or rewrites them.

## Adding a gathering photo

Photos are added by Cheryl/King only, with consent from everyone identifiable in them. Never use a stock photo.

1. Save the photo as WebP under `public/photos/` (well under ~200 KB).
2. Add one entry to `GALLERY_PHOTOS` in `src/data/photos.ts`: file, width, height, alt text (what is actually in the photo, plainly), and a one-line caption about what is happening. Never invent names, dates, or attendance numbers in a caption.
3. Confirm written consent from everyone identifiable in the photo, and keep that consent with the fellowship.

While `GALLERY_PHOTOS` is empty, the photo strip renders nothing at all — no section, no placeholder, no stock photo.

## Keeping the FAQ and its schema in step

The visible FAQ lives in `src/App.tsx` (`FAQ`) and the same questions and answers appear word-for-word in the `FAQPage` JSON-LD block in `index.html`. If you change one, change the other, and check them against each other before committing. The `Church` JSON-LD in `index.html` carries no street address and no geo coordinates — keep it that way.
