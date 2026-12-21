import { useEffect, useState } from 'react'
import FlightField from './FlightField.jsx'
import LightCursor from './LightCursor.jsx'
import { useJourney } from './journey.js'
import { Icon } from './Icon.jsx'
import ParticleHeading from './ParticleHeading.jsx'
import Portrait from './Portrait.jsx'
import { About, Contact, Experience, Projects } from './Sections.jsx'
import { experience, profile, projects } from './content.js'
import { useReducedMotion, useTallViewport } from './motion.js'

const base = import.meta.env.BASE_URL
const chapters = {
  about: { nav: 'About', title: 'About me', file: 'AboutMe.html', action: 'Read more about me', Content: About },
  experience: { nav: 'Experience', title: 'Experience', file: 'Experience.html', action: 'View full experience', Content: Experience },
  projects: { nav: 'Projects', title: 'Projects', file: 'Projects.html', action: 'View all projects', Content: Projects },
}
const homeChapters = { ...chapters, contact: { nav: 'Contact', title: 'Contact' } }
const sceneIds = ['home', ...Object.keys(homeChapters)]
const featuredProjectIds = ['commerce', 'tennis', 'imessage']

function pageLink(id) {
  return base + chapters[id].file
}

function Header({ active, page }) {
  const onHome = page === 'home'
  return (
    <header className="site-header" data-active={active}>
      <a href={onHome ? '#home' : base} className="wordmark" aria-label="sanjayshankar.dev, home">sanjayshankar.dev</a>
      <nav aria-label="Main navigation">
        {Object.entries(homeChapters).map(([id, { nav }]) => (
          <a key={id} href={onHome ? '#' + id : id === 'contact' ? base + '#contact' : pageLink(id)} aria-current={active === id ? (onHome ? 'location' : 'page') : undefined}>{nav}</a>
        ))}
      </nav>
    </header>
  )
}

function SocialLinks() {
  return (
    <nav className="social-links" aria-label="Social links">
      <a href={profile.github}>GitHub <Icon name="arrow-up-right" /></a>
      <a href={profile.linkedin}>LinkedIn <Icon name="arrow-up-right" /></a>
    </nav>
  )
}

function Footer() {
  return (
    <footer className="site-footer frame">
      <span>© {new Date().getFullYear()} Sanjay Shankar</span>
      <a href="#top" className="back-top">Back to top <Icon name="arrow-up" /></a>
    </footer>
  )
}

const previews = {
  projects: (
    <ul className="scene-preview preview-list">
      {projects.filter(({ id }) => featuredProjectIds.includes(id)).map(({ id, title, summary }) => (
        <li key={id}>
          <a href={pageLink('projects') + '#' + id}>{title} <Icon name="arrow-up-right" /></a>
          <p>{summary}</p>
        </li>
      ))}
    </ul>
  ),
  experience: (
    <ul className="scene-preview preview-list">
      {experience.slice(0, 2).map(({ id, company, role, dates }) => (
        <li key={id}>
          <a href={pageLink('experience') + '#' + id}>{company} <Icon name="arrow-up-right" /></a>
          <p>{role}<span className="preview-date">{dates}</span></p>
        </li>
      ))}
    </ul>
  ),
}

function AboutPreview({ active }) {
  return (
    <div className="scene-preview preview-prose">
      <Portrait preview active={active} />
      <div>
        <p>I'm a recent graduate from Virginia Tech, where I majored in Computer Science and Economics.</p>
        <a className="scene-open" href={pageLink('about')}>{chapters.about.action} <Icon name="arrow-up-right" /></a>
      </div>
    </div>
  )
}

function HeroRoles({ ready }) {
  const [index, setIndex] = useState(0)
  const { roles } = profile

  return (
    <p className="hero-roles">
      <span className="sr-only">{roles.join(', ')}.</span>
      <span className="hero-role" data-ready={ready || undefined} aria-hidden="true" onAnimationIteration={() => setIndex((current) => (current + 1) % roles.length)}>
        {roles[index]}
      </span>
    </p>
  )
}

function Home({ active, rolesReady }) {
  return (
    <div className="journey">
      <section id="home" className="hero scene" aria-labelledby="page-title">
        <div className="scene-frame frame">
          <div className="intro scene-copy">
            <ParticleHeading as="h1" id="page-title">{profile.name}</ParticleHeading>
            <div className="scene-text">
              <HeroRoles ready={rolesReady} />
            </div>
          </div>
          <div className="hero-actions">
            <a href="#about" className="scroll-link"><Icon name="arrow-down" /> Explore the site</a>
          </div>
        </div>
      </section>
      {Object.entries(homeChapters).map(([id, { title, action }]) => (
        <section id={id} key={id} className={'chapter scene chapter-' + id} aria-labelledby={id + '-title'}>
          <div className="scene-frame frame">
            <div className="scene-copy">
              <ParticleHeading as="h2" id={id + '-title'}>{title}</ParticleHeading>
              <div className="scene-text">
                {id === 'contact' ? <Contact /> : id === 'about' ? <AboutPreview active={active === id} /> : previews[id]}
                {id !== 'about' && action && (
                  <div className="scene-links">
                    <a className="scene-open" href={pageLink(id)}>{action} <Icon name="arrow-up-right" /></a>
                    {id === 'projects' && (
                      <a className="scene-open" href={pageLink(id) + '#presentations'}>Presentations <Icon name="arrow-up-right" /></a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

function DetailPage({ page }) {
  const { title, Content } = chapters[page]
  return (
    <article className="detail-page">
      <div className="detail-hero frame" id={page}>
        <ParticleHeading as="h1" id="page-title">{title}</ParticleHeading>
        <a className="detail-back" href={base + '#' + page}><Icon name="arrow-up" /> Back to overview</a>
      </div>
      <Content />
    </article>
  )
}

const legacyAnchors = new Map([
  ['education-section', 'about-intro'],
  ['personal', 'about-intro'],
  ['skills-section', 'about-intro'],
  ['lockheed-camden', 'lockheed'],
  ['lockheed-manassas', 'lockheed'],
])

function followLegacyHash(page) {
  const url = new URL(window.location.href)
  const previousAnchor = url.hash.slice(1)
  const anchor = legacyAnchors.get(previousAnchor) ?? previousAnchor
  const movedPresentation = anchor === 'presentations' || anchor === 'presentations-heading'
  if (page === 'about' && movedPresentation) {
    window.location.replace(pageLink('projects') + url.hash)
    return true
  }
  const requested = url.searchParams.get('view')
  if (page === 'home' && requested === 'contact' && (!anchor || anchor === 'contact')) {
    url.searchParams.delete('view')
    url.hash = 'contact'
    window.location.replace(url)
    return true
  }
  const target = projects.some(({ id }) => id === anchor) ? 'projects'
    : movedPresentation ? 'projects'
    : experience.some(({ id }) => id === anchor) ? 'experience'
    : anchor === 'about-intro' ? 'about'
    : Object.hasOwn(chapters, requested) && (!anchor || anchor === requested) ? requested
    : null

  if (page !== 'home') {
    if (page === target && anchor !== previousAnchor) {
      url.hash = anchor
      history.replaceState(history.state, '', url)
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
    }
    return false
  }
  if (!target) return false
  const destination = new URL(pageLink(target), url)
  destination.search = url.search
  destination.searchParams.delete('view')
  destination.hash = anchor !== target ? anchor : ''
  window.location.replace(destination)
  return true
}

function useInitialPosition(page) {
  useEffect(() => {
    const redirect = () => followLegacyHash(page)
    if (redirect()) return
    window.addEventListener('hashchange', redirect)
    const frame = requestAnimationFrame(() => {
      const anchor = window.location.hash.slice(1)
      if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', redirect)
    }
  }, [page])
}

export default function App() {
  const requested = document.body.dataset.page
  const page = Object.hasOwn(chapters, requested) ? requested : 'home'
  const reduced = useReducedMotion()
  const tall = useTallViewport()
  const [fieldStatus, setFieldStatus] = useState('loading')
  const [openingComplete, setOpeningComplete] = useState(false)
  const loading = fieldStatus === 'loading' && !reduced
  const pinned = page === 'home' && tall && fieldStatus === 'ready' && !reduced
  const { active, state } = useJourney(page, pinned, sceneIds)
  useInitialPosition(page)

  return (
    <div className="site-shell" id="top" data-pinned={pinned || undefined} data-particles-loading={loading || undefined}>
      <FlightField reduced={reduced} journey={state} onStatus={setFieldStatus} onOpeningChange={setOpeningComplete} />
      <LightCursor enabled={!reduced} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header active={active} page={page} />
      <main id="main" tabIndex="-1">
        {page === 'home' ? <Home active={active} rolesReady={reduced || fieldStatus === 'fallback' || openingComplete} /> : <DetailPage page={page} />}
      </main>
      <Footer />
      <SocialLinks />
      {page === 'home' && <div className="journey-ruler" aria-hidden="true"><span /></div>}
    </div>
  )
}
