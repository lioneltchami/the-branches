// Teachings archive. One entry per teaching, newest first (when dates are
// known). Fields:
// - date: exact publish date, ISO 'YYYY-MM-DD'. Leave '' unless Cheryl
//   supplies the real date. Never re-date, never guess.
// - year: publish year. Year-only is all that could be verified from the
//   YouTube channel page (2025 for the stress video, 2023 for the other
//   three), so the site shows the year when no exact date is known.
// - passage: the passage taught. Leave '' until Cheryl supplies it.
// - duration: e.g. '12 min'. Leave '' until Cheryl supplies it.
// - id: the YouTube video ID. Videos are embedded from YouTube on demand
//   (click to play) — never self-host video files on GitHub Pages.
//
// [DRAFT — Cheryl to confirm] The "Currently studying" header in App.tsx
// (book + next Saturday's passage) is a draft until Cheryl confirms the
// current book/position and the passage. The archive below it lists only
// the four existing videos, under "From the archive", never mixed into
// the current series.
export type Teaching = {
  id: string
  title: string
  year: number
  date: string
  passage: string
  duration: string
  src: string
  width: number
  height: number
  portrait: boolean
}

export const TEACHINGS: Teaching[] = [
  {
    id: '0n2rBHGGJYY',
    title: 'How do you respond to stress?',
    year: 2025,
    date: '',
    passage: '',
    duration: '',
    src: 'media/cheryl-teaching.jpg',
    width: 404,
    height: 720,
    portrait: true,
  },
  {
    id: 'i1xwT8xnk_Q',
    title: 'Finding release during brokenness and pain',
    year: 2023,
    date: '',
    passage: '',
    duration: '',
    src: 'media/release.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
  {
    id: 'cjD9VWG-iKo',
    title: 'The destruction of jealousy',
    year: 2023,
    date: '',
    passage: '',
    duration: '',
    src: 'media/jealousy.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
  {
    id: 'HN853kgLK40',
    title: 'Twisted or Acceptable! How do your conversations rank before the Lord?',
    year: 2023,
    date: '',
    passage: '',
    duration: '',
    src: 'media/conversations.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
]

// Set this to a public YouTube playlist ID to show a playlist embed at the
// top of the archive (new uploads then appear with no code change). Leave
// '' and nothing renders. Never invent a playlist ID.
export const TEACHING_PLAYLIST_ID = ''
