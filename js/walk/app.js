import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { recordVisit } from '../lib/visits.js'
import { createAudio } from './audio.js'
import { createAvatar } from './avatar.js'
import { createBoat } from './boat.js'
import { createForest } from './forest.js'
import { FALLS, boatEnd, boatStart, buildGrid, clamp, groundAt, hopEnds, lerp, markOf, onBridge, onJetty, routeAt, routeLength, smooth, walkY, waterDistance } from './map.js'
import { createScenery } from './scenery.js'
import { beats, chapters } from './script.js'
import { glowTexture } from './textures.js'
import { createVoice } from './voice.js'

// Scrolling walks Tarif along the route. Each beat is a place where he stops
// and says something; the camera eases between a framing for every beat.

const SHOTS = {
  front: { o: [1, 1.2, 3.8], l: [0, 1, 0] },
  three: { o: [2.5, 1.25, 2.8], l: [0, 1, 0] },
  back: { o: [0.9, 1.5, -4.6], l: [0, 1, 6] },
  side: { o: [3.9, 1.2, 0.5], l: [0, 1, 0.5] },
  deck: { o: [0.5, 1.25, 4.2], l: [0, 1, 0] },
  photos: { o: [-3.8, 1.45, -1.2], l: [1, 1.15, 0] },
  boatBack: { o: [1, 2.1, -5.4], l: [0, 0.9, 8] },
  boatFront: { o: [3.6, 1.6, 3.1], l: [0, 0.8, 0.4] },
  falls: { o: [-3.4, 2, -8.5], l: [0, 2, 8], at: new THREE.Vector3(FALLS.x, 13, FALLS.z) },
  end: { o: [1.5, 1.4, -5], l: [0, 1.25, 3] },
}

// Tarif always moves at a person's pace, however fast the page is scrolled.
// Long stretches pass behind a short fade, so nobody waits through empty walking.
const PACE = { walk: 1.2, in: 2.4, out: 2.4, boat: 2.6 }
const FADE_OVER = { walk: 16, boat: 34 }
const WALK_IN = { walk: 9, boat: 18 }

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function chooseTier() {
  const asked = new URLSearchParams(location.search).get('tier')
  if (['high', 'mid', 'low'].includes(asked)) return asked
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 820
  const weak = (navigator.deviceMemory || 8) < 4 || (navigator.hardwareConcurrency || 8) < 4
  return phone || weak ? 'low' : 'high'
}

function fireflies(scene, count) {
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count * 3; i++) pos[i] = Math.random() * 44
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uPx: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: `uniform float uTime; uniform vec3 uCam; uniform float uPx; varying float vA;
      void main(){ vec3 p = position + vec3(sin(uTime*.4+position.y)*2., sin(uTime*.6+position.x)*1., cos(uTime*.35+position.z)*2.);
      p = mod(p - uCam + 22., 44.) - 22. + uCam; p.y = uCam.y - 2. + mod(position.y + sin(uTime*.5+position.x), 7.);
      vec4 mv = modelViewMatrix * vec4(p, 1.); vA = smoothstep(24., 5., -mv.z) * pow(.5+.5*sin(uTime*2.+position.x*5.), 3.);
      gl_PointSize = uPx * 42. / max(1., -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(1., .86, .46, smoothstep(.5,.0,d)*vA); }',
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.layers.set(1)
  scene.add(points)
  return (time, camera) => {
    mat.uniforms.uTime.value = time
    mat.uniforms.uCam.value.copy(camera.position)
  }
}

export async function launch(ui) {
  recordVisit().catch(() => {}) // the walk counts as a portfolio visit too

  const params = new URLSearchParams(location.search)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
  const speed = isLocal ? Number(params.get('speed')) || 1 : 1
  let tier = chooseTier()

  ui.setLoad(0.06, 'Lighting the lanterns…')
  await Promise.race([document.fonts.load('600 60px "Instrument Serif"'), wait(2000)]).catch(() => {})
  await wait(30)

  const canvas = document.querySelector('[data-scene]')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier !== 'high', powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, tier === 'low' ? 1.4 : 1.6))
  renderer.setSize(innerWidth, innerHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = tier === 'high'
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    ui.fatal()
  })

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x8c9e98)
  scene.fog = new THREE.FogExp2(0x8c9e98, tier === 'low' ? 0.02 : 0.0155)
  const portrait = () => innerWidth < innerHeight
  const camera = new THREE.PerspectiveCamera(portrait() ? 56 : 42, innerWidth / innerHeight, 0.1, 1500)
  camera.layers.enable(1)

  scene.add(new THREE.HemisphereLight(0xb4c6cc, 0x332d22, 1.05))
  const moon = new THREE.DirectionalLight(0xc3d4e4, 0.62)
  moon.position.set(-40, 80, -60)
  scene.add(moon)
  const spot = new THREE.SpotLight(0xffe2c4, 78, 17, 0.66, 0.85, 1.5)
  if (tier === 'high') {
    spot.castShadow = true
    spot.shadow.mapSize.set(1024, 1024)
    spot.shadow.bias = -0.0008
  }
  scene.add(spot, spot.target)

  const manager = new THREE.LoadingManager()
  const pictures = new Promise((resolve) => {
    manager.onLoad = resolve
    manager.onError = () => {}
  })
  manager.onProgress = (_, done, total) => ui.setLoad(0.72 + (done / total) * 0.26, 'Hanging the photos…')
  const textureLoader = new THREE.TextureLoader(manager)
  const loadTexture = (url) => {
    const texture = textureLoader.load(url)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  ui.setLoad(0.14, 'Shaping the land…')
  await wait(20)
  scene.userData.grid = buildGrid(tier === 'high' ? 2.2 : tier === 'mid' ? 2.8 : 4)
  ui.setLoad(0.32, 'Building the bridge…')
  await wait(20)
  const scenery = createScenery(scene, { tier, loadTexture })
  ui.setLoad(0.5, 'Growing the forest…')
  await wait(20)
  const forest = createForest(scene, tier)
  const updateFireflies = fireflies(scene, tier === 'low' ? 40 : 110)

  const audio = createAudio()
  const voice = createVoice()
  voice.setSilent(speed > 1)
  const avatar = createAvatar({
    shadows: tier === 'high',
    onStep() {
      const p = avatar.root.position
      audio.step(onBridge(p.x, p.z) || onJetty(p.x, p.z) ? 'wood' : 'dirt')
    },
    onStroke: () => audio.oar(),
  })
  const boat = createBoat({ shadows: tier === 'high' })
  scene.add(avatar.root, boat.group, boat.wake)
  await Promise.race([pictures, wait(6000)])

  let composer = null
  if (tier === 'high' && !reduced) {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.42, 0.7, 0.86))
    composer.addPass(new OutputPass())
  }

  // ------------------------------------------------------- beats on the route
  const beatD = []
  let from = 0
  chapters.forEach((chapter) => {
    const to = markOf(...chapter.until)
    chapter.beats.forEach((beat, i) => beatD.push(beat.at ? markOf(...beat.at) : from + ((to - from) * (i + 1)) / chapter.beats.length))
    from = to
  })
  beatD[0] = 0
  const last = beats.length - 1
  const distanceAt = (b) => {
    const i = clamp(Math.floor(b), 0, last - 1)
    return lerp(beatD[i], beatD[i + 1], smooth(0, 1, clamp(b - i, 0, 1)))
  }

  const track = document.querySelector('[data-track]')
  const stepPx = () => innerHeight * 0.9
  const layout = () => (track.style.height = `${last * stepPx() + innerHeight}px`)
  layout()
  const targetBeat = () => clamp(scrollY / stepPx(), 0, last)

  // the lantern beside each card in the current chapter
  const glow = glowTexture()
  const anchors = chapters.map((chapter, c) => {
    const lastBeat = beats.reduce((n, b, i) => (b.chapter === c ? i : n), 0)
    const r = routeAt(beatD[lastBeat])
    const fx = Math.sin(r.yaw)
    const fz = Math.cos(r.yaw)
    return chapter.cards.map((_, i) => {
      const side = i % 2 ? 1 : -1
      const ahead = 5 + i * 2.2
      const out = side * (3.2 + (i % 3) * 1.5)
      const x = r.x + fx * ahead - fz * out
      const z = r.z + fz * ahead + fx * out
      const base = r.mode === 'boat' ? 0.3 : walkY(r.x, r.z)
      const point = new THREE.Vector3(x, base + 1.9 + (i % 3) * 0.75, z)
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffcc82, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
      sprite.position.copy(point)
      sprite.scale.setScalar(1.15)
      scene.add(sprite)
      return { point, sprite }
    })
  })

  // ---------------------------------------------------------------- narration
  let soundOn = false
  let playing = false
  let spoken = -1
  let shownIndex = -1
  let narration = 0
  let lineStart = 0
  let lineLength = 1
  let lineWord = 0
  let lineLive = false
  let auto = null
  let nextTimer = 0

  function scrollToBeat(i) {
    auto = { from: scrollY, to: clamp(i, 0, last) * stepPx(), t: 0, length: reduced ? 0.01 : 0.6 / speed }
  }

  /** Moves on to the next beat, unless Tarif is still walking to this one. */
  function continueWalk() {
    const here = Math.round(targetBeat())
    if (Math.abs(walkD - beatD[here]) > 0.3) return
    scrollToBeat(here < last ? here + 1 : 0)
  }

  function stopNarration() {
    narration++
    lineLive = false
    voice.cancel()
    audio.duck(false)
    avatar.speak(false)
    clearTimeout(nextTimer)
  }

  function narrate(i) {
    stopNarration()
    const token = narration
    const beat = beats[i]
    lineStart = performance.now()
    lineLength = voice.estimate(beat.say) / speed
    lineWord = 0
    lineLive = true
    avatar.speak(true, beat.gesture || 'beat')
    let done = false
    let started = false
    const finish = () => {
      if (done || token !== narration) return
      done = true
      lineLive = false
      ui.captionProgress(1)
      avatar.speak(false)
      audio.duck(false)
      if (playing && !ui.isCardOpen()) {
        if (i < last) nextTimer = setTimeout(() => scrollToBeat(i + 1), 650 / speed)
        else setPlaying(false)
      }
    }
    const timed = () => setTimeout(finish, lineLength * 1000)
    const speaking =
      soundOn &&
      voice.speak(beat.say, {
        onStart() {
          started = true
          audio.duck(true)
        },
        onWord(fraction) {
          lineWord = fraction
          avatar.pulseWord()
        },
        onEnd(failed) {
          if (failed && !started) timed()
          else finish()
        },
      })
    if (!speaking) return timed()
    setTimeout(() => !started && token === narration && timed(), 1600)
    setTimeout(finish, lineLength * 2400 + 3000)
  }

  function setPlaying(next) {
    playing = next
    ui.setPlaying(next)
    if (!next) {
      auto = null
      clearTimeout(nextTimer)
    } else if (!lineLive) {
      continueWalk()
    }
  }

  function setSound(on) {
    soundOn = on
    ui.setSound(on)
    if (on) {
      audio.start()
      if (lineLive) narrate(Math.round(targetBeat()))
    } else {
      audio.stop()
      voice.cancel()
    }
  }

  const userTook = () => {
    auto = null
    if (playing) setPlaying(false)
  }
  addEventListener('wheel', userTook, { passive: true })
  addEventListener('touchmove', userTook, { passive: true })

  const go = (i) => {
    if (playing) setPlaying(false)
    scrollToBeat(i)
  }
  ui.on('prev', () => go(Math.round(targetBeat()) - 1))
  ui.on('next', () => go(Math.round(targetBeat()) + 1))
  ui.on('chapter', (c) => go(beats.findIndex((b) => b.chapter === c)))
  ui.on('play', () => setPlaying(!playing))
  ui.on('replay', () => narrate(Math.round(targetBeat())))
  ui.on('sound', () => setSound(!soundOn))
  ui.on('card', (open) => {
    if (open) {
      audio.chime()
      clearTimeout(nextTimer)
      auto = null
    } else if (playing && !lineLive) {
      continueWalk()
    }
  })

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopNarration()
      if (soundOn) audio.stop()
    } else if (soundOn) {
      audio.start()
      spoken = -1
    }
  })

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = portrait() ? 56 : 42
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
    composer?.setSize(innerWidth, innerHeight)
    layout()
  })

  // ----------------------------------------------------------------- the frame
  const clock = new THREE.Clock()
  const goal = new THREE.Vector3()
  const look = new THREE.Vector3()
  const lookNow = new THREE.Vector3()
  const seat = new THREE.Vector3()
  const hops = hopEnds()
  const v = new THREE.Vector3()
  let shown = targetBeat()
  let lastD = distanceAt(shown)
  let walkD = lastD
  let walkV = 0
  let legTime = 0
  let fade = null
  let snapCamera = false
  let camYaw = routeAt(lastD).yaw
  let time = 0
  let frames = 0
  let span = 0
  let slow = 0
  let started = false
  let running = true
  let audioTick = 0
  const startBoat = boatStart()
  const endBoat = boatEnd()
  boat.place(startBoat.x, startBoat.z, startBoat.yaw, true)

  const beatOf = (d) => {
    let i = 0
    while (i < last - 1 && d >= beatD[i + 1]) i++
    return i + clamp((d - beatD[i]) / (beatD[i + 1] - beatD[i]), 0, 1)
  }

  /** Walks Tarif toward where the page has scrolled to, at a natural pace. */
  function travel(dt, real) {
    const goalD = distanceAt(targetBeat())
    if (reduced) {
      walkD = goalD
      walkV = 0
      return
    }
    if (fade) {
      fade.t += real * speed
      if (!fade.cut && fade.t >= 0.5) {
        fade.cut = true
        const dir = Math.sign(goalD - walkD) || 1
        const mode = routeAt(goalD).mode
        const lead = WALK_IN[mode === 'boat' ? 'boat' : 'walk']
        if (Math.abs(goalD - walkD) > lead) walkD = clamp(goalD - dir * lead, 0, routeLength)
        walkV = dir * PACE[mode]
        lastD = walkD
        legTime = 0
        snapCamera = true
        ui.fade(false)
      }
      if (fade.t >= 1.05) fade = null
    }
    const gap = goalD - walkD
    if (Math.abs(gap) < 0.02 && Math.abs(walkV) < 0.08) {
      walkD = goalD
      walkV = 0
      legTime = 0
      return
    }
    const mode = routeAt(walkD).mode
    legTime += dt
    if (!fade && Math.abs(gap) > FADE_OVER[mode === 'boat' ? 'boat' : 'walk'] && (legTime > 3.5 || Math.abs(gap) > 70)) {
      fade = { t: 0, cut: false }
      ui.fade(true)
    }
    const wanted = Math.sign(gap) * Math.min(PACE[mode], Math.sqrt(1.8 * Math.abs(gap)))
    walkV += clamp(wanted - walkV, -1.5 * dt, 1.5 * dt)
    walkD += walkV * dt
    if (Math.sign(goalD - walkD) !== Math.sign(gap)) {
      walkD = goalD
      walkV = 0
    }
  }

  function moveTarif(d, dt) {
    const r = routeAt(d)
    const moved = d - lastD
    lastD = d
    const pace = Math.abs(moved) / Math.max(dt, 0.001)
    const root = avatar.root.position
    if (r.mode === 'boat') {
      boat.place(r.x, r.z, r.yaw, snapCamera)
      boat.setRowing(pace > 0.3)
      boat.seatWorld(root)
      avatar.setMode(pace > 0.3 ? 'row' : 'sit')
      avatar.faceYaw(boat.state.yaw)
    } else {
      const before = d < markOf(startBoat.x, startBoat.z)
      const dock = before ? startBoat : endBoat
      boat.place(dock.x, dock.z, dock.yaw)
      boat.setRowing(false)
      if (r.mode === 'walk') {
        root.x = r.x
        root.z = r.z
        root.y += (walkY(r.x, r.z) - root.y) * (snapCamera ? 1 : clamp(dt * 14, 0, 1))
        avatar.setMode(pace > 0.15 ? 'walk' : 'idle')
        avatar.advance(Math.abs(moved))
        const turned = beats[Math.round(shown)].turn && pace < 0.3
        avatar.faceYaw(moved < -0.003 || turned ? r.yaw + Math.PI : r.yaw)
      } else {
        boat.seatWorld(seat)
        const shore = r.mode === 'in' ? hops.board : hops.land
        v.set(shore.x, walkY(shore.x, shore.z), shore.z)
        const t = r.mode === 'in' ? r.hop : 1 - r.hop
        root.lerpVectors(v, seat, t)
        root.y += Math.sin(Math.PI * t) * 0.34
        avatar.setMode('step')
        avatar.faceYaw(r.yaw)
      }
    }
    return r
  }

  function placeCamera(b, r, dt) {
    const i = clamp(Math.floor(b), 0, last - 1)
    const e = smooth(0, 1, clamp(b - i, 0, 1))
    const P = SHOTS[beats[i].cam]
    const Q = SHOTS[beats[i + 1].cam]
    const zoom = camera.aspect < 0.8 ? 1.45 : camera.aspect < 1.2 ? 1.2 : 1
    const mix = (k) => lerp(P.o[k], Q.o[k], e)
    const mixL = (k) => lerp(P.l[k], Q.l[k], e)
    camYaw += Math.atan2(Math.sin(r.yaw - camYaw), Math.cos(r.yaw - camYaw)) * clamp(dt * 2.4, 0, 1)
    const fx = Math.sin(camYaw)
    const fz = Math.cos(camYaw)
    const root = avatar.root.position
    goal.set(root.x - fz * mix(0) * zoom + fx * mix(2) * zoom, root.y + mix(1), root.z + fx * mix(0) * zoom + fz * mix(2) * zoom)
    goal.y = Math.max(goal.y, Math.max(0.8, groundAt(goal.x, goal.z) + 0.8))
    look.set(root.x - fz * mixL(0) + fx * mixL(2), root.y + mixL(1), root.z + fx * mixL(0) + fz * mixL(2))
    const toward = (P.at ? 1 - e : 0) + (Q.at ? e : 0)
    if (toward > 0) look.lerp(P.at || Q.at, toward)
    const k = reduced ? 1 : clamp(dt * 3, 0, 1)
    camera.position.lerp(goal, k)
    lookNow.lerp(look, reduced ? 1 : clamp(dt * 4, 0, 1))
    camera.lookAt(lookNow)
  }

  function adapt(dt) {
    if (!started || document.hidden || params.has('tier')) return
    frames++
    span += dt
    if (span < 4) return
    const fps = frames / span
    frames = 0
    span = 0
    slow = fps < 28 ? slow + 1 : 0
    if (slow < 2) return
    slow = 0
    if (tier === 'low') return
    tier = tier === 'high' ? 'mid' : 'low'
    composer = null
    renderer.shadowMap.enabled = false
    spot.castShadow = false
    scenery.setQuality(tier)
    forest.setQuality(tier)
    renderer.setPixelRatio(tier === 'low' ? 1 : 1.25)
    renderer.setSize(innerWidth, innerHeight)
  }

  function frame() {
    if (!running) return
    requestAnimationFrame(frame)
    const real = Math.min(clock.getDelta(), 0.05)
    const dt = real * speed
    time += dt
    adapt(real)

    if (auto) {
      auto.t = Math.min(1, auto.t + real / auto.length)
      const e = auto.t * auto.t * (3 - 2 * auto.t)
      scrollTo(0, lerp(auto.from, auto.to, e))
      if (auto.t >= 1) auto = null
    }

    const target = targetBeat()
    travel(dt, real)
    shown = beatOf(walkD)
    const nearest = Math.round(shown)
    if (nearest !== shownIndex) {
      shownIndex = nearest
      ui.setBeat(nearest)
      stopNarration()
    }
    if (started && nearest !== spoken && Math.abs(walkD - beatD[nearest]) < 0.3 && Math.abs(target - nearest) < 0.03 && !auto && !fade) {
      spoken = nearest
      narrate(nearest)
    } else if (Math.abs(target - nearest) > 0.2) {
      spoken = -1
    }
    if (lineLive) {
      const timedShare = (performance.now() - lineStart) / (lineLength * 1000)
      ui.captionProgress(clamp(Math.max(lineWord, timedShare * 0.94), 0, 1))
    }

    const d = walkD
    const r = moveTarif(d, dt)
    avatar.update(dt)
    boat.update(dt, avatar)
    avatar.root.updateMatrixWorld(true)
    avatar.lookAt(lineLive ? camera.position : null)
    if (snapCamera) {
      camYaw = r.yaw
      avatar.root.rotation.y = r.yaw
    }
    placeCamera(shown, r, real)
    if (snapCamera) {
      camera.position.copy(goal)
      lookNow.copy(look)
      camera.lookAt(lookNow)
      snapCamera = false
    }

    spot.position.set(avatar.root.position.x + 1.4, avatar.root.position.y + 7.5, avatar.root.position.z + 2.6)
    spot.target.position.copy(avatar.root.position)
    scenery.setDusk(smooth(120, 330, d))
    scenery.update(dt, camera)
    forest.update(dt, camera)
    updateFireflies(time, camera)

    // lantern labels for this chapter
    const chapter = beats[nearest].chapter
    const points = (anchors[chapter] || []).map((a, i) => {
      v.copy(a.point).project(camera)
      const inView = !chapters[chapter].column && v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.9
      // a lantern behind the camera keeps its label in a tidy column instead
      return inView ? { x: (v.x * 0.5 + 0.5) * innerWidth + 14, y: (-v.y * 0.5 + 0.5) * innerHeight - 18, visible: true } : { x: innerWidth - 290, y: 120 + i * 54, visible: true }
    })
    anchors.forEach((list, c) =>
      list.forEach((a) => {
        a.sprite.material.opacity += ((c === chapter ? 0.75 : 0) - a.sprite.material.opacity) * clamp(dt * 3, 0, 1)
      }),
    )
    ui.placeHots(points)

    if ((audioTick += real) > 0.3) {
      audioTick = 0
      const p = avatar.root.position
      const falls = 1 - smooth(25, 120, Math.hypot(p.x - FALLS.x, p.z - FALLS.z))
      const near = 1 - smooth(0, 30, Math.max(0, waterDistance(p.x, p.z)))
      audio.setWater(Math.max(near, falls), falls)
    }

    if (composer) composer.render()
    else renderer.render(scene, camera)
  }

  scenery.setDusk(0)
  moveTarif(lastD, 0.016)
  avatar.update(0.016)
  boat.update(0.016, avatar)
  avatar.root.updateMatrixWorld(true)
  placeCamera(shown, routeAt(lastD), 1)
  camera.position.copy(goal)
  lookNow.copy(look)
  frame()

  addEventListener('pagehide', () => {
    running = false
    voice.cancel()
    audio.stop()
    scene.traverse((object) => {
      object.geometry?.dispose()
      for (const material of [object.material].flat()) material?.dispose()
    })
    renderer.dispose()
  })

  ui.setLoad(1)
  const withSound = await ui.ready()
  ui.setPlaying(false)
  setSound(withSound)
  if (withSound) voice.unlock()
  ui.begin()
  await wait(reduced ? 0 : 900)
  started = true
  playing = withSound
  ui.setPlaying(playing)
}
