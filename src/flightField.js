import { OrthographicCamera, Scene, Vector2, WebGLRenderer } from 'three'
import { createAmbientField } from './ambientField.js'
import { mountParticleType } from './particleType.js'

export function mountFlightField(host, { onReady, onOpeningComplete, journey }) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new OrthographicCamera()
  let frame = 0
  let lost = false
  let ready = false
  let openingReported = false
  let previous = 0
  let elapsed = 0
  let travel = 0

  function request() {
    if (!frame && !lost) frame = requestAnimationFrame(draw)
  }

  const typography = mountParticleType(scene, request, journey)
  if (!typography) {
    renderer.dispose()
    return null
  }
  const atmosphere = createAmbientField(scene)
  const pointer = new Vector2()

  function aim(event) {
    if (event.pointerType !== 'mouse') return
    pointer.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2)
  }

  function centerPointer() {
    pointer.set(0, 0)
  }

  function draw(time) {
    frame = 0
    if (lost) return
    if (previous) elapsed += Math.min((time - previous) / 1000, .05)
    previous = time
    if (journey.current.enabled) travel = journey.current.camera
    atmosphere.draw(elapsed, travel, pointer)
    const titleReady = typography.draw(elapsed)
    const openingComplete = typography.openingComplete
    renderer.render(scene, camera)
    if (!ready && titleReady) {
      ready = true
      typography.startOpening()
      onReady(true)
    }
    if (!openingReported && openingComplete) {
      openingReported = true
      onOpeningComplete()
    }
    request()
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.4 : 1.65)
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    typography.resize(width, height, ratio)
    atmosphere.resize(width, height, ratio)
    request()
  }

  function onLost(event) {
    event.preventDefault()
    lost = true
    ready = false
    previous = 0
    typography.pause(true)
    onReady(false)
  }

  function onRestored() {
    lost = false
    typography.pause(false)
    request()
  }

  host.append(canvas)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  window.addEventListener('pointermove', aim, { passive: true })
  window.addEventListener('blur', centerPointer)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      typography.dispose()
      atmosphere.dispose()
      window.removeEventListener('pointermove', aim)
      window.removeEventListener('blur', centerPointer)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      renderer.dispose()
      canvas.remove()
    },
  }
}
