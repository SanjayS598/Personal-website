import { useEffect, useRef, useState } from 'react'
import { experience, presentations, profile, projectCategories, projects } from './content.js'
import { Icon } from './Icon.jsx'
import Portrait from './Portrait.jsx'

const base = import.meta.env.BASE_URL
const projectArtwork = {
  privacy: 'privacy.webp',
  lunar: 'lunar.webp',
  refueling: 'refueling.webp',
  'safe-routes': 'routes.webp',
  covid: 'covid.webp',
  credit: 'credit.webp',
  'optical-safety': 'optical-safety.webp',
}

function categoryKey(value) {
  return value.toLowerCase().replace(' & ', '-').replaceAll(' ', '-')
}

function currentProject() {
  const id = window.location.hash.slice(1)
  return projects.find((project) => project.id === id)
}

function categoryFromUrl() {
  const selected = new URLSearchParams(window.location.search).get('work')
  return projectCategories.find((label) => categoryKey(label) === selected) ?? projectCategories[0]
}

function categoryForProject(project) {
  const selected = categoryFromUrl()
  return project && selected !== project.category ? projectCategories[0] : selected
}

function ProjectDetails({ project }) {
  const image = projectArtwork[project.id]
  return (
    <>
      {image && (
        <figure className="project-figure">
          <img src={base + 'media/' + image} alt="" width="720" height="400" loading="lazy" />
          <figcaption>{project.title}</figcaption>
        </figure>
      )}
      <ul className="details-list">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
      <p className="stack">{project.stack.join(', ')}</p>
      {project.link && <a className="text-link" href={project.link.url}>{project.link.label} <Icon name="arrow-up-right" /></a>}
    </>
  )
}

export function Projects() {
  const [category, setCategory] = useState(() => categoryForProject(currentProject()))
  const [opened, setOpened] = useState(() => currentProject()?.id ?? '')
  const visible = category === projectCategories[0] ? projects : projects.filter((project) => project.category === category)

  useEffect(() => {
    function update() {
      const project = currentProject()
      setCategory(categoryForProject(project))
      setOpened(project?.id ?? '')
    }
    window.addEventListener('popstate', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])

  function filter(label) {
    if (label === category) return
    const url = new URL(window.location.href)
    if (label === projectCategories[0]) url.searchParams.delete('work')
    else url.searchParams.set('work', categoryKey(label))
    url.hash = 'project-index'
    window.history.pushState(null, '', url)
    setOpened('')
    setCategory(label)
  }

  function toggle(id) {
    const next = opened === id ? '' : id
    const url = new URL(window.location.href)
    url.hash = next || 'project-index'
    window.history.replaceState(null, '', url)
    setOpened(next)
  }

  return (
    <div className="chapter-content" id="project-index">
      <div className="project-toolbar">
        <div className="filters" role="group" aria-label="Filter projects">
          {projectCategories.map((label) => (
            <button key={label} type="button" aria-pressed={category === label} onClick={() => filter(label)}>{label}</button>
          ))}
        </div>
        <a className="text-link" href="#presentations">Presentations <Icon name="arrow-down" /></a>
      </div>
      <p className="sr-only" role="status">{visible.length} projects shown</p>
      <div className="project-list">
        {visible.map((project) => (
          <article id={project.id} className="project" key={project.id}>
            <h2>
              <button type="button" className="project-toggle" aria-expanded={opened === project.id} aria-controls={'details-' + project.id} onClick={() => toggle(project.id)}>
                <span>{project.title}</span>
                <span className="project-date" aria-hidden="true">{project.dates}</span>
                <span className="project-toggle-icon"><Icon name={opened === project.id ? 'minus' : 'plus'} /></span>
              </button>
            </h2>
            <p className="project-summary">{project.summary}</p>
            <div id={'details-' + project.id} className="project-details" hidden={opened !== project.id}>
              <p className="project-meta">{[project.category, project.dates, project.status].filter(Boolean).join(' / ')}</p>
              <ProjectDetails project={project} />
            </div>
          </article>
        ))}
      </div>
      <section id="presentations" className="about-group" aria-labelledby="presentations-heading">
        <h2 id="presentations-heading">Presentations</h2>
        <ul className="plain-list presentations">
          {presentations.map(({ event, year, title }) => <li key={title}><span>{year}</span><div><strong>{title}</strong><p>{event}</p></div></li>)}
        </ul>
      </section>
    </div>
  )
}

export function Experience() {
  return (
    <div className="chapter-content">
      <ol className="experience-list">
        {experience.map(({ id, company, role, dates, location, highlights }) => (
          <li id={id} key={id} className="experience-entry">
            <div className="experience-top">
              <div><h2>{company}</h2><p className="entry-role">{role}</p></div>
              <div className="entry-meta"><span>{dates}</span><span>{location}</span></div>
            </div>
            <ul className="details-list">{highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function About() {
  return (
    <div className="chapter-content about-content">
      <div id="about-intro" className="about-intro">
        <div className="bio">
          {profile.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p>Outside work, I play tennis, hike, and look for excuses to try something new.</p>
        </div>
        <Portrait />
      </div>
    </div>
  )
}

export function Contact() {
  const [copyStatus, setCopyStatus] = useState('')
  const [formStatus, setFormStatus] = useState('')
  const [sending, setSending] = useState(false)
  const submission = useRef(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('Email copied.')
    } catch {
      setCopyStatus('Select the email address and copy it directly.')
    }
  }

  async function sendMessage(event) {
    event.preventDefault()
    if (submission.current) return
    const form = event.currentTarget
    submission.current = true
    setSending(true)
    setFormStatus('Sending…')
    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Message delivery failed')
      form.reset()
      setFormStatus('Message sent. Thanks for getting in touch.')
    } catch {
      setFormStatus('The message could not be sent. Try again or email me directly.')
    } finally {
      submission.current = false
      setSending(false)
    }
  }

  return (
    <div className="contact-panel">
      <div className="contact-address">
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        <button type="button" className="quiet-button" onClick={copyEmail}><Icon name="copy" /> Copy email</button>
      </div>
      <p className="form-status" role="status">{copyStatus}</p>
      <form className="contact-form" aria-label="Contact form" action="https://formspree.io/f/xjkbypdj" method="post" onSubmit={sendMessage} onReset={() => setFormStatus('')}>
        <label>Name<input name="name" autoComplete="name" readOnly={sending} required maxLength="120" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} readOnly={sending} required maxLength="254" /></label>
        <label className="form-wide">Message<textarea name="message" rows="3" readOnly={sending} required maxLength="3000" /></label>
        <div className="form-actions form-wide">
          <button type="submit" className="send-button" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
          <button type="reset" className="quiet-button" disabled={sending}>Clear</button>
        </div>
        <p className="form-status form-wide" role="status">{formStatus}</p>
      </form>
    </div>
  )
}
