# The Branches

Home fellowship in Calgary homes every Saturday, 7–9 pm Mountain Time. People also join online. Led by Pastor Cheryl Bay.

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

- Contact form (`src/App.tsx`): while `CONTACT_ENDPOINT` is `''`, it opens a `mailto:` draft to `CONTACT_EMAIL` (`fellowship@thebranches.ca`) and says nothing was sent until the visitor presses send. Set `CONTACT_ENDPOINT` to any URL that accepts a JSON `POST` (a Formspree form URL, for example) and the form submits directly, shows "Message sent" only on a 2xx response, and falls back to the mail draft if the request fails. TODO: the inbox is unconfirmed — King/Cheryl need to confirm a real monitored inbox before any form endpoint is wired.
- YouTube and book links are set in the same file (`YOUTUBE`, `BOOK`).

## Change what we are reading

Edit `src/content/reading.ts`: set `title`, and optionally `passage` or `note` (empty ones show nothing).
Commit to `main`; the GitHub Pages deploy publishes in a couple of minutes.
No computer setup needed: open the file on GitHub, press the pencil icon to edit in the web editor, and commit.

## Change the next gathering date

Edit `src/content/next.ts`: set `date` to the next Saturday (for example `Saturday, December 5, 2026`). We meet every Saturday; do not list exception dates there.
