import { useEffect, useRef, useState } from 'react'
import { profile } from './content.js'
import { Icon } from './Icon.jsx'
import { useReducedMotion } from './motion.js'

const base = import.meta.env.BASE_URL
const photos = [
  { src: 'portrait.webp', alt: `${profile.name} in a suit outdoors`, position: '50% 44%' },
  { src: 'media/portraits/standing-at-the-overlook.webp', alt: `${profile.name} standing on a rocky overlook`, position: '50% 66%' },
  { src: 'media/portraits/resting-at-the-overlook.webp', alt: `${profile.name} sitting on a rock above the mountains`, position: '50% 74%' },
  { src: 'media/portraits/sunset-at-the-overlook.webp', alt: `${profile.name} silhouetted against a sunset at an overlook`, position: '70% 57%' },
]

export default function Portrait({ preview = false, active = true }) {
  const figure = useRef(null)
  const images = useRef([])
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(false)
  const [hasEntered, setHasEntered] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const visible = active && inView

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(figure.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (visible) setHasEntered(true)
  }, [visible])

  useEffect(() => {
    if (reduced || !visible || paused || hovered) return
    const next = (index + 1) % photos.length
    const timer = window.setInterval(() => {
      if (!document.hidden && images.current[next]?.naturalWidth) setIndex(next)
    }, 5200)
    return () => window.clearInterval(timer)
  }, [hovered, index, paused, reduced, visible])

  function tilt(event) {
    if (reduced || event.pointerType !== 'mouse') return
    const element = event.currentTarget
    const { left, top, width, height } = element.getBoundingClientRect()
    const x = (event.clientX - left) / width
    const y = (event.clientY - top) / height
    element.style.setProperty('--tilt-x', `${(0.5 - y) * 16}deg`)
    element.style.setProperty('--tilt-y', `${(x - 0.5) * 20}deg`)
    element.style.setProperty('--light-x', `${x * 100}%`)
    element.style.setProperty('--light-y', `${y * 100}%`)
  }

  function reset(event) {
    const element = event.currentTarget
    for (const name of ['--tilt-x', '--tilt-y', '--light-x', '--light-y']) element.style.removeProperty(name)
  }

  return (
    <figure
      className={preview ? 'portrait portrait-preview' : 'portrait'}
      ref={figure}
      data-in-view={hasEntered || undefined}
      aria-label="Photo gallery"
      onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && event.target.matches(':focus-visible')) setPaused(true)
      }}
    >
      <div className="portrait-reveal" onPointerMove={tilt} onPointerLeave={reset}>
        <div className="portrait-photo">
          {photos.map((photo, photoIndex) => (
            (photoIndex === 0 || hasEntered) && (
              <img
                key={photo.src}
                ref={(image) => { images.current[photoIndex] = image }}
                src={base + photo.src}
                alt={photo.alt}
                aria-hidden={photoIndex !== index}
                data-current={photoIndex === index || undefined}
                style={{ objectPosition: photo.position }}
                decoding="async"
              />
            )
          ))}
        </div>
      </div>
      <div className="portrait-controls" role="group" aria-label="Gallery controls">
        {!reduced && (
          <button className="portrait-play" type="button" aria-label={paused ? 'Resume photo rotation' : 'Pause photo rotation'} onClick={() => setPaused(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
        {photos.map((photo, photoIndex) => (
          <button
            key={photo.src}
            className="portrait-dot"
            type="button"
            aria-label={`Show photo ${photoIndex + 1} of ${photos.length}`}
            aria-pressed={photoIndex === index}
            onClick={() => {
              setIndex(photoIndex)
              setPaused(true)
            }}
          />
        ))}
      </div>
    </figure>
  )
}
