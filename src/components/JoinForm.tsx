import { useState, type FormEvent } from 'react'
import { useForm, ValidationError } from '@formspree/react'

// Join form. Two paths, one form:
// - Formspree (when VITE_FORMSPREE_FORM_ID is set): posts to Formspree and
//   shows "Message sent" inline ONLY on a real 2xx response — the
//   @formspree/react `succeeded` flag is set only then. A mailto link stays
//   underneath as the fallback, and on failure the error note offers it.
// - Mailto (no form ID set): opens a mail draft, honestly labelled —
//   nothing is sent by the page itself.
// TODO: inbox unconfirmed. The Formspree destination must be a real
// monitored inbox (fellowship@thebranches.ca is unconfirmed). Do not set
// VITE_FORMSPREE_FORM_ID until King/Cheryl confirm who reads the inbox.
const FORMSPREE_FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID as string | undefined

type Request = {
  name: string
  email: string
  joining: string
  area: string
  adults: string
  children: string
  message: string
}

function readRequest(form: HTMLFormElement): Request {
  const data = new FormData(form)
  const get = (key: string): string => String(data.get(key) || '').trim()
  return {
    name: get('name'),
    email: get('email'),
    joining: get('joining'),
    area: get('area'),
    adults: get('adults'),
    children: get('children'),
    message: get('message'),
  }
}

function draftHref(request: Request, contactEmail: string): string {
  const lines = [
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    `Joining: ${request.joining}`,
  ]
  if (request.area) lines.push(`Area or city: ${request.area}`)
  lines.push(`Adults: ${request.adults}`, `Children: ${request.children}`)
  if (request.message) lines.push('', request.message)
  const subject = encodeURIComponent(`The Branches: Saturday visit from ${request.name || 'a friend'}`)
  return `mailto:${contactEmail}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`
}

function Fields() {
  return (
    <>
      <label>
        Name
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        How will you join?
        <select name="joining" required defaultValue="">
          <option value="" disabled>
            Choose one
          </option>
          <option>In person in Calgary</option>
          <option>On Zoom</option>
        </select>
      </label>
      <label>
        Area of Calgary, or city and country on Zoom (optional)
        <input name="area" type="text" autoComplete="off" />
      </label>
      <div className="form__row">
        <label>
          Adults
          <input name="adults" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} required />
        </label>
        <label>
          Children
          <input name="children" type="number" inputMode="numeric" min={0} max={20} defaultValue={0} required />
        </label>
      </div>
      <label>
        Message (optional)
        <textarea name="message" rows={4} placeholder="I’d like to come this Saturday. Questions are welcome." />
      </label>
    </>
  )
}

function SentNote({ onAgain }: { onAgain: () => void }) {
  return (
    <div className="form form--done" tabIndex={-1} role="status">
      <h3>Message sent</h3>
      <p>We have it. We reply within a day with Saturday’s address or the Zoom link.</p>
      <button className="text-link" type="button" onClick={onAgain}>
        Send another
      </button>
    </div>
  )
}

function FormspreeForm({ contactEmail }: { contactEmail: string }) {
  const [state, handleSubmit, reset] = useForm(FORMSPREE_FORM_ID ?? '', {
    data: { _subject: 'The Branches: Saturday visit' },
  })

  if (state.succeeded) {
    return <SentNote onAgain={reset} />
  }

  const hasErrors = state.errors !== null

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Fields />
      {/* Honeypot: real visitors leave this empty; bots fill it in. */}
      <label className="sr" aria-hidden="true">
        Leave this empty
        <input name="_gotcha" type="text" autoComplete="off" tabIndex={-1} />
      </label>
      <ValidationError prefix="Email" field="email" errors={state.errors} />
      <ValidationError errors={state.errors} />
      <button className="btn btn--block" type="submit" disabled={state.submitting}>
        {state.submitting ? 'Sending…' : 'Send my request'}
      </button>
      {hasErrors && (
        <p className="form-note form-note--error" role="alert">
          That did not send. Write to{' '}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a> instead.
        </p>
      )}
      <p className="form-note">
        Prefer email? Write to <a href={`mailto:${contactEmail}`}>{contactEmail}</a> directly —
        the form above sends to the same place.
      </p>
    </form>
  )
}

function MailtoForm({ contactEmail }: { contactEmail: string }) {
  const [drafted, setDrafted] = useState(false)

  function handleContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const request = readRequest(form)
    window.location.href = draftHref(request, contactEmail)
    setDrafted(true)
  }

  return (
    <form className="form" onSubmit={handleContact}>
      <Fields />
      <button className="btn btn--block" type="submit">
        Email us about Saturday
      </button>
      {drafted && (
        <p className="form-note" role="status">
          Your mail app should open with the note drafted. Nothing is sent until you press send
          there. If nothing opened, write to{' '}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      )}
      {!drafted && (
        <p className="form-note">
          This opens a draft to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Your mail
          app sends it, not this page.
        </p>
      )}
    </form>
  )
}

export function JoinForm({ contactEmail }: { contactEmail: string }) {
  if (FORMSPREE_FORM_ID) {
    return <FormspreeForm contactEmail={contactEmail} />
  }
  return <MailtoForm contactEmail={contactEmail} />
}
