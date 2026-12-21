import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2 } from 'three'

const vertexShader = `
  attribute vec3 dust;
  uniform vec2 viewport, parallax;
  uniform float clock, travel, ratio;
  varying float brightness, softness, tint;

  void main() {
    float z = fract(position.z - travel * .19 - clock * .0024);
    float lens = 1. / (.77 + z * 1.25);
    vec2 nudge = vec2(
      sin(clock * .21 + dust.x * 6.28),
      cos(clock * .19 + dust.y * 6.28)
    );
    vec2 p = position.xy * lens + parallax * (.05 + .16 * (1. - z)) + nudge * .018;
    p.x *= mix(1.18, 1., smoothstep(1., 1.9, viewport.x / viewport.y));
    gl_Position = vec4(p.x, p.y, .9, 1.);
    softness = clamp(abs(z - .5) * 2.1, 0., 1.);
    gl_PointSize = ratio * lens * (1.3 + pow(dust.z, 3.) * (5.2 + softness * 8.7));
    float edge = 1. - .88 * smoothstep(.37, 1.18, length(p * vec2(.74, 1.)));
    float fade = smoothstep(0., .15, z) * (1. - smoothstep(.78, 1., z));
    brightness = edge * fade * (.11 + pow(dust.z, 1.8) * .28) * (.76 + .24 * sin(clock * .42 + dust.x * 6.28));
    tint = dust.y;
  }
`

const fragmentShader = `
  varying float brightness, softness, tint;
  void main() {
    float radius = length(gl_PointCoord - .5);
    float body = exp(-radius * radius * mix(31., 9., softness));
    float alpha = body * (1. - smoothstep(.30, .5, radius)) * brightness;
    vec3 shade = mix(vec3(.27, .34, .52), vec3(.54, .63, .78), tint);
    gl_FragColor = vec4(shade, alpha);
    #include <colorspace_fragment>
  }
`

export function createAmbientField(scene) {
  const count = innerWidth < 650 ? 640 : 1580
  let seed = 2156077
  function random() {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    return seed / 4294967296
  }
  const positions = new Float32Array(count * 3)
  const grains = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const index = i * 3
    const x = (random() - .5) * 3.9
    const cloud = (random() + random() - 1) * 2.1
    positions.set([x, cloud + x * .23, random()], index)
    grains.set([random(), random(), random()], index)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('dust', new BufferAttribute(grains, 3))
  const viewport = new Vector2(1, 1)
  const parallax = new Vector2()
  const uniforms = {
    viewport: { value: viewport },
    parallax: { value: parallax },
    clock: { value: 0 },
    travel: { value: 0 },
    ratio: { value: 1 },
  }
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, blending: AdditiveBlending,
    depthTest: false, depthWrite: false,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 1
  scene.add(points)

  return {
    draw(time, camera, pointer) {
      uniforms.clock.value = time
      uniforms.travel.value = camera
      parallax.lerp(pointer, .045)
    },
    resize(width, height, ratio) {
      viewport.set(width, height)
      uniforms.ratio.value = ratio
    },
    dispose() {
      scene.remove(points)
      geometry.dispose()
      material.dispose()
    },
  }
}
