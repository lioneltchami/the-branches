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
  // Confirmed by King 2026-11-29: this Saturday's passage is John 11:17-19.
  // Who updates this field weekly is still open — see the words file.
  // Never invent a passage, topic, or summary beyond the reference itself.
  passage: 'John 11:17-19',
  note: '',
} as const
