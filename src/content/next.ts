// One file to update each week: the next Saturday gathering.
// Change `date` and `dateIso` together to the next Saturday; the site shows
// them on the Saturday card, in the Teachings header, and in the calendar
// buttons (see src/data/gathering.ts). We meet every Saturday — do not list
// exception dates here. If a Saturday is ever skipped, say so in `note`
// instead of inventing a date, and add its ISO date to `exceptions` in
// src/data/gathering.ts so the calendar buttons hide.
export const NEXT_GATHERING = {
  date: 'Saturday, December 5, 2026',
  dateIso: '2026-12-05',
  // [DRAFT — Cheryl to confirm] The passage (or topic) for this Saturday.
  // Leave '' until Cheryl supplies it. Never invent a passage. While it is
  // empty, the site shows no passage line at all.
  passage: '',
  note: '',
} as const
