import { useEffect, useRef } from 'react'

const targetSelector = 'a[href], button:not(:disabled), summary, [role="button"], label'
const nativeSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-native-cursor]'
const radius = 112
const TAU = Math.PI * 2

function glow(rgb) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 64
  const context = sprite.getContext('2d')
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(' + rgb + ',1)')
  gradient.addColorStop(.18, 'rgba(' + rgb + ',.86)')
  gradient.addColorStop(.43, 'rgba(' + rgb + ',.24)')
  gradient.addColorStop(.75, 'rgba(' + rgb + ',.04)')
  gradient.addColorStop(1, 'rgba(' + rgb + ',0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return sprite
}

export default function LightCursor({ enabled }) {
  const canvas = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const pointerSupport = window.matchMedia('(any-pointer: fine) and (any-hover: hover)')
    const body = document.body
    const light = canvas.current
    const context = light.getContext('2d')
    if (!context) return

    const frost = glow('184, 212, 255')
    const violet = glow('180, 144, 255')
    const white = glow('255, 255, 255')
    const motes = Array.from({ length: 16 }, (_, i) => ({
      x: 0, y: 0, delay: .023 + i * .006,
      phase: i * 2.39996, reach: 12 + (i * 11 % 19), size: 2.8 + (i * 7 % 11) * .39,
    }))
    let frame = 0
    let px = 0
    let py = 0
    let ratio = 1
    let last = 0
    let appeared = 0
    let shown = false
    let hovering = false
    let pressed = false
    let orbit = 0
    let compression = 0

    function resize() {
      ratio = Math.min(devicePixelRatio || 1, 2)
      light.width = light.height = radius * 2 * ratio
      request()
    }

    function dot(sprite, x, y, size, alpha) {
      if (alpha < .01) return
      context.globalAlpha = Math.min(alpha, 1)
      context.drawImage(sprite, x - size / 2, y - size / 2, size, size)
    }

    function paint(now) {
      frame = 0
      const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
      const time = now / 1000
      last = now
      if (!appeared) appeared = now
      const visibility = Math.min(1, (now - appeared) / 105)
      orbit += ((hovering ? 1 : 0) - orbit) * (1 - Math.exp(-dt * 7.8))
      compression += ((pressed ? 1 : 0) - compression) * (1 - Math.exp(-dt * 14))

      light.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)'
      context.setTransform(ratio, 0, 0, ratio, radius * ratio, radius * ratio)
      context.clearRect(-radius, -radius, radius * 2, radius * 2)
      context.globalCompositeOperation = 'lighter'
      let drifting = false

      for (const mote of motes) {
        const angle = mote.phase + time * (1.65 + (mote.reach % 7) * .12)
        const distance = mote.reach * (1 - .59 * compression)
        mote.x += (px + Math.cos(angle) * distance * orbit - mote.x) * (1 - Math.exp(-dt / mote.delay))
        mote.y += (py + Math.sin(angle) * distance * orbit - mote.y) * (1 - Math.exp(-dt / mote.delay))
        let dx = mote.x - px
        let dy = mote.y - py
        const length = Math.hypot(dx, dy)
        const reach = Math.min(1, (radius - 11) / Math.max(1, length))
        dx *= reach
        dy *= reach
        const twinkle = .72 + .28 * Math.sin(time * 5 + mote.phase)
        const wake = Math.min(1, Math.max(0, (length - 5) / 24)) * (1 - orbit)
        const spread = Math.min(7, length * .11)
        dot(frost, dx + Math.cos(mote.phase) * spread, dy + Math.sin(mote.phase) * spread, mote.size * 1.48, wake * twinkle * visibility * .74)
        dot(violet, dx, dy, mote.size * 1.7, orbit * twinkle * visibility * .84)
        drifting ||= length > .3
      }

      const core = (1 - .28 * compression) * (1 + orbit * .08)
      dot(frost, 0, 0, 23 * core, visibility * .48 * (1 - orbit))
      dot(violet, 0, 0, 24 * core, visibility * orbit * .63)
      dot(white, 0, 0, 12.3 * core, visibility)
      context.globalAlpha = visibility
      context.fillStyle = '#f9faff'
      context.beginPath()
      context.arc(0, 0, 2.12 * core, 0, TAU)
      context.fill()
      if (visibility < 1 || drifting || orbit > .01 || Math.abs(compression - Number(pressed)) > .01) request()
    }

    function request() {
      if (shown && !frame) frame = requestAnimationFrame(paint)
    }

    function hide() {
      shown = hovering = pressed = false
      light.removeAttribute('data-visible')
      light.removeAttribute('data-hover')
      body.classList.remove('has-light-cursor')
      cancelAnimationFrame(frame)
      frame = last = appeared = 0
      orbit = compression = 0
    }

    function follow(event) {
      const target = event.target
      if (!pointerSupport.matches || event.pointerType !== 'mouse' || target?.closest?.(nativeSelector)) {
        hide()
        return
      }
      px = event.clientX
      py = event.clientY
      hovering = Boolean(target?.closest?.(targetSelector))
      light.toggleAttribute('data-hover', hovering)
      if (!shown) {
        shown = true
        for (const mote of motes) {
          mote.x = px
          mote.y = py
        }
        light.setAttribute('data-visible', '')
        body.classList.add('has-light-cursor')
      }
      request()
    }

    function press(event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      pressed = event.type === 'pointerdown'
      request()
    }

    function leave(event) {
      if (!event.relatedTarget) hide()
    }

    function keyboard(event) {
      if (event.key === 'Tab') hide()
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', follow, { passive: true })
    window.addEventListener('pointerover', follow, { passive: true })
    window.addEventListener('pointerdown', press, { passive: true })
    window.addEventListener('pointerup', press, { passive: true })
    window.addEventListener('pointercancel', hide)
    document.addEventListener('pointerout', leave)
    window.addEventListener('blur', hide)
    document.addEventListener('keydown', keyboard)
    pointerSupport.addEventListener('change', hide)
    return () => {
      hide()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', follow)
      window.removeEventListener('pointerover', follow)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', press)
      window.removeEventListener('pointercancel', hide)
      document.removeEventListener('pointerout', leave)
      window.removeEventListener('blur', hide)
      document.removeEventListener('keydown', keyboard)
      pointerSupport.removeEventListener('change', hide)
    }
  }, [enabled])

  return <canvas className="light-cursor" ref={canvas} aria-hidden="true" />
}
