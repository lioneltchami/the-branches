import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import './App.css'
import { READING } from './content/reading'
import { NEXT_GATHERING } from './content/next'

const YOUTUBE = 'https://www.youtube.com/@cheryloutten8100'
const BOOK = 'https://www.cherylbay.com/'
// TODO: inbox unconfirmed. fellowship@thebranches.ca is the address the site
// has used so far, but King/Cheryl still need to confirm a real monitored
// inbox before any form endpoint is wired (CONTACT_ENDPOINT stays '' until
// then, so the form only opens a mail draft and sends nothing itself).
const CONTACT_EMAIL = 'fellowship@thebranches.ca'
const CONTACT_ENDPOINT: string = ''
const ASK_LABEL = CONTACT_ENDPOINT ? 'Ask about Saturday' : 'Email us about Saturday'

type FormStatus = 'idle' | 'sending' | 'sent' | 'drafted' | 'failed'

const NAV = [
  { href: '#new-here', label: 'New here' },
  { href: '#gather', label: 'Gather' },
  { href: '#pastor', label: 'Cheryl' },
  { href: '#teachings', label: 'Teachings' },
  { href: '#faq', label: 'FAQ' },
  { href: '#join', label: 'Write to us' },
] as const

const VIDEOS = [
  {
    id: '0n2rBHGGJYY',
    title: 'How do you respond to stress?',
    year: 2025,
    src: 'media/cheryl-teaching.jpg',
    width: 404,
    height: 720,
    portrait: true,
  },
  {
    id: 'i1xwT8xnk_Q',
    title: 'Finding release during brokenness and pain',
    year: 2023,
    src: 'media/release.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
  {
    id: 'cjD9VWG-iKo',
    title: 'The destruction of jealousy',
    year: 2023,
    src: 'media/jealousy.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
  {
    id: 'HN853kgLK40',
    title: 'Twisted or Acceptable! How do your conversations rank before the Lord?',
    year: 2023,
    src: 'media/conversations.jpg',
    width: 1080,
    height: 720,
    portrait: false,
  },
] as const

const FAQ = [
  {
    q: 'When do you meet?',
    a: 'Every Saturday, Mountain Time. Meal 6–7 pm, then the gathering 7–9 pm, then dessert. In homes around Calgary, and on Zoom.',
  },
  {
    q: 'Where do you meet in Calgary?',
    a: 'Hosting rotates between members’ homes. After you write, we send the next address. We don’t post it here.',
  },
  {
    q: 'Can I join online from another country?',
    a: 'Yes. Online is through Zoom. People already join from Africa and North America. Tell us where you are and we’ll send the Zoom link for the next Saturday.',
  },
  {
    q: 'How soon do you reply?',
    a: 'Within a day.',
  },
  {
    q: 'Is there a meal?',
    a: 'Yes, from 6 to 7 pm, before we start. Dessert comes after we finish. During the week members agree on what to cook, and each brings a dish to the hosting home. First-time guests do not bring a dish. Just come and join.',
  },
  {
    q: 'What about parking, what to wear, and a Bible?',
    a: 'We don’t list those here. Ask in your message and we reply within a day.',
  },
  {
    q: 'Can I just listen?',
    a: 'Yes. In person you can just listen. On Zoom your video can be on or off.',
  },
  {
    q: 'What should I expect the first time?',
    a: 'People will say hello. We read the Bible, pray, and talk. There is no stage.',
  },
  {
    q: 'Do I need to commit before I come?',
    a: 'No. Come once. You don’t have to decide that night whether you’ll come back.',
  },
] as const

type Photo = { src: string; width: number; height: number; alt: string; caption: string }

const PHOTOS = {
  meal: {
    src: 'media/gathering/meal-slow-cookers-1200.webp',
    width: 1200,
    height: 708,
    alt: 'A slow cooker of soup with a ladle on a crowded table. Behind it, a person in red holds a plate.',
    caption: 'Slow cookers on the meal table, and plates being filled.',
  },
  study: {
    src: 'media/gathering/study-handout-1200.webp',
    width: 1200,
    height: 725,
    alt: 'A person in a denim shirt holds a printed page of small text in a dim room with a coffee table.',
    caption: 'A printed study sheet in someone’s hands.',
  },
  together: {
    src: 'media/gathering/living-room-guitar-400.webp',
    width: 400,
    height: 300,
    alt: 'Black and white photo of adults and children in a living room. One person plays a guitar, food is on a coffee table, and a screen with text is on the wall.',
    caption: 'Adults and children together in a living room.',
  },
} satisfies Record<string, Photo>

function PhotoFigure({ photo }: { photo: Photo }) {
  return (
    <figure className="photo">
      <img
        src={asset(photo.src)}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
      />
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

function readRequest(form: HTMLFormElement) {
  const data = new FormData(form)
  const get = (key: string) => String(data.get(key) || '').trim()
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

function draftHref(request: ReturnType<typeof readRequest>) {
  const lines = [
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    `Joining: ${request.joining}`,
  ]
  if (request.area) lines.push(`Area or city: ${request.area}`)
  lines.push(`Adults: ${request.adults}`, `Children: ${request.children}`)
  if (request.message) lines.push('', request.message)
  const subject = encodeURIComponent(`The Branches: Saturday visit from ${request.name || 'a friend'}`)
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`
}

function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [status, setStatus] = useState<FormStatus>('idle')
  const [fallbackHref, setFallbackHref] = useState('')
  const sentRef = useRef<HTMLDivElement>(null)
  const [openFaq, setOpenFaq] = useState(0)
  const faqId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const toggle = toggleRef.current
    const drawer = drawerRef.current
    if (!toggle || !drawer) return
    const links = [...drawer.querySelectorAll<HTMLAnchorElement>('a')]
    const first = links[0]
    const last = links[links.length - 1]
    first?.focus()

    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        toggle?.focus()
        return
      }
      if (event.key !== 'Tab' || !first || !last || !toggle) return
      const active = document.activeElement
      if (event.shiftKey && (active === first || active === toggle)) {
        event.preventDefault()
        ;(active === first ? toggle : last).focus()
      } else if (!event.shiftKey && (active === last || active === toggle)) {
        event.preventDefault()
        ;(active === last ? toggle : first).focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 55rem)')
    const closeIfWide = () => {
      if (wide.matches) setMenuOpen(false)
    }
    wide.addEventListener('change', closeIfWide)
    return () => wide.removeEventListener('change', closeIfWide)
  }, [])

  function goTo(event: MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault()
    document.body.style.overflow = ''
    setMenuOpen(false)
    const id = href.slice(1)
    window.history.pushState(null, '', href)
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' })
      document.getElementById(`${id}-title`)?.focus({ preventScroll: true })
    })
  }

  async function handleContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const request = readRequest(form)
    const href = draftHref(request)
    if (!CONTACT_ENDPOINT) {
      window.location.href = href
      setStatus('drafted')
      return
    }
    setStatus('sending')
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...request,
          _subject: `The Branches: Saturday visit from ${request.name}`,
        }),
      })
      if (!response.ok) throw new Error(String(response.status))
      form.reset()
      setStatus('sent')
    } catch {
      setFallbackHref(href)
      setStatus('failed')
    }
  }

  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus()
  }, [status])

  return (
    <div className="site">
      <div className="amb-grain" aria-hidden="true" />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <div className="nav__inner">
          <a className="nav__brand" href="#top" onClick={(event) => goTo(event, '#top')}>
            <BranchMark />
            <span>The Branches</span>
          </a>
          <nav className="nav__links" aria-label="Primary">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} onClick={(event) => goTo(event, item.href)}>
                {item.label}
              </a>
            ))}
          </nav>
          <button
            ref={toggleRef}
            type="button"
            className={`nav__toggle ${menuOpen ? 'is-open' : ''}`}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        <div
          ref={drawerRef}
          id="mobile-menu"
          className={`nav__drawer ${menuOpen ? 'is-open' : ''}`}
          hidden={!menuOpen}
        >
          <nav aria-label="Primary">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} onClick={(event) => goTo(event, item.href)}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main">
        <section id="top" className="hero">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <h1 id="top-title" tabIndex={-1}>
                The Branches
              </h1>
              <p className="lede">
                Home fellowship in Calgary. We read the Bible, pray, and talk. People also join
                online.
              </p>
              <p className="verse">
                <span>“I am the vine; you are the branches.”</span>
                <cite>John 15:5</cite>
              </p>
              <SaturdayCard />
              <div className="hero__actions">
                <a className="btn" href="#join">
                  {ASK_LABEL}
                </a>
                <a className="text-link" href={YOUTUBE} target="_blank" rel="noreferrer">
                  Cheryl on YouTube
                  <span className="sr"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
            <figure className="hero__figure">
              <img
                src={asset('media/cheryl-teaching.jpg')}
                width={404}
                height={720}
                alt="Pastor Cheryl Bay speaking, seated by a window."
              />
              <figcaption>From her teaching “How do you respond to stress?”.</figcaption>
            </figure>
          </div>
        </section>

        <section id="new-here" className="section">
          <div className="wrap narrow">
            <h2 id="new-here-title" tabIndex={-1}>
              Coming for the first time
            </h2>
            <p>Write to us. We send the next address or the online link.</p>
            <ol className="steps">
              <li>
                <h3>Say who you are</h3>
                <p>Your name, whether you’re coming to a Calgary home or joining on Zoom, and how many adults and children.</p>
              </li>
              <li>
                <h3>Get the next gathering</h3>
                <p>We reply with the address or the link. Neither one is posted here. You do not need to bring a dish.</p>
              </li>
              <li>
                <h3>Come that Saturday</h3>
                <p>We read, pray, and talk. One visit is enough; you decide later about returning.</p>
              </li>
            </ol>
          </div>
        </section>

        <section id="gather" className="section section--paper gather">
          <div className="wrap gather__grid">
            <div className="gather__intro">
              <h2 id="gather-title" tabIndex={-1}>
                When we are together
              </h2>
              <p>
                Saturdays, in a member’s home in Calgary or on Zoom. People will say hello. There
                is no stage.
              </p>
              <p>
                We meet in the way of Acts 2:42–47: in homes, around a table, with the Bible
                open — reading, praying, talking, and sharing a meal together. No stage, nothing
                to perform.
              </p>
              <dl className="parts">
                <div>
                  <dt>6–7 pm</dt>
                  <dd>
                    The meal, before we start. Members agree on a menu during the week and each
                    brings a dish to the home. First-time guests do not bring one. Just come and
                    join.
                    <PhotoFigure photo={PHOTOS.meal} />
                  </dd>
                </div>
                <div>
                  <dt>7–9 pm</dt>
                  <dd>
                    We read the Bible, talk about it, and pray. Pastor Cheryl leads.
                    <PhotoFigure photo={PHOTOS.study} />
                  </dd>
                </div>
                <div>
                  <dt>After we finish</dt>
                  <dd>Dessert.</dd>
                </div>
                <div>
                  <dt>On Zoom</dt>
                  <dd>
                    Join from wherever you are. Ask for the link and we send it for the next
                    Saturday. Your video can be on or off.
                  </dd>
                </div>
              </dl>
              <p className="gather__welcome">
                You can just listen. No question is stupid. Come willing to be there, whatever you
                think you know or don’t know.
              </p>
            </div>
            <aside className="children" aria-labelledby="children-title">
              <PhotoFigure photo={PHOTOS.together} />
              <h3 id="children-title">Children come too</h3>
              <p>All ages are welcome. For children, the evening goes in this order.</p>
              <ol className="kids-flow">
                <li>We start together.</li>
                <li>The children eat.</li>
                <li>Then they join us.</li>
              </ol>
              <p>
                Children have their own interactive sessions on the same topic being studied, so
                everyone is on the same page. Right now that is {READING.title}.
              </p>
              <p>Put the number of children in your note when you write.</p>
            </aside>
          </div>
        </section>

        <section id="pastor" className="section">
          <div className="wrap narrow">
            <h2 id="pastor-title" tabIndex={-1}>
              Pastor Cheryl Bay
            </h2>
            <p>
              Pastor Cheryl Bay leads The Branches and teaches at the Saturday gatherings. She
              is the author of <em>What Not to Say — How to Walk With The Wounded</em>, a book
              for people in grief and the friends walking with them; her site is cherylbay.com.
              A few of her recent messages are below, so you can hear her teach before you
              come.
            </p>
            <p>
              <a className="text-link" href={YOUTUBE} target="_blank" rel="noreferrer">
                Cheryl on YouTube
                <span className="sr"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </section>

        <section id="teachings" className="section section--paper">
          <div className="wrap">
            <div className="section__head">
              <h2 id="teachings-title" tabIndex={-1}>
                Teachings
              </h2>
              <a className="text-link" href={YOUTUBE} target="_blank" rel="noreferrer">
                Cheryl on YouTube
                <span className="sr"> (opens in a new tab)</span>
              </a>
            </div>
            <div className="videos">
              {VIDEOS.map((video) => (
                <a
                  key={video.id}
                  className={`video ${video.portrait ? 'video--portrait' : ''}`}
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="video__frame">
                    <img
                      src={asset(video.src)}
                      width={video.width}
                      height={video.height}
                      alt=""
                    />
                    <span className="video__play" aria-hidden="true" />
                  </span>
                  <span className="video__title">{video.title}</span>
                  <span className="video__date">{video.year}</span>
                  <span className="sr"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="wrap faq">
            <div>
              <h2 id="faq-title" tabIndex={-1}>
                Questions
              </h2>
              <p>What people ask before they write.</p>
            </div>
            <div className="faq__list">
              {FAQ.map((item, index) => {
                const open = openFaq === index
                const panelId = `${faqId}-panel-${index}`
                const buttonId = `${faqId}-button-${index}`
                return (
                  <div className="faq__item" key={item.q}>
                    <h3>
                      <button
                        type="button"
                        id={buttonId}
                        className="faq__q"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenFaq(open ? -1 : index)}
                      >
                        <span>{item.q}</span>
                        <span className="faq__icon" aria-hidden="true">
                          {open ? '–' : '+'}
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!open}
                      className="faq__a"
                    >
                      <p>{item.a}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section id="join" className="section section--paper">
          <div className="wrap join">
            <div>
              <h2 id="join-title" tabIndex={-1}>
                Write to us
              </h2>
              <p className="join__note">
                Tell us whether you are coming to a Calgary home or joining on Zoom, and how many
                adults and children. We reply within a day with the address or the Zoom link.
              </p>
            </div>
            {status === 'sent' ? (
              <div className="form form--done" ref={sentRef} tabIndex={-1} role="status">
                <h3>Message sent</h3>
                <p>
                  We have it. We reply within a day with Saturday’s address or the Zoom link.
                </p>
                <button className="text-link" type="button" onClick={() => setStatus('idle')}>
                  Send another
                </button>
              </div>
            ) : (
              <form className="form" onSubmit={handleContact}>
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
                <button className="btn btn--block" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : CONTACT_ENDPOINT ? 'Send my request' : ASK_LABEL}
                </button>
                {status === 'drafted' && (
                  <p className="form-note" role="status">
                    Your mail app should open with the note drafted. Nothing is sent until you press
                    send there. If nothing opened, write to{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                  </p>
                )}
                {status === 'failed' && (
                  <p className="form-note form-note--error" role="alert">
                    That did not send. <a href={fallbackHref}>Open an email draft instead</a>, or
                    write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                  </p>
                )}
                {!CONTACT_ENDPOINT && status !== 'drafted' && (
                  <p className="form-note">
                    This opens a draft to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                    Your mail app sends it, not this page.
                  </p>
                )}
              </form>
            )}
          </div>
        </section>

        <section id="share" className="section share">
          <div className="wrap share__inner">
            <img
              className="share__preview"
              src={asset('media/the-branches-flyer-preview-448.webp')}
              alt="The Branches flyer: Saturdays Around the Table. Meal at 6 pm, then gathering 7 to 9 pm Mountain Time, every Saturday, over a photo of a pot of food."
              width={448}
              height={560}
              loading="lazy"
              decoding="async"
            />
            <div>
              <h2 id="share-title" tabIndex={-1}>
                Share this flyer
              </h2>
              <p>
                Know someone who might like to come? Post it or print it. Send them to this page
                to ask about Saturday.
              </p>
              <ul className="share__links">
                <li>
                  <a className="btn" href={asset('media/the-branches-flyer-1080x1350.png')} download>
                    Download for social (PNG)
                  </a>
                </li>
                <li>
                  <a className="text-link" href={asset('media/the-branches-flyer-8.5x11.pdf')} download>
                    Download to print (PDF, letter size)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="book" className="section book">
          <div className="wrap narrow">
            <h2 id="book-title" tabIndex={-1}>
              What Not to Say
            </h2>
            <p className="book__sub">How to Walk With The Wounded</p>
            <p>
              Cheryl wrote this for people in grief, and for the friends walking with them: what
              to say, and what to leave unsaid. The book and her own site live at cherylbay.com.
            </p>
            <p>
              <a className="text-link" href={BOOK} target="_blank" rel="noreferrer">
                Visit cherylbay.com
                <span className="sr"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer__inner">
          <div className="footer__brand">
            <BranchMark />
            <div>
              <strong>The Branches</strong>
              <p>Led by Pastor Cheryl Bay</p>
            </div>
          </div>
          <p className="footer__links">
            <a href={YOUTUBE} target="_blank" rel="noreferrer">
              Cheryl on YouTube
            </a>
            <a href={BOOK} target="_blank" rel="noreferrer">
              Book
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
            <a href="#faq" onClick={(event) => goTo(event, '#faq')}>
              FAQ
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

function SaturdayCard() {
  return (
    <div className="saturday" role="group" aria-label="When we meet">
      <div className="saturday__head">
        <BranchMark />
        <p className="saturday__day">Every Saturday</p>
      </div>
      <p className="saturday__time">7–9 pm Mountain Time</p>
      <p className="saturday__next">Next gathering: {NEXT_GATHERING.date}</p>
      <ul>
        <li>Calgary homes; hosting rotates</li>
        <li>Online on Zoom</li>
        <li>Meal 6–7 pm before we start; dessert after</li>
        <li>All ages welcome, with children’s sessions on the same topic</li>
        <li>Pastor Cheryl Bay</li>
      </ul>
      <p className="saturday__reading">
        <span>Now reading</span>
        {READING.title}
        {READING.passage ? `, ${READING.passage}` : ''}
        {READING.note && <small>{READING.note}</small>}
      </p>
    </div>
  )
}

function BranchMark() {
  return (
    <svg className="mark" viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 34V8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M20 16c-6-4.5-10.5-3-13.5 1.5 4.5.8 9 3 13.5 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M20 20c6-4.5 10.5-3 13.5 1.5-4.5.8-9 3-13.5 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="7" r="2" fill="currentColor" />
    </svg>
  )
}

export default App
