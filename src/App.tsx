import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import './App.css'
import { READING } from './content/reading'
import { NEXT_GATHERING } from './content/next'
import { BELIEFS } from './content/beliefs'
import { TEACHINGS, TEACHING_PLAYLIST_ID, type Teaching } from './data/teachings'
import { GALLERY_PHOTOS } from './data/photos'
import {
  buildIcs,
  googleCalendarUrl,
  icsFileName,
  isNextGatheringCancelled,
} from './data/gathering'
import { JoinForm } from './components/JoinForm'

const YOUTUBE = 'https://www.youtube.com/@cheryloutten8100'
const BOOK = 'https://www.cherylbay.com/'
// TODO: inbox unconfirmed. fellowship@thebranches.ca is the address the site
// has used so far, but King/Cheryl still need to confirm a real monitored
// inbox before any form endpoint is wired (no form ID is set until then, so
// the form only opens a mail draft and sends nothing itself).
const CONTACT_EMAIL = 'fellowship@thebranches.ca'
const ASK_LABEL = import.meta.env.VITE_FORMSPREE_FORM_ID
  ? 'Ask about Saturday'
  : 'Email us about Saturday'

// [to confirm — Cheryl to supply] A 60–90 second welcome video of Cheryl in
// a real home, saying what happens on a Saturday. Leave '' until a real
// video URL is supplied. While it is empty, nothing renders — no slot, no
// placeholder. Set it to a YouTube embed URL
// (https://www.youtube-nocookie.com/embed/…) to play it on the page, or to
// any other URL to link out to it instead.
const WELCOME_VIDEO_URL: string = ''

const NAV = [
  { href: '#new-here', label: 'New here' },
  { href: '#gather', label: 'Gather' },
  { href: '#pastor', label: 'Cheryl' },
  { href: '#teachings', label: 'Teachings' },
  { href: '#faq', label: 'FAQ' },
  { href: '#join', label: 'Write to us' },
] as const

// First-visit FAQ. Answers are one paragraph each, from verified facts
// unless marked [DRAFT — Cheryl to confirm] in the words file
// (the-branches-words.md). The same questions and answers appear
// word-for-word in the FAQPage JSON-LD in index.html — if you change one,
// change the other, and re-check them against each other.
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
    q: 'Do I need to bring anything?',
    a: 'No. First-time guests do not bring a dish — just come and join us for the meal at 6 pm. After that, members agree on a menu during the week and each brings a dish to the hosting home.',
  },
  {
    q: 'Can I just listen?',
    a: 'Yes. You do not have to speak or pray aloud, and no one will ask you to. In person you can just listen. On Zoom your video can be on or off.',
  },
  {
    // [DRAFT — Cheryl to confirm]
    q: 'Do I have to believe already?',
    a: 'No. Come once and listen. You do not have to decide that night whether you believe, or whether you will come back.',
  },
  {
    q: 'What do children do?',
    a: 'All ages are welcome. We start together, the children eat, then they have their own interactive sessions on the same topic being studied, so everyone is on the same page. Right now that is The Gospel of John. Put the number of children in your note when you write.',
  },
  {
    // [DRAFT — Cheryl to confirm]
    q: 'What if I’m late, or need to leave early?',
    a: 'Come when you can. The meal runs 6–7 pm and the gathering 7–9 pm, so coming at 7 is fine. If you need to leave before we finish, that is fine too — just let someone know on your way out.',
  },
  {
    q: 'How does Zoom work?',
    a: 'After you write, we send the Zoom link for the next Saturday. Your video can be on or off, and you can just listen. We do not post the link here.',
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

function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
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
              <p className="hero__eyebrow">The Branches</p>
              <h1 id="top-title" tabIndex={-1}>
                Saturday home fellowship in Calgary
              </h1>
              <p className="lede">
                We read the Bible, pray, and talk. People also join online.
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
            <WelcomeVideo />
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
              <p>
                <a className="text-link" href="#beliefs" onClick={(event) => goTo(event, '#beliefs')}>
                  What we believe, in plain words
                </a>
              </p>
              <h3 className="gather__timeline-title">A Saturday, minute by minute</h3>
              <ol className="timeline">
                <li>
                  <span className="timeline__time">6:00 pm</span>
                  <div>
                    <h4>Arrive for the meal</h4>
                    <p>
                      The meal runs 6–7 pm, before we start. Members agree on a menu during the
                      week and each brings a dish to the home. First-time guests do not bring
                      one. Just come and join.
                    </p>
                    <PhotoFigure photo={PHOTOS.meal} />
                  </div>
                </li>
                <li>
                  <span className="timeline__time">7:00 pm</span>
                  <div>
                    <h4>We read the Bible together</h4>
                    <p>Pastor Cheryl leads. We read, talk about it, and pray.</p>
                    <PhotoFigure photo={PHOTOS.study} />
                  </div>
                </li>
                <li>
                  <span className="timeline__time">During the gathering</span>
                  <div>
                    <h4>Talk and prayer</h4>
                    <p>
                      We talk about what we read, and we pray. You do not have to speak or pray
                      aloud — you can just listen.
                    </p>
                  </div>
                </li>
                <li>
                  <span className="timeline__time">9:00 pm</span>
                  <div>
                    <h4>We finish</h4>
                    <p>The gathering ends at 9 pm.</p>
                  </div>
                </li>
                <li>
                  <span className="timeline__time">After we finish</span>
                  <div>
                    <h4>Dessert</h4>
                    <p>Dessert comes after we finish.</p>
                  </div>
                </li>
                <li>
                  <span className="timeline__time">On Zoom</span>
                  <div>
                    <h4>Join from wherever you are</h4>
                    <p>
                      Ask for the link and we send it for the next Saturday. Your video can be
                      on or off.
                    </p>
                  </div>
                </li>
              </ol>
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
          <PhotoStrip />
        </section>

        <section id="beliefs" className="section">
          <div className="wrap narrow">
            <h2 id="beliefs-title" tabIndex={-1}>
              What we believe
            </h2>
            <p>In plain words.</p>
            <ul className="beliefs">
              {BELIEFS.map((sentence) => (
                <li key={sentence}>{sentence}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="pastor" className="section section--paper">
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

        <section id="teachings" className="section">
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
            <div className="teachings__current">
              <h3>Currently studying</h3>
              <p>
                {READING.title}. Next gathering {NEXT_GATHERING.date}
                {NEXT_GATHERING.passage ? ` — this Saturday: ${NEXT_GATHERING.passage}` : ''}.
              </p>
            </div>
            {TEACHING_PLAYLIST_ID && (
              <div className="video__embed">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/videoseries?list=${TEACHING_PLAYLIST_ID}`}
                  title="Teachings playlist"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            )}
            <h3 className="teachings__archive">From the archive</h3>
            <div className="videos">
              {TEACHINGS.map((teaching) => (
                <TeachingCard key={teaching.id} teaching={teaching} />
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="section section--paper">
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

        <section id="join" className="section">
          <div className="wrap join">
            <div>
              <h2 id="join-title" tabIndex={-1}>
                Write to us
              </h2>
              <p className="join__note">
                Tell us whether you are coming to a Calgary home or joining on Zoom, and how many
                adults and children. We reply within a day with the address or the Zoom link.
                We have a WhatsApp group for staying in touch between Saturdays — ask us about joining it when you write, and we will send you the invite.
              </p>
            </div>
            <JoinForm contactEmail={CONTACT_EMAIL} />
          </div>
        </section>

        <section id="share" className="section section--paper share">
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
            <p className="book__by">By Cheryl Bay.</p>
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
          <p className="footer__access">
            This site was self-checked for accessibility; it has not been independently audited.
            If something is hard to use, please{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>write to us</a>.
          </p>
        </div>
      </footer>
    </div>
  )
}

function WelcomeVideo() {
  if (!WELCOME_VIDEO_URL) return null
  if (WELCOME_VIDEO_URL.includes('/embed/')) {
    return (
      <div className="welcome-video">
        <div className="video__embed">
          <iframe
            src={WELCOME_VIDEO_URL}
            title="A welcome from Cheryl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    )
  }
  return (
    <p className="welcome-video">
      <a className="btn" href={WELCOME_VIDEO_URL} target="_blank" rel="noreferrer">
        Watch a welcome from Cheryl
        <span className="sr"> (opens in a new tab)</span>
      </a>
    </p>
  )
}

// Gathering photos, added later by Cheryl/King. Renders nothing at all
// while GALLERY_PHOTOS is empty — no section, no placeholder, no stock.
function PhotoStrip() {
  if (GALLERY_PHOTOS.length === 0) return null
  return (
    <div className="wrap gallery" aria-label="Photos from a Saturday">
      {GALLERY_PHOTOS.map((photo) => (
        <figure className="gallery__photo" key={photo.src}>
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
      ))}
    </div>
  )
}

function TeachingCard({ teaching }: { teaching: Teaching }) {
  const [playing, setPlaying] = useState(false)
  const meta = [teaching.date || String(teaching.year), teaching.passage, teaching.duration]
    .filter(Boolean)
    .join(' · ')
  const watchUrl = `https://www.youtube.com/watch?v=${teaching.id}`
  return (
    <div className="video">
      {playing ? (
        <span className="video__embed">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${teaching.id}`}
            title={teaching.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </span>
      ) : (
        <button
          type="button"
          className="video__thumb"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${teaching.title}`}
        >
          <span className="video__frame">
            <img src={asset(teaching.src)} width={teaching.width} height={teaching.height} alt="" />
            <span className="video__play" aria-hidden="true" />
          </span>
        </button>
      )}
      <span className="video__title">{teaching.title}</span>
      <span className="video__date">{meta}</span>
      <a className="text-link video__watch" href={watchUrl} target="_blank" rel="noreferrer">
        Watch on YouTube
        <span className="sr"> (opens in a new tab)</span>
      </a>
    </div>
  )
}

function SaturdayCard() {
  const cancelled = isNextGatheringCancelled()
  return (
    <div className="saturday" role="group" aria-label="When we meet">
      <div className="saturday__head">
        <BranchMark />
        <p className="saturday__day">Every Saturday</p>
      </div>
      <p className="saturday__time">7–9 pm Mountain Time</p>
      <p className="saturday__next">This Saturday: {NEXT_GATHERING.date}</p>
      {NEXT_GATHERING.passage && (
        <p className="saturday__passage">This Saturday’s passage: {NEXT_GATHERING.passage}</p>
      )}
      {NEXT_GATHERING.note && <p className="saturday__note">{NEXT_GATHERING.note}</p>}
      {cancelled ? (
        <p className="saturday__cancelled" role="status">
          No gathering on {NEXT_GATHERING.date}.
        </p>
      ) : (
        <>
          <div className="saturday__cal">
            <button type="button" className="btn btn--cal" onClick={downloadIcs}>
              Add to calendar (.ics)
            </button>
            <a
              className="btn btn--cal btn--ghost"
              href={googleCalendarUrl()}
              target="_blank"
              rel="noreferrer"
            >
              Google Calendar
              <span className="sr"> (opens in a new tab)</span>
            </a>
          </div>
          <p className="saturday__cal-note">
            Apple / Outlook use the .ics file; Google Calendar opens in a new tab. One Saturday
            only, not a repeating event.
          </p>
        </>
      )}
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

function downloadIcs() {
  const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = icsFileName()
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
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
