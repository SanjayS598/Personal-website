import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2 } from 'three'
import { animate } from 'animejs'

const precision = 2
const TAU = Math.PI * 2

const vertexShader = `
  attribute vec4 grain;
  uniform vec2 origin, viewport, center;
  uniform float amount, audience, pixelRatio, seconds, depth, defocus;
  varying vec4 fleck;
  varying float clarity, shimmer, softness;

  void main() {
    float form = smoothstep(grain.x * .42, .48 + grain.x * .48, amount);
    float drift = 1. - form;
    vec2 letter = origin + position.xy;
    float lens = 1. / (1. - depth * .52);
    letter = center + (letter - center) * lens;
    vec2 sky = viewport * (vec2(grain.z, grain.w) * vec2(1.28, .98) - vec2(.14, -.01));
    float spread = mix(.55, 1., smoothstep(.60, .99, grain.x));
    sky.y = viewport.y * .44 + (sky.y - viewport.y * .5) * spread;
    sky.y += sin(grain.z * 7.2 + grain.x * 1.4) * viewport.y * .17;
    sky.y += clamp(letter.y - viewport.y * .5, -viewport.y * .8, viewport.y * .8) * .28;
    sky.y -= depth * viewport.y * (.04 + grain.x * .13);
    vec2 wind = vec2(sin(seconds * .43 + grain.y * 2.), cos(seconds * .39 + grain.x * 5.));
    vec2 arc = vec2(sin(grain.y), cos(grain.y)) * sin(form * 3.14159) * (14. + grain.x * 35.);
    vec2 pixel = mix(sky + wind * 13., letter + wind * .28, form) + arc;
    vec2 clip = pixel / viewport * 2. - 1.;
    gl_Position = vec4(clip.x, -clip.y, 0., 1.);
    float pointSize = (1.18 + grain.w * 1.26 + drift * .95) * mix(1., lens, form);
    float circle = pointSize + defocus * (3.8 + grain.w * 8.7);
    gl_PointSize = circle * pixelRatio;
    fleck = grain;
    vec2 margin = min(pixel / viewport, 1. - pixel / viewport);
    float falloff = smoothstep(-.05, .16, min(margin.x, margin.y));
    // Broad sprites overlap more inside letter strokes. Keep that overlap from washing out the type.
    float exposure = pow(pointSize / circle, mix(1.15, 1.85, form));
    clarity = mix(.28 * falloff, 1., form) * audience * exposure;
    shimmer = .80 + .20 * sin(seconds * (1. + grain.z) * 1.9 + grain.y * 3.8);
    softness = defocus * (.73 + grain.x * .27);
  }
`

const fragmentShader = `
  varying vec4 fleck;
  varying float clarity, shimmer, softness;

  void main() {
    vec2 uv = gl_PointCoord - .5;
    float distanceToCenter = length(uv);
    float pin = exp(-distanceToCenter * distanceToCenter * mix(15., 9., fleck.w));
    pin *= 1. - smoothstep(.35, .5, distanceToCenter);
    float halo = 1. - smoothstep(.09, .5, distanceToCenter);
    float disc = 1. - smoothstep(.32, .5, distanceToCenter);
    float kernel = mix(pin, mix(halo, disc, fleck.w), softness);
    vec3 steel = vec3(.42, .64, .91);
    vec3 paper = vec3(.85, .90, .99);
    vec3 warm = vec3(.97, .64, .37);
    vec3 ink = mix(steel, paper, smoothstep(.03, .75, fleck.z));
    ink = mix(ink, warm, smoothstep(.89, 1., fleck.x) * .80);
    gl_FragColor = vec4(ink, kernel * clarity * shimmer * (.57 + fleck.w * .43));
    #include <colorspace_fragment>
  }
`

function randomFor(id) {
  let seed = 71429 + id.length * 83721
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function sampleHeading(heading, raster, mask) {
  const box = heading.getBoundingClientRect()
  raster.width = Math.max(1, Math.ceil(box.width * precision))
  raster.height = Math.max(1, Math.ceil(box.height * precision))
  mask.scale(precision, precision)
  mask.fillStyle = '#fff'
  mask.textBaseline = 'alphabetic'

  for (const line of heading.querySelectorAll('.particle-word')) {
    const rect = line.getBoundingClientRect()
    const style = getComputedStyle(line)
    const size = parseFloat(style.fontSize)
    mask.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily
    if ('letterSpacing' in mask) mask.letterSpacing = style.letterSpacing
    const metrics = mask.measureText(line.textContent)
    const ascent = metrics.fontBoundingBoxAscent ?? size * .81
    const descent = metrics.fontBoundingBoxDescent ?? size * .21
    const baseline = rect.top - box.top + (rect.height - ascent - descent) / 2 + ascent
    const actualWidth = Math.max(metrics.width, 1)
    mask.save()
    mask.translate(rect.left - box.left, baseline)
    mask.scale(rect.width / actualWidth, 1)
    mask.fillText(line.textContent, 0, 0)
    mask.restore()
  }

  const { data } = mask.getImageData(0, 0, raster.width, raster.height)
  const positions = []
  const grains = []
  const random = randomFor(heading.id)
  const stride = parseFloat(getComputedStyle(heading).fontSize) < 68 ? 2 : 3
  for (let y = 1; y < raster.height - 1; y += stride) {
    for (let x = 1; x < raster.width - 1; x += stride) {
      const dx = Math.floor(random() * 3) - 1
      const dy = Math.floor(random() * 3) - 1
      const alpha = data[((y + dy) * raster.width + (x + dx)) * 4 + 3]
      if (alpha < 135 || random() < .08) continue
      positions.push((x + dx) / precision, (y + dy) / precision, 0)
      grains.push(random(), random() * TAU, random(), random())
    }
  }

  if (!positions.length) return null
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('grain', new BufferAttribute(new Float32Array(grains), 4))
  return geometry
}

function ease(start, end, value) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function mountParticleType(scene, invalidate, journey) {
  const raster = document.createElement('canvas')
  const mask = raster.getContext('2d', { willReadFrequently: true })
  if (!mask) return null

  const headings = [...document.querySelectorAll('[data-particle-heading]')]
  const shell = headings[0]?.closest('.site-shell')
  const viewport = new Vector2(window.innerWidth, window.innerHeight)
  const sequence = { ready: 0 }
  const titles = []
  let disposed = false
  let paused = false
  let needsLayout = true
  let pixelRatio = 1
  let wasPinned = false
  let previousTime = 0
  let openingStarted = false
  let intro

  function makeTitles() {
    if (disposed) return
    for (const title of titles) {
      title.points.visible = false
      scene.remove(title.points)
      title.points.geometry.dispose()
      title.points.material.dispose()
      title.heading.removeAttribute('data-particles')
    }
    titles.length = 0
    for (const heading of headings) {
      const geometry = sampleHeading(heading, raster, mask)
      if (!geometry) continue
      const uniforms = {
        origin: { value: new Vector2() },
        center: { value: new Vector2() },
        viewport: { value: viewport },
        amount: { value: 0 },
        audience: { value: 0 },
        pixelRatio: { value: pixelRatio },
        seconds: { value: 0 },
        depth: { value: 0 },
        defocus: { value: 1 },
      }
      const material = new ShaderMaterial({
        uniforms, vertexShader, fragmentShader,
        transparent: true, blending: AdditiveBlending, depthTest: false, depthWrite: false,
      })
      const points = new Points(geometry, material)
      points.frustumCulled = false
      points.renderOrder = 5
      points.visible = false
      scene.add(points)
      titles.push({ heading, points, uniforms, sceneId: heading.closest('.scene')?.id, isDetailPage: Boolean(heading.closest('.detail-hero')) })
      if (!paused) heading.setAttribute('data-particles', '')
    }
    needsLayout = true
    invalidate()
  }

  function markLayout() {
    needsLayout = true
    invalidate()
  }

  const observer = new ResizeObserver(makeTitles)
  document.fonts.ready.then(() => {
    if (disposed) return
    makeTitles()
    headings.forEach((heading) => observer.observe(heading))
  })
  window.addEventListener('scroll', markLayout, { passive: true })

  return {
    get openingComplete() {
      return openingStarted && sequence.ready >= 1
    },
    startOpening() {
      if (openingStarted) return
      openingStarted = true
      if (window.scrollY < 8) {
        intro = animate(sequence, { ready: [0, 1], duration: 2800, ease: 'inOut(2)' })
      } else {
        sequence.ready = 1
      }
    },
    resize(width, height, ratio) {
      viewport.set(width, height)
      pixelRatio = ratio
      titles.forEach(({ uniforms }) => { uniforms.pixelRatio.value = ratio })
      markLayout()
    },
    draw(seconds) {
      if (paused) return
      const current = journey.current
      // The pinned layout layers every heading in the same viewport. Only the camera can choose which layers to draw.
      if (shell?.hasAttribute('data-pinned') && !current.enabled) {
        for (const { points } of titles) points.visible = false
        return titles.some(({ heading }) => heading.id === 'page-title')
      }
      const damping = 1 - Math.exp(-15 * Math.max(0, seconds - previousTime))
      previousTime = seconds
      if (current.enabled !== wasPinned) {
        needsLayout = true
        wasPinned = current.enabled
      }
      for (const title of titles) {
        const { heading, points, uniforms } = title
        if (needsLayout) {
          const rect = heading.getBoundingClientRect()
          title.position = (rect.top + rect.height / 2) / viewport.y
          uniforms.origin.value.set(rect.left, rect.top)
          uniforms.center.value.set(rect.left + rect.width / 2, rect.top + rect.height / 2)
        }
        const initial = heading.id === 'page-title' ? sequence.ready : 1
        const openingBlur = 1 - ease(.22, .98, initial)
        const stage = current.enabled ? current.stages[title.sceneId] : null
        if (stage) {
          uniforms.amount.value += (Math.min(stage.form, initial) - uniforms.amount.value) * damping
          uniforms.audience.value = stage.strength > 0
            ? uniforms.audience.value + (stage.strength - uniforms.audience.value) * damping
            : 0
          uniforms.depth.value += (stage.depth - uniforms.depth.value) * damping
          uniforms.defocus.value += (Math.max(stage.defocus, openingBlur) - uniforms.defocus.value) * damping
          points.visible = uniforms.audience.value > .005
          uniforms.seconds.value = seconds
          continue
        }
        const position = title.position
        points.visible = position > -.16 && position < 1.17
        if (!points.visible) continue
        const entering = 1 - ease(.51, .82, position)
        const exiting = ease(.065, title.isDetailPage ? .205 : .29, position)
        const formed = Math.min(entering, exiting)
        uniforms.amount.value = Math.min(formed, initial)
        uniforms.audience.value = ease(-.14, .16, position) * (1 - ease(.83, 1.16, position))
        uniforms.depth.value = 0
        uniforms.defocus.value = Math.max(openingBlur, 1 - ease(.18, 1, formed))
        uniforms.seconds.value = seconds
      }
      needsLayout = false
      return titles.some(({ heading }) => heading.id === 'page-title')
    },
    pause(value) {
      paused = value
      if (value) intro?.complete()
      for (const { heading, points } of titles) {
        heading.toggleAttribute('data-particles', !value)
        if (value) points.visible = false
      }
      markLayout()
    },
    dispose() {
      disposed = true
      intro?.cancel()
      observer.disconnect()
      window.removeEventListener('scroll', markLayout)
      for (const { heading, points } of titles) {
        heading.removeAttribute('data-particles')
        scene.remove(points)
        points.geometry.dispose()
        points.material.dispose()
      }
    },
  }
}
