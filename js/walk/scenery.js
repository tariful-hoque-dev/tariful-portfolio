import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { gallery } from '../data/achievements.js'
import { races } from '../data/cocurricular.js'
import { BRIDGE, FALLS, JETTY_Y, boatPoints, fbm, groundAt, seeded, smooth, walkPoints, walkY } from './map.js'
import { bannerTexture, glowTexture, groundTextures } from './textures.js'

// Terrain, sky, water and everything built along the route.

const WARM = 0xffc47a

const skyShader = {
  uniforms: { uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uLow; varying vec3 vDir;
    void main(){ float h = smoothstep(-.02, .55, normalize(vDir).y); gl_FragColor = vec4(mix(uLow, uTop, h), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
}

const waterVertex = `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld;
  void main(){ vUv = textureMatrix * vec4(position, 1.); vWorld = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
const waterFragment = `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime; uniform float uReflect; uniform vec3 uFog; uniform float uFogD; uniform vec3 uSky;
  varying vec4 vUv; varying vec3 vWorld;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float field(vec2 p){float t=uTime;return noise(p*.5+vec2(t*.14,t*.2))*.5+noise(p*1.3-vec2(t*.2,-t*.16))*.32+noise(p*3.4+vec2(-t*.3,t*.34))*.18;}
  void main(){
    vec3 V = cameraPosition - vWorld; float dist = length(V); V /= dist;
    float e=.1, h=field(vWorld.xz);
    vec3 N = normalize(vec3((h-field(vWorld.xz+vec2(e,0.)))/e*.34, 1., (h-field(vWorld.xz+vec2(0.,e)))/e*.34));
    N = normalize(mix(N, vec3(0.,1.,0.), smoothstep(30., 200., dist)*.8));
    float fres = .06 + .94*pow(1.-max(dot(N,V),0.), 4.);
    vec3 mirror = uSky;
    if (uReflect > .5) { vec4 uv = vUv; uv.xy += N.xz * 2.2 * clamp(uv.w*.03,.15,1.); mirror = texture2DProj(tDiffuse, uv).rgb; }
    vec3 col = mix(vec3(.006,.018,.024), mirror, clamp(fres + .42, 0., 1.));
    vec3 L = normalize(vec3(-.2,.5,-.8)); vec3 H = normalize(L+V);
    col += vec3(.75,.85,.95) * pow(max(dot(N,H),0.), 280.) * .9;
    col = mix(col, uFog, 1.-exp(-uFogD*uFogD*dist*dist));
    gl_FragColor = vec4(col, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

const fallsFragment = `uniform float uTime; varying vec2 vUv;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){
    float cx = abs(vUv.x-.5)*2.;
    float edge = smoothstep(1., .55, cx + (noise(vec2(vUv.y*5., uTime*.2))-.5)*.3);
    float streak = noise(vec2(vUv.x*42., vUv.y*3. + uTime*2.4))*.65 + noise(vec2(vUv.x*96., vUv.y*7. + uTime*3.6))*.45;
    float a = edge * smoothstep(.22,.85,streak) * .92 + edge*.16;
    gl_FragColor = vec4(vec3(.82,.9,.94)*(.72+streak*.5), clamp(a,0.,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export function createScenery(scene, { tier, loadTexture }) {
  const shadows = tier === 'high'
  const glow = glowTexture()
  const lam = (hex) => new THREE.MeshLambertMaterial({ color: hex })
  const timber = lam(0x4d3626)
  const plankA = lam(0x6e5038)
  const plankB = lam(0x5c422e)
  const iron = lam(0x17181a)
  const flames = []
  const lamps = []
  const animated = []

  const put = (geo, mat, x, y, z, parent = scene) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadows
    parent.add(mesh)
    return mesh
  }
  const box = (w, h, d, mat, x, y, z, parent) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent)
  const pole = (r, h, mat, x, y, z, parent) => put(new THREE.CylinderGeometry(r * 0.85, r, h, 7), mat, x, y + h / 2, z, parent)

  function halo(x, y, z, size, opacity = 0.75, hex = WARM) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: hex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
    sprite.position.set(x, y, z)
    sprite.scale.setScalar(size)
    sprite.layers.enable(1)
    scene.add(sprite)
    flames.push({ sprite, size, opacity, seed: x * 3.1 + z })
    return sprite
  }

  /** A warm pool of light on the ground beneath a lantern. */
  function pool(x, z, radius) {
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: glow, color: 0xffa95c, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    mesh.position.set(x, walkY(x, z) + 0.07, z)
    mesh.layers.set(1)
    scene.add(mesh)
  }

  function lanternHead(x, y, z, parent) {
    box(0.3, 0.04, 0.3, iron, x, y + 0.27, z, parent)
    put(new THREE.ConeGeometry(0.22, 0.14, 4).rotateY(Math.PI / 4), iron, x, y + 0.35, z, parent)
    box(0.26, 0.04, 0.26, iron, x, y - 0.25, z, parent)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.025, 0.5, 0.025, iron, x + a * 0.12, y, z + b * 0.12, parent)
    const core = put(new THREE.BoxGeometry(0.2, 0.44, 0.2), new THREE.MeshBasicMaterial({ color: 0xffd99a }), x, y, z, parent)
    core.castShadow = false
  }

  function lampPost(x, z, height = 3.1, arm = 0.7) {
    const y = walkY(x, z)
    pole(0.07, height, iron, x, y, z)
    box(arm + 0.1, 0.06, 0.06, iron, x + arm / 2, y + height, z)
    const hx = x + arm
    const hy = y + height - 0.42
    lanternHead(hx, hy, z)
    halo(hx, hy, z, 4.4)
    pool(hx, z, 6.5)
    lamps.push(new THREE.Vector3(hx, hy, z))
  }

  /** A lantern floating free among the trees, like the ones lighting the path. */
  function wisp(x, y, z, size = 3.2) {
    const core = put(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), x, y, z)
    core.castShadow = false
    const sprite = halo(x, y, z, size, 0.85)
    animated.push((t) => {
      const lift = Math.sin(t * 0.8 + x) * 0.22
      core.position.y = y + lift
      sprite.position.y = y + lift
    })
    lamps.push(new THREE.Vector3(x, y, z))
  }

  // ------------------------------------------------------------------ terrain
  const grid = scene.userData.grid
  const geo = new THREE.BufferGeometry()
  const n = grid.nx * grid.nz
  const pos = new Float32Array(n * 3)
  const uv = new Float32Array(n * 2)
  const col = new Float32Array(n * 3)
  const litter = new THREE.Color(0x6f6146)
  const moss = new THREE.Color(0x56703f)
  const dirt = new THREE.Color(0x8f725a)
  const mud = new THREE.Color(0x2f2a22)
  const rock = new THREE.Color(0x3a3d3c)
  const c = new THREE.Color()
  const path = walkPoints().filter((_, i) => i % 3 === 0)
  for (let j = 0; j < grid.nz; j++) {
    for (let i = 0; i < grid.nx; i++) {
      const k = j * grid.nx + i
      const x = grid.x0 + i * grid.step
      const z = grid.z0 - j * grid.step
      const y = grid.data[k]
      pos.set([x, y, z], k * 3)
      uv.set([x / 7, z / 7], k * 2)
      let near = 1e9
      if (Math.abs(x) < 150) for (const p of path) near = Math.min(near, (p.x - x) ** 2 + (p.z - z) ** 2)
      near = Math.sqrt(near)
      c.copy(litter).lerp(moss, smooth(0.35, 0.7, fbm(x * 0.06, z * 0.06)))
      c.lerp(dirt, 1 - smooth(1.5 + fbm(x * 0.3, z * 0.3) * 1.5, 4.2, near))
      c.lerp(mud, smooth(0.5, -0.4, y))
      c.lerp(rock, smooth(9, 18, y))
      col.set([c.r, c.g, c.b], k * 3)
    }
  }
  const index = []
  for (let j = 0; j < grid.nz - 1; j++) {
    for (let i = 0; i < grid.nx - 1; i++) {
      const a = j * grid.nx + i
      const b = a + grid.nx
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ ...groundTextures(), vertexColors: true, roughness: 0.95, metalness: 0 }))
  ground.receiveShadow = shadows
  ground.frustumCulled = false
  scene.add(ground)

  // ---------------------------------------------------------------------- sky
  const skyMat = new THREE.ShaderMaterial({ ...skyShader, uniforms: THREE.UniformsUtils.clone(skyShader.uniforms), side: THREE.BackSide, depthWrite: false, fog: false })
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 14), skyMat)
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)

  // -------------------------------------------------------------------- water
  const waterUniforms = {
    color: { value: new THREE.Color(0xffffff) },
    tDiffuse: { value: null },
    textureMatrix: { value: new THREE.Matrix4() },
    uTime: { value: 0 },
    uReflect: { value: 0 },
    uFog: { value: new THREE.Color() },
    uFogD: { value: scene.fog.density },
    uSky: { value: new THREE.Color(0x2a3a44) },
  }
  const waterGeo = new THREE.PlaneGeometry(540, 780)
  const plain = new THREE.Mesh(waterGeo, new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(waterUniforms), vertexShader: waterVertex, fragmentShader: waterFragment }))
  plain.rotation.x = -Math.PI / 2
  plain.position.set(45, 0, -300)
  scene.add(plain)
  let mirror = null
  if (tier === 'high') {
    mirror = new Reflector(waterGeo, { textureWidth: 768, textureHeight: 432, clipBias: 0.01, multisample: 0, shader: { name: 'WalkWater', uniforms: waterUniforms, vertexShader: waterVertex, fragmentShader: waterFragment } })
    mirror.material.uniforms.uReflect.value = 1
    mirror.rotation.x = -Math.PI / 2
    mirror.position.copy(plain.position)
    scene.add(mirror)
    plain.visible = false
  }
  const waters = mirror ? [mirror, plain] : [plain]

  // ------------------------------------------------------------------- bridge
  const steps = 30
  for (let i = 0; i < steps; i++) {
    const z = BRIDGE.z0 + ((BRIDGE.z1 - BRIDGE.z0) * (i + 0.5)) / steps
    const y = walkY(BRIDGE.x, z)
    const plank = box(3.5 + (i % 3) * 0.1, 0.09, (BRIDGE.z0 - BRIDGE.z1) / steps - 0.05, i % 2 ? plankA : plankB, BRIDGE.x, y - 0.05, z)
    plank.rotation.x = Math.cos((Math.PI * (i + 0.5)) / steps) * 0.26
  }
  for (const side of [-1, 1]) {
    const x = BRIDGE.x + side * 1.75
    for (let i = 0; i <= 6; i++) {
      const z = BRIDGE.z0 + ((BRIDGE.z1 - BRIDGE.z0) * i) / 6
      const y = walkY(BRIDGE.x, z)
      box(0.17, 1.3, 0.17, timber, x, y + 0.5, z)
      box(0.2, 3, 0.2, timber, x, y - 1.6, z)
      if (i < 6) {
        const z2 = BRIDGE.z0 + ((BRIDGE.z1 - BRIDGE.z0) * (i + 1)) / 6
        const y2 = walkY(BRIDGE.x, z2)
        const rail = box(0.1, 0.1, Math.hypot(z2 - z, y2 - y) + 0.1, plankA, x, (y + y2) / 2 + 1.1, (z + z2) / 2)
        rail.rotation.x = Math.atan2(y2 - y, z - z2)
        const mid = box(0.06, 0.07, Math.hypot(z2 - z, y2 - y), plankB, x, (y + y2) / 2 + 0.62, (z + z2) / 2)
        mid.rotation.x = rail.rotation.x
      }
    }
  }
  lampPost(BRIDGE.x + 2.6, BRIDGE.z0 + 2.5, 3)
  lampPost(BRIDGE.x - 3.4, BRIDGE.z1 - 2.5, 3)

  // ------------------------------------------------------------------ jetties
  const jetty = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0)
    const yaw = Math.atan2(x1 - x0, z1 - z0)
    const holder = new THREE.Group()
    holder.position.set(x0, JETTY_Y, z0)
    holder.rotation.y = yaw
    scene.add(holder)
    for (let i = 0; i < len / 0.5; i++) box(2.6, 0.08, 0.44, i % 2 ? plankA : plankB, 0, -0.04, i * 0.5 + 0.25, holder)
    for (let i = 0; i <= len; i += 3) for (const s of [-1.25, 1.25]) box(0.16, 3, 0.16, timber, s, -1.2, i, holder)
  }
  jetty(26, -207, 26, -222)
  jetty(87, -446, 71, -447)
  lampPost(23.4, -210, 3)
  lampPost(84, -443.6, 3)

  // ------------------------------------------------------- lights on the path
  const route = walkPoints()
  for (let i = 22; i < route.length - 12; i += 74) {
    const p = route[i]
    if (Math.abs(p.z + 139) < 22 || (p.z < -205 && p.z > -450)) continue
    const side = i % 2 ? 1 : -1
    lampPost(p.x + side * 3.4, p.z, 2.9, side * -0.6)
  }
  const rand = seeded(9)
  for (let i = 10; i < route.length; i += 46) {
    const p = route[i]
    if (Math.abs(p.z + 139) < 14) continue
    const side = rand() < 0.5 ? -1 : 1
    wisp(p.x + side * (5 + rand() * 6), groundAt(p.x, p.z) + 2.6 + rand() * 2, p.z + (rand() - 0.5) * 6)
  }

  // -------------------------------------------------- lanterns on the river
  const paper = new THREE.CylinderGeometry(0.2, 0.27, 0.42, 10)
  const paperMat = new THREE.MeshBasicMaterial({ color: 0xffdca6 })
  const waterRoute = boatPoints()
  const drifters = []
  for (let i = 8; i < waterRoute.length - 24; i += 13) {
    const p = waterRoute[i]
    const side = rand() < 0.5 ? -1 : 1
    const x = p.x + side * (2.8 + rand() * 8)
    const z = p.z + (rand() - 0.5) * 5
    const lantern = new THREE.Group()
    lantern.position.set(x, 0.14, z)
    const shade = new THREE.Mesh(paper, paperMat)
    shade.position.y = 0.2
    lantern.add(shade)
    lantern.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 10), timber))
    scene.add(lantern)
    const sprite = halo(x, 0.5, z, 1.7, 0.7)
    // the long shimmer of its light on the dark water
    const streak = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 5).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: glow, color: 0xffb066, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    streak.position.set(x, 0.03, z + 2)
    streak.layers.set(1)
    scene.add(streak)
    drifters.push({ lantern, sprite, streak, x, z, seed: rand() * 9 })
  }

  // ----------------------------------------------------------------- waterfall
  const fallsMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: fallsFragment,
  })
  // curved outward, so the falls still read clearly from the far shore
  const falls = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 46, 20, 1, true, -Math.PI / 2, Math.PI), fallsMat)
  falls.position.set(FALLS.x, 22.5, FALLS.z + 1)
  scene.add(falls)
  const sprayCount = tier === 'low' ? 60 : 180
  const sprayPos = new Float32Array(sprayCount * 3)
  for (let i = 0; i < sprayCount; i++) sprayPos.set([FALLS.x + (rand() - 0.5) * 18, rand() * 9, FALLS.z + 5 + rand() * 9], i * 3)
  const sprayGeo = new THREE.BufferGeometry()
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3))
  const spray = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ map: glow, color: 0xdbe9f0, size: 1.5, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }))
  spray.layers.set(1)
  scene.add(spray)
  animated.push(() => {
    const a = sprayGeo.attributes.position
    for (let i = 0; i < sprayCount; i++) {
      let y = a.getY(i) + 0.05 + Math.sin(i) * 0.02
      if (y > 10) y = 0
      a.setY(i, y)
    }
    a.needsUpdate = true
  })

  // --------------------------------------------------------- skills: campfire
  const fireX = -19
  const fireZ = -80
  const fireY = groundAt(fireX, fireZ)
  for (let i = 0; i < 5; i++) {
    const log = put(new THREE.CylinderGeometry(0.1, 0.12, 1.3, 6), timber, fireX, fireY + 0.14, fireZ)
    log.rotation.set(Math.PI / 2 - 0.3, (i / 5) * Math.PI * 2, 0)
  }
  halo(fireX, fireY + 0.75, fireZ, 6, 0.95, 0xff9a4a)
  pool(fireX, fireZ, 9)
  lamps.push(new THREE.Vector3(fireX, fireY + 1, fireZ))
  const tent = new THREE.ConeGeometry(2.3, 2.4, 4).rotateY(Math.PI / 4)
  put(tent, lam(0x8d7a55), fireX - 5, groundAt(fireX - 5, fireZ - 3) + 1.15, fireZ - 3)

  // ------------------------------------------------------- running: finish line
  const finishX = 106
  const finishZ = -408
  const finishY = groundAt(finishX, finishZ)
  for (const s of [-4.4, 4.4]) pole(0.13, 4.8, timber, finishX + s, finishY, finishZ - 6)
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.25), new THREE.MeshLambertMaterial({ map: bannerTexture('Finish'), side: THREE.DoubleSide }))
  banner.position.set(finishX, finishY + 4.3, finishZ - 6)
  banner.rotation.y = Math.PI
  scene.add(banner)
  races.forEach((race, i) => {
    const a = (i - 2) * 0.5
    const x = finishX + Math.sin(a) * 11
    const z = finishZ - 9 - (1 - Math.cos(a)) * 5
    const y = groundAt(x, z)
    const w = 2
    const h = (w * race.h) / race.w
    const stand = new THREE.Group()
    stand.position.set(x, y, z)
    stand.rotation.y = Math.atan2(finishX - x, finishZ - 30 - z)
    scene.add(stand)
    for (const s of [-0.9, 0.9]) pole(0.04, h + 0.95, timber, s, 0, -0.05, stand)
    box(w + 0.14, h + 0.14, 0.05, lam(0xe8e0cd), 0, h / 2 + 0.85, -0.03, stand)
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: loadTexture(`assets/img/certificates/${race.id}-thumb.webp`), color: 0x8f8f8f }))
    pic.position.set(0, h / 2 + 0.85, 0)
    stand.add(pic)
  })
  lampPost(finishX - 12, finishZ - 13, 3)
  lampPost(finishX + 12.5, finishZ - 13, 3, -0.7)

  // ------------------------------------------------------ gallery: memory line
  const lineX = 128
  const lineZ = -452
  const photos = gallery.slice(0, 8)
  const posts = [[lineX - 2, lineZ + 13], [lineX + 3.5, lineZ + 4.5], [lineX + 3.5, lineZ - 4.5], [lineX - 2, lineZ - 13]]
  posts.forEach(([x, z]) => pole(0.09, 4.3, timber, x, groundAt(x, z), z))
  const hung = []
  photos.forEach((photo, i) => {
    const t = (i + 0.5) / photos.length
    const seg = t * 3
    const k = Math.min(2, Math.floor(seg))
    const f = seg - k
    const x = posts[k][0] + (posts[k + 1][0] - posts[k][0]) * f
    const z = posts[k][1] + (posts[k + 1][1] - posts[k][1]) * f
    const y = groundAt(posts[k][0], posts[k][1]) + 4 - Math.sin(Math.PI * f) * 0.4
    const holder = new THREE.Group()
    holder.position.set(x, y, z)
    holder.rotation.y = -Math.PI / 2
    scene.add(holder)
    const h = 1.5
    const w = Math.min(1.5, (h * photo.w) / photo.h)
    box(w + 0.16, h + 0.42, 0.03, lam(0xf1ebdb), 0, -(h + 0.42) / 2, -0.02, holder)
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: loadTexture(`assets/img/gallery/${photo.id}-thumb.webp`), color: 0xa6a6a6 }))
    pic.position.set(0, -h / 2 - 0.09, 0.005)
    holder.add(pic)
    hung.push({ holder, seed: i * 1.7 })
  })
  for (let k = 0; k < 3; k++) {
    const [ax, az] = posts[k]
    const [bx, bz] = posts[k + 1]
    const len = Math.hypot(bx - ax, bz - az)
    const rope = box(0.03, 0.03, len, lam(0x8a7350), (ax + bx) / 2, groundAt(ax, az) + 3.96, (az + bz) / 2)
    rope.rotation.y = Math.atan2(bx - ax, bz - az)
    for (let b = 1; b < 5; b++) {
      const f = b / 5
      halo(ax + (bx - ax) * f, groundAt(ax, az) + 3.8, az + (bz - az) * f, 1.4, 0.75)
    }
  }
  animated.push((t) => hung.forEach(({ holder, seed }) => (holder.rotation.z = Math.sin(t * 1.1 + seed) * 0.03)))
  lamps.push(new THREE.Vector3(lineX + 1, groundAt(lineX, lineZ) + 3.4, lineZ))

  // --------------------------------------------------------- contact: clearing
  lampPost(92, -468, 3.8, -0.8)
  lampPost(79, -476, 3.8, 0.8)
  lampPost(98, -476, 3.2, -0.7)

  // ------------------------------------------------------------- nearest lights
  const lights = Array.from({ length: tier === 'low' ? 2 : 4 }, () => {
    const light = new THREE.PointLight(0xffb36b, 26, 20, 1.9)
    scene.add(light)
    return light
  })

  const fogA = new THREE.Color(0x8c9e98)
  const fogB = new THREE.Color(0x2c3f49)
  const topA = new THREE.Color(0x31434a)
  const topB = new THREE.Color(0x0c141b)
  const tmp = new THREE.Vector3()
  let time = 0
  let frame = 0

  return {
    lamps,
    /** Moves the evening on: 0 is late dusk, 1 is lantern-lit night. */
    setDusk(k) {
      scene.fog.color.copy(fogA).lerp(fogB, k)
      scene.background.copy(scene.fog.color)
      skyMat.uniforms.uTop.value.copy(topA).lerp(topB, k)
      skyMat.uniforms.uLow.value.copy(scene.fog.color)
      for (const w of waters) {
        w.material.uniforms.uFog.value.copy(scene.fog.color)
        w.material.uniforms.uSky.value.copy(skyMat.uniforms.uTop.value).lerp(scene.fog.color, 0.4)
      }
    },
    update(dt, camera) {
      time += dt
      sky.position.copy(camera.position)
      for (const w of waters) w.material.uniforms.uTime.value = time
      fallsMat.uniforms.uTime.value = time
      for (const f of flames) {
        const flicker = 0.88 + Math.sin(time * 9 + f.seed) * 0.05 + Math.sin(time * 17 + f.seed * 2) * 0.05
        f.sprite.material.opacity = f.opacity * flicker
        f.sprite.scale.setScalar(f.size * (0.96 + flicker * 0.05))
      }
      for (const d of drifters) {
        const bob = Math.sin(time * 1.1 + d.seed) * 0.05
        const dx = Math.sin(time * 0.17 + d.seed) * 1.1
        d.lantern.position.set(d.x + dx, 0.14 + bob, d.z)
        d.sprite.position.set(d.x + dx, 0.5 + bob, d.z)
        tmp.set(camera.position.x - d.x - dx, 0, camera.position.z - d.z).normalize()
        d.streak.position.set(d.x + dx + tmp.x * 2.6, 0.03, d.z + tmp.z * 2.6)
        d.streak.rotation.y = Math.atan2(tmp.x, tmp.z)
      }
      animated.forEach((fn) => fn(time))
      if (frame++ % 12 === 0) {
        const near = [...lamps].sort((a, b) => a.distanceToSquared(camera.position) - b.distanceToSquared(camera.position))
        lights.forEach((light, i) => light.position.copy(near[i] || lamps[0]))
      }
    },
    setQuality(level) {
      if (mirror && level !== 'high') {
        mirror.visible = false
        plain.visible = true
      }
    },
  }
}
