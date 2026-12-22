import { useLayoutEffect, useRef, useState } from 'react'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const snapThreshold = .38
const wheelIdle = 180

function smooth(start, end, value) {
  const t = clamp((value - start) / (end - start), 0, 1)
  return t * t * (3 - 2 * t)
}

function frameAt(distance) {
  const near = smooth(-.76, -.15, distance)
  const far = 1 - smooth(.16, .76, distance)
  return {
    form: near * far,
    strength: smooth(-.98, -.24, distance) * (1 - smooth(.48, .92, distance)),
    copy: smooth(-.46, -.07, distance) * (1 - smooth(.065, .43, distance)),
    defocus: smooth(.04, .46, Math.abs(distance)),
    depth: clamp(distance, -1, 1),
  }
}

function hasScrollContainer(target, delta) {
  for (let node = target; node instanceof HTMLElement && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight <= node.clientHeight + 1) continue
    const { overflowY } = getComputedStyle(node)
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue
    if (delta < 0 ? node.scrollTop > 0 : node.scrollTop < node.scrollHeight - node.clientHeight - 1) return true
  }
  return false
}

export function useJourney(page, pinned, sceneIds) {
  const [active, setActive] = useState(page)
  const state = useRef({ enabled: false, stages: {}, camera: 0 })
  const resumeAt = useRef(null)

  useLayoutEffect(() => {
    if (page !== 'home') return
    const scenes = sceneIds.map((id) => document.getElementById(id))
    const panels = scenes.map((scene) => scene.querySelector('.scene-frame'))
    const ruler = document.querySelector('.journey-ruler')
    const limit = sceneIds.length - 1

    function sceneIndex(hash = location.hash) {
      return sceneIds.indexOf(hash === '#top' ? 'home' : hash.slice(1))
    }

    if (!pinned) {
      const resumed = resumeAt.current
      resumeAt.current = null
      if (resumed !== null) {
        const scene = scenes[resumed]
        const field = document.activeElement
        if (scene.contains(field) && field.matches('input, textarea')) {
          field.scrollIntoView({ behavior: 'instant', block: 'center' })
        } else {
          scene.scrollIntoView({ behavior: 'instant' })
        }
      }

      let index = resumed ?? 0
      let moved = resumed !== null
      const update = () => {
        if (scenes[0].closest('[data-pinned]')) return
        const next = scenes.findIndex((scene, i) => i > 0 && scene.getBoundingClientRect().top > innerHeight * .41)
        index = next < 0 ? limit : Math.max(0, next - 1)
        setActive(sceneIds[index])
      }
      function onScroll() {
        if (scenes[0].closest('[data-pinned]')) return
        moved = true
        update()
      }

      const observer = window.ResizeObserver ? new ResizeObserver(update) : null
      scenes.forEach((scene) => observer?.observe(scene))
      window.addEventListener('scroll', onScroll, { passive: true })
      update()
      return () => {
        observer?.disconnect()
        window.removeEventListener('scroll', onScroll)
        if (moved) resumeAt.current = index
      }
    }

    const anchored = sceneIndex()
    let camera = resumeAt.current ?? Math.max(0, anchored)
    resumeAt.current = null
    let stop = camera
    let target = camera
    let frame = 0
    let previous = 0
    let focused = -1
    let gesture = null
    let wheelTimer = 0
    let touch = null
    window.scrollTo({ top: 0, behavior: 'instant' })

    function render() {
      const closest = clamp(Math.round(camera), 0, limit)
      if (focused !== closest) {
        focused = closest
        setActive(sceneIds[closest])
      }
      const stages = {}
      scenes.forEach((scene, index) => {
        const stage = frameAt(camera - index)
        stages[scene.id] = stage
        const panel = panels[index]
        const interactive = index === closest && stage.copy >= .45 && stage.defocus < .28
        panel.inert = !interactive
        panel.toggleAttribute('data-interactive', interactive)
        panel.style.setProperty('--scene-copy', stage.copy.toFixed(3))
        panel.style.setProperty('--scene-drift', (stage.depth * -20).toFixed(2) + 'px')
        panel.style.setProperty('--scene-scale', (1 + stage.depth * .12).toFixed(3))
        const blur = stage.defocus * 18
        panel.style.setProperty('--scene-filter', blur > .1 ? `blur(${blur.toFixed(2)}px)` : 'none')
      })
      ruler?.style.setProperty('--journey-progress', camera / limit)
      if (ruler) ruler.dataset.visible = 'true'
      state.current = { enabled: true, camera, stages }
    }

    function animateTravel(now) {
      frame = 0
      const elapsed = previous ? Math.min(.046, (now - previous) / 1000) : 1 / 60
      const speed = target === stop ? 9 : 12
      camera += (target - camera) * (1 - Math.exp(-elapsed * speed))
      if (Math.abs(target - camera) < .0015) camera = target
      render()
      previous = camera === target ? 0 : now
      if (camera !== target) frame = requestAnimationFrame(animateTravel)
    }

    function travel(position) {
      target = clamp(position, 0, limit)
      if (!frame && target !== camera) frame = requestAnimationFrame(animateTravel)
    }

    function snapTo(index) {
      stop = clamp(index, 0, limit)
      if (gesture) gesture.committed = true
      travel(stop)
    }

    function finishGesture(source) {
      if (gesture?.source !== source) return
      gesture = null
      travel(stop)
    }

    function drag(source, distance) {
      if (gesture?.source !== source) {
        // Let a committed frame come into view before another gesture can leave it.
        const stillArriving = target === stop && Math.abs(camera - stop) > .12
        gesture = { source, distance: 0, committed: stillArriving }
      }
      if (gesture.committed) return
      // The rest of this gesture, including trackpad momentum, belongs to the same stop.
      gesture.distance = clamp(gesture.distance + distance, -stop, limit - stop)
      if (Math.abs(gesture.distance) >= snapThreshold) snapTo(stop + Math.sign(gesture.distance))
      else travel(stop + gesture.distance)
    }

    function wheel(event) {
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1
      const { deltaX, deltaY } = event
      if (event.ctrlKey || event.shiftKey || !deltaY || Math.abs(deltaX) > Math.abs(deltaY) || hasScrollContainer(event.target, deltaY)) return
      drag('wheel', deltaY * scale / (innerHeight * .66))
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => finishGesture('wheel'), wheelIdle)
    }

    function onTouchStart(event) {
      finishTouch()
      if (event.touches.length === 1) {
        touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, dragging: false }
      }
    }

    function onTouchMove(event) {
      if (!touch) return
      if (event.touches.length !== 1) {
        finishTouch()
        return
      }
      const finger = event.touches[0]
      const dx = touch.x - finger.clientX
      const dy = touch.y - finger.clientY
      if (!touch.dragging) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return
        if (Math.abs(dx) >= Math.abs(dy) || hasScrollContainer(event.target, dy)) {
          finishTouch()
          return
        }
        touch.dragging = true
      }
      touch.y = finger.clientY
      if (event.cancelable) event.preventDefault()
      drag('touch', dy / (innerHeight * .55))
    }

    function finishTouch() {
      touch = null
      finishGesture('touch')
    }

    function key(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target?.closest?.('input, textarea, select, [contenteditable]')) return
      if (event.key === ' ' && event.target?.closest?.('button, a[href]')) return
      const steps = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, ' ': event.shiftKey ? -1 : 1 }
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        snapTo(event.key === 'Home' ? 0 : limit)
      } else if (Object.hasOwn(steps, event.key) && !hasScrollContainer(event.target, steps[event.key])) {
        event.preventDefault()
        if (!event.repeat) snapTo(stop + steps[event.key])
      }
    }

    function navigate(event) {
      const link = event.target?.closest?.('a[href^="#"]')
      const index = link ? sceneIndex(link.hash) : -1
      if (index < 0 || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      snapTo(index)
    }

    function followHistory() {
      const index = sceneIndex()
      if (index >= 0 || !location.hash) snapTo(Math.max(0, index))
    }

    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', finishTouch)
    window.addEventListener('touchcancel', finishTouch)
    window.addEventListener('keydown', key)
    window.addEventListener('popstate', followHistory)
    window.addEventListener('hashchange', followHistory)
    document.addEventListener('click', navigate)
    render()

    return () => {
      resumeAt.current = stop
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', finishTouch)
      window.removeEventListener('touchcancel', finishTouch)
      window.removeEventListener('keydown', key)
      window.removeEventListener('popstate', followHistory)
      window.removeEventListener('hashchange', followHistory)
      document.removeEventListener('click', navigate)
      window.clearTimeout(wheelTimer)
      cancelAnimationFrame(frame)
      panels.forEach((panel) => {
        panel.inert = false
        panel.removeAttribute('data-interactive')
        for (const property of ['--scene-copy', '--scene-drift', '--scene-scale', '--scene-filter']) panel.style.removeProperty(property)
      })
      state.current = { enabled: false, stages: {}, camera: 0 }
    }
  }, [page, pinned, sceneIds])

  return { active, state }
}
