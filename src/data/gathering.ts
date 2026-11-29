import { NEXT_GATHERING } from '../content/next'

// Single source of truth for the next Saturday as a calendar event.
// The date comes from src/content/next.ts (the weekly file Cheryl edits);
// the clock times, timezone, area label and exceptions live here because
// they change rarely. Keep the two in step: when the date in next.ts moves,
// the UTC times below are computed from it, so nothing else needs editing.
//
// Times are verified: meal 6–7 pm, gathering 7–9 pm, dessert after. The
// calendar event covers 6–9 pm, meal through gathering.
export const GATHERING = {
  timeZone: 'America/Edmonton',
  startTime: '18:00',
  endTime: '21:00',
  // Area label only. Never a street address, never a neighbourhood invented
  // to fill the field — the address is shared on reply, after someone writes.
  locationLabel: 'Calgary homes — address shared on reply',
  // ISO dates ('YYYY-MM-DD') of Saturdays with no gathering. Empty means
  // every Saturday is on. When the next Saturday is listed here, the site
  // shows a "No gathering" notice and hides the calendar buttons.
  exceptions: [] as string[],
} as const

export function isNextGatheringCancelled(): boolean {
  return (GATHERING.exceptions as readonly string[]).includes(NEXT_GATHERING.dateIso)
}

/** Convert a wall-clock time in a named timezone to a UTC basic-ISO string
 * (YYYYMMDDTHHMMSSZ), for Google Calendar links. Uses Intl, so daylight
 * saving is handled by the platform, not by a hard-coded offset. */
export function localToUtcIso(dateIso: string, time: string, timeZone: string): string {
  const [year, month, day] = dateIso.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const targetMs = Date.UTC(year, month - 1, day, hour, minute)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const zonedAsUtc = (utcMs: number): number => {
    const parts = formatter.formatToParts(new Date(utcMs))
    const get = (type: string): number => Number(parts.find((p) => p.type === type)?.value)
    return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  }
  let utcMs = targetMs
  for (let i = 0; i < 3; i++) {
    const diff = zonedAsUtc(utcMs) - targetMs
    if (diff === 0) break
    utcMs -= diff
  }
  return new Date(utcMs).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

const SITE_URL = 'https://lioneltchami.github.io/the-branches/'

/** Build the .ics file for the next single Saturday only — never a recurring
 * series, so a cancelled Saturday does not live on in anyone's calendar.
 * The file is generated in the browser when the visitor taps the button, so
 * no server content-type is involved. */
export function buildIcs(now = new Date()): string {
  const date = NEXT_GATHERING.dateIso.replace(/-/g, '')
  const dtstamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const description = escapeIcs(
    `Meal 6–7 pm, gathering 7–9 pm, dessert after. Homes in Calgary — address shared on reply. ${SITE_URL}`,
  )
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Branches//Saturday Gathering//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:America/Edmonton',
    'BEGIN:STANDARD',
    'DTSTART:19701101T020000',
    'TZOFFSETFROM:-0600',
    'TZOFFSETTO:-0700',
    'TZNAME:MST',
    'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
    'END:STANDARD',
    'BEGIN:DAYLIGHT',
    'DTSTART:19700308T020000',
    'TZOFFSETFROM:-0700',
    'TZOFFSETTO:-0600',
    'TZNAME:MDT',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
    'END:DAYLIGHT',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${NEXT_GATHERING.dateIso}@thebranches.ca`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=${GATHERING.timeZone}:${date}T${GATHERING.startTime.replace(':', '')}00`,
    `DTEND;TZID=${GATHERING.timeZone}:${date}T${GATHERING.endTime.replace(':', '')}00`,
    'SUMMARY:The Branches — Saturday gathering',
    `DESCRIPTION:${description}`,
    `LOCATION:${escapeIcs(GATHERING.locationLabel)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:The Branches — Saturday gathering',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}

/** Google Calendar "add event" link for the next single Saturday only. */
export function googleCalendarUrl(): string {
  const start = localToUtcIso(NEXT_GATHERING.dateIso, GATHERING.startTime, GATHERING.timeZone)
  const end = localToUtcIso(NEXT_GATHERING.dateIso, GATHERING.endTime, GATHERING.timeZone)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'The Branches — Saturday gathering',
    dates: `${start}/${end}`,
    details: `Meal 6–7 pm, gathering 7–9 pm, dessert after. Homes in Calgary — address shared on reply. ${SITE_URL}`,
    location: GATHERING.locationLabel,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function icsFileName(): string {
  return `the-branches-saturday-${NEXT_GATHERING.dateIso}.ics`
}
