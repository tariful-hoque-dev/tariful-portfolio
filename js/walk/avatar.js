import * as THREE from 'three'

// Tarif as a stylised character: big friendly head, orange cap worn sideways,
// black glasses, trimmed beard, grey hoodie and a blue backpack. Built entirely
// in code, with a full joint hierarchy and procedural animation.

const KEYS = ['hipsY', 'hipsP', 'spineP', 'spineY', 'chestP', 'headP', 'headY', 'headR', 'lShP', 'lShZ', 'lEl', 'rShP', 'rShZ', 'rEl', 'lTh', 'lKn', 'lAn', 'rTh', 'rKn', 'rAn']
const blank = () => Object.fromEntries(KEYS.map((k) => [k, 0]))

function capBadge() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f6f1e6'
  ctx.beginPath()
  ctx.arc(64, 64, 60, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#16191d'
  ctx.font = '700 86px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('T', 64, 70)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createAvatar({ shadows, onStep, onStroke }) {
  const root = new THREE.Group()
  root.name = 'Tarif'
  const std = (color, roughness = 0.68, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra })
  const mat = {
    skin: std(0xb97c52, 0.5),
    hair: std(0x121010, 0.6),
    beard: std(0x191412, 0.85),
    cap: std(0xf0501e, 0.46),
    capDark: std(0xc93d14, 0.5),
    brim: std(0x121417, 0.5),
    hoodie: std(0x868c95, 0.82),
    hoodieDark: std(0x60666f, 0.85),
    hood: std(0xb9bec6, 0.85),
    tee: std(0xee5a24, 0.75),
    cuff: std(0xee5a24, 0.7),
    jeans: std(0x1b2230, 0.82),
    jeansLight: std(0x2a3446, 0.85),
    shoe: std(0x8f969f, 0.6),
    shoeWhite: std(0xeeeae2, 0.55),
    sole: std(0x24272c, 0.8),
    bag: std(0x2257c9, 0.55),
    bagDark: std(0x173c8d, 0.6),
    strap: std(0x1b1e24, 0.7),
    frame: std(0x08090b, 0.3),
    white: std(0xfbfaf6, 0.25),
    iris: std(0x2b1a10, 0.2),
    lens: new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.1, roughness: 0.05 }),
    mouth: std(0x54201e, 0.7),
  }

  const part = (geo, material, parent, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadows
    parent.add(mesh)
    return mesh
  }
  const joint = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const ball = (r, sx = 1, sy = 1, sz = 1, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)).scale(sx, sy, sz)
  const limb = (r1, r2, len) => new THREE.CylinderGeometry(r1, r2, len, 14, 1).translate(0, -len / 2, 0)

  // skeleton
  const hips = joint(root, 0, 0.72)
  const spine = joint(hips, 0, 0.05)
  const chest = joint(spine, 0, 0.13)
  const neck = joint(chest, 0, 0.215)
  const head = joint(neck, 0, 0.205, 0.012)

  // torso
  const lathe = (pts, start = 0, len = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24, start, len).scale(1, 1, 0.74)
  part(ball(0.135, 1, 0.66, 0.78), mat.jeans, hips, 0, -0.03)
  part(lathe([[0.126, -0.2], [0.128, -0.08], [0.14, 0.04], [0.15, 0.14], [0.11, 0.21], [0.05, 0.235]]), mat.tee, chest)
  part(lathe([[0.15, -0.25], [0.15, -0.21], [0.146, -0.08], [0.158, 0.04], [0.172, 0.14], [0.13, 0.215], [0.062, 0.245]], 0.4, Math.PI * 2 - 0.8), new THREE.MeshStandardMaterial({ color: 0x868c95, roughness: 0.82, side: THREE.DoubleSide }), chest)
  part(new THREE.CylinderGeometry(0.152, 0.152, 0.04, 24, 1, true, 0.4, Math.PI * 2 - 0.8).scale(1, 1, 0.74), mat.hoodieDark, chest, 0, -0.245)
  // hood resting on the shoulders, with drawstrings
  part(new THREE.TorusGeometry(0.098, 0.05, 12, 24).rotateX(Math.PI / 2 - 0.2), mat.hood, chest, 0, 0.222, -0.008)
  part(ball(0.11, 1.05, 0.72, 0.72), mat.hood, chest, 0, 0.215, -0.1)
  for (const s of [1, -1]) part(new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 6), mat.white, chest, s * 0.04, 0.14, 0.125)

  // backpack
  part(new THREE.BoxGeometry(0.25, 0.3, 0.13).translate(0, 0, 0), mat.bag, chest, 0, 0.03, -0.175)
  part(ball(0.125, 1, 0.5, 0.56), mat.bag, chest, 0, 0.185, -0.175)
  part(ball(0.125, 1, 0.42, 0.56), mat.bag, chest, 0, -0.12, -0.175)
  part(new THREE.BoxGeometry(0.17, 0.13, 0.05), mat.bagDark, chest, 0, -0.04, -0.25)
  part(new THREE.BoxGeometry(0.15, 0.012, 0.01), mat.white, chest, 0, 0.02, -0.277)
  for (const s of [1, -1]) part(new THREE.BoxGeometry(0.032, 0.3, 0.014), mat.strap, chest, s * 0.1, 0.05, 0.106).rotation.x = -0.14

  part(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 14), mat.skin, neck, 0, 0.03)

  // head
  part(ball(0.215, 1, 1, 0.96, 36), mat.skin, head)
  part(ball(0.165, 1.08, 0.82, 1), mat.skin, head, 0, -0.082, 0.03)
  for (const s of [1, -1]) part(ball(0.042, 0.52, 1, 0.8, 12), mat.skin, head, s * 0.208, -0.012, -0.006)
  part(ball(0.03, 0.95, 0.9, 1.1, 14), mat.skin, head, 0, -0.034, 0.204)

  const eyes = [1, -1].map((s) => {
    const eye = joint(head, s * 0.084, 0.03, 0.172)
    part(ball(0.05, 1.05, 1.08, 0.62, 16), mat.white, eye)
    part(ball(0.031, 1, 1.05, 0.5, 14), mat.iris, eye, 0, -0.002, 0.024)
    part(ball(0.0085, 1, 1, 0.5, 8), mat.white, eye, s * 0.006 + 0.008, 0.012, 0.04)
    return eye
  })
  const brows = [1, -1].map((s) => {
    const brow = part(new THREE.BoxGeometry(0.098, 0.022, 0.024), mat.hair, head, s * 0.086, 0.108, 0.185)
    brow.rotation.z = s * -0.1
    return brow
  })

  // short trimmed beard along the jaw
  part(new THREE.SphereGeometry(0.19, 30, 14, Math.PI / 2 - 1.6, 3.2, 1.95, 1.05).scale(1.05, 0.98, 1.1), mat.beard, head, 0, -0.03, 0.022)
  part(ball(0.05, 1.45, 0.28, 0.42), mat.beard, head, 0, -0.078, 0.2)
  part(ball(0.04, 1, 0.75, 0.62), mat.beard, head, 0, -0.178, 0.135)
  const mouth = part(ball(0.036, 1.25, 0.34, 0.44, 14), mat.mouth, head, 0, -0.112, 0.2)

  // hair under the cap
  part(new THREE.SphereGeometry(0.22, 30, 12, Math.PI * 1.08, Math.PI * 0.84, 1.15, 0.95), mat.hair, head, 0, 0.006, -0.004)
  for (const s of [1, -1]) part(ball(0.03, 0.42, 1.5, 1), mat.hair, head, s * 0.196, 0.04, 0.05)

  // the cap, worn sideways
  const cap = joint(head, 0, 0.05, -0.004)
  part(new THREE.SphereGeometry(0.236, 36, 16, 0, Math.PI * 2, 0, 1.42).scale(1, 0.9, 1.03), mat.cap, cap)
  part(new THREE.TorusGeometry(0.228, 0.014, 8, 40).rotateX(Math.PI / 2), mat.capDark, cap, 0, 0.033, 0)
  part(ball(0.018, 1, 0.55, 1, 10), mat.capDark, cap, 0, 0.212, 0)
  for (let i = 0; i < 3; i++) {
    const seam = part(new THREE.TorusGeometry(0.234, 0.0028, 5, 40, Math.PI).scale(1, 0.9, 1.03), mat.capDark, cap)
    seam.rotation.y = (i / 3) * Math.PI
  }
  const brimShape = new THREE.Shape()
  brimShape.absellipse(0, 0, 0.215, 0.32, 0, Math.PI, false)
  const brim = part(new THREE.ExtrudeGeometry(brimShape, { depth: 0.016, bevelEnabled: false, curveSegments: 22 }).rotateX(-Math.PI / 2), mat.brim, cap, 0, 0.022, 0)
  brim.rotation.set(0.09, 1.2, 0)
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.05, 22), new THREE.MeshStandardMaterial({ map: capBadge(), roughness: 0.6 }))
  badge.position.set(0, 0.1, 0.218)
  badge.rotation.x = -0.46
  cap.add(badge)

  // glasses
  const glasses = joint(head, 0, 0.028, 0.208)
  const rim = new THREE.TorusGeometry(0.066, 0.0095, 10, 30).scale(1.14, 0.92, 1)
  const lens = new THREE.CircleGeometry(0.066, 26).scale(1.14, 0.92, 1)
  for (const s of [1, -1]) {
    part(rim, mat.frame, glasses, s * 0.086)
    part(lens, mat.lens, glasses, s * 0.086, 0, -0.002).castShadow = false
    part(new THREE.BoxGeometry(0.01, 0.013, 0.2), mat.frame, glasses, s * 0.166, 0.012, -0.1).rotation.y = s * 0.13
  }
  part(new THREE.BoxGeometry(0.04, 0.012, 0.01), mat.frame, glasses, 0, 0.016)

  // arms
  const arm = (s) => {
    const shoulder = joint(chest, s * 0.178, 0.15)
    part(ball(0.056), mat.hoodie, shoulder)
    part(limb(0.052, 0.044, 0.215), mat.hoodie, shoulder)
    const elbow = joint(shoulder, 0, -0.215)
    part(ball(0.044), mat.hoodie, elbow)
    part(limb(0.043, 0.037, 0.165), mat.hoodie, elbow)
    part(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 14), mat.cuff, elbow, 0, -0.178)
    const hand = joint(elbow, 0, -0.232)
    part(ball(0.047, 0.82, 1.04, 0.55, 14), mat.skin, hand, 0, -0.008)
    part(ball(0.017, 0.82, 1.5, 0.85, 8), mat.skin, hand, s * -0.036, 0, 0.016)
    return { shoulder, elbow, hand }
  }
  const left = arm(1)
  const right = arm(-1)

  // legs
  const leg = (s) => {
    const thigh = joint(hips, s * 0.078, -0.03)
    part(limb(0.074, 0.058, 0.325), mat.jeans, thigh)
    const knee = joint(thigh, 0, -0.325)
    part(ball(0.058), mat.jeansLight, knee)
    part(limb(0.056, 0.05, 0.3), mat.jeans, knee)
    const ankle = joint(knee, 0, -0.31)
    part(ball(0.066, 0.98, 0.72, 1.62, 16), mat.shoe, ankle, 0, -0.022, 0.05)
    part(ball(0.05, 1.05, 0.5, 0.88, 12), mat.shoeWhite, ankle, 0, -0.022, 0.125)
    part(new THREE.BoxGeometry(0.112, 0.028, 0.26), mat.sole, ankle, 0, -0.058, 0.05)
    return { thigh, knee, ankle }
  }
  const legL = leg(1)
  const legR = leg(-1)

  const current = blank()
  let mode = 'idle'
  let phase = 0
  let time = 0
  let speaking = false
  let gesture = 'beat'
  let row = 0
  let blink = 2
  let mouthOpen = 0
  let wordPulse = 0
  let targetYaw = 0
  let looking = false
  const lookTarget = new THREE.Vector3()
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()

  function basePose(p) {
    if (mode === 'walk') {
      const s = Math.sin(phase)
      const lift = (x) => 0.12 + 0.82 * Math.max(0, x) ** 1.5
      p.hipsY = -0.014 + Math.cos(phase * 2) * 0.011
      p.spineP = 0.04
      p.spineY = s * 0.08
      p.lTh = -0.46 * s
      p.rTh = 0.46 * s
      p.lKn = lift(Math.cos(phase))
      p.rKn = lift(-Math.cos(phase))
      p.lAn = 0.2 * s
      p.rAn = -0.2 * s
      p.lShP = 0.32 * s
      p.rShP = -0.32 * s
      p.lEl = -0.34 + 0.12 * s
      p.rEl = -0.34 - 0.12 * s
      p.lShZ = 0.1
      p.rShZ = -0.1
    } else if (mode === 'sit' || mode === 'row') {
      p.hipsY = -0.26
      p.lTh = p.rTh = -1.4
      p.lKn = p.rKn = 1.4
      p.spineP = 0.05
      p.lShZ = 0.14
      p.rShZ = -0.14
      p.lShP = p.rShP = -0.5
      p.lEl = p.rEl = -1.05
      if (mode === 'row') {
        const s = Math.sin(row)
        p.spineP = 0.14 + s * 0.17
        p.lShP = p.rShP = -0.95 + s * 0.42
        p.lEl = p.rEl = -0.78 - Math.cos(row) * 0.32
        p.lShZ = 0.26
        p.rShZ = -0.26
      }
    } else if (mode === 'step') {
      p.hipsY = -0.04
      p.spineP = 0.2
      p.lTh = -0.95
      p.lKn = 1.2
      p.rTh = 0.18
      p.rKn = 0.3
      p.lShP = 0.3
      p.rShP = -0.5
      p.lEl = p.rEl = -0.7
      p.lShZ = 0.36
      p.rShZ = -0.36
    } else {
      const breathe = Math.sin(time * 1.5)
      p.hipsY = breathe * 0.004 - 0.005
      p.spineP = breathe * 0.012
      p.hipsP = Math.sin(time * 0.45) * 0.012
      p.lTh = -0.05
      p.rTh = 0.05
      p.lKn = 0.09
      p.rKn = 0.06
      p.lShZ = 0.14 + breathe * 0.008
      p.rShZ = -0.14 - breathe * 0.008
      p.lEl = -0.28
      p.rEl = -0.28
    }
  }

  function gesturePose(p) {
    if (mode === 'row') return
    const beat = Math.sin(time * 3.4) * 0.1 + Math.sin(time * 5.3) * 0.05
    switch (gesture) {
      case 'wave':
        p.rShP = -2.7
        p.rShZ = -0.42
        p.rEl = -0.5 + Math.sin(time * 10) * 0.42
        break
      case 'open':
        p.lShP = -0.72 + beat
        p.rShP = -0.68 - beat
        p.lShZ = 0.42
        p.rShZ = -0.42
        p.lEl = -1.05 + beat * 0.8
        p.rEl = -1.05 - beat * 0.8
        break
      case 'chest':
        p.rShP = -0.55
        p.rShZ = 0.3
        p.rEl = -2.05 + beat * 0.3
        break
      case 'point':
        p.rShP = -1.5 + beat * 0.25
        p.rShZ = -0.32
        p.rEl = -0.14
        break
      default:
        p.rShP = -0.55 + beat
        p.rShZ = -0.18
        p.rEl = -1.3 + beat * 1.2
        if (mode !== 'walk') {
          p.lShP = -0.28 - beat * 0.6
          p.lEl = -0.78 - beat * 0.7
        }
    }
  }

  function update(dt) {
    time += dt
    if (mode === 'row') {
      const before = Math.floor(row / (Math.PI * 2))
      row += dt * 2.3
      if (Math.floor(row / (Math.PI * 2)) !== before) onStroke?.()
    }
    const target = blank()
    basePose(target)
    if (speaking) {
      gesturePose(target)
      target.headP += Math.sin(time * 2.6) * 0.05 + Math.sin(time * 4.3) * 0.02
      target.headR += Math.sin(time * 1.7) * 0.055
    } else {
      target.headY += Math.sin(time * 0.38) * 0.12
      target.headP += Math.sin(time * 0.53) * 0.03
    }
    if (looking) {
      a.setFromMatrixPosition(head.matrixWorld)
      root.worldToLocal(a)
      root.worldToLocal(b.copy(lookTarget)).sub(a)
      const yaw = THREE.MathUtils.clamp(Math.atan2(b.x, b.z), -1.2, 1.2)
      target.headY = yaw * 0.72
      target.spineY += yaw * 0.2
      target.headP += THREE.MathUtils.clamp(-Math.atan2(b.y, Math.hypot(b.x, b.z)), -0.4, 0.4) * 0.8
    }
    const rate = mode === 'walk' ? 12 : mode === 'step' ? 13 : 8
    const k = 1 - Math.exp(-dt * rate)
    for (const key of KEYS) current[key] += (target[key] - current[key]) * k

    hips.position.y = 0.72 + current.hipsY
    hips.rotation.x = current.hipsP
    spine.rotation.set(current.spineP * 0.55, current.spineY * 0.5, 0)
    chest.rotation.set(current.spineP * 0.45 + current.chestP, current.spineY * 0.5, 0)
    neck.rotation.set(current.headP * 0.35 - current.spineP * 0.7, current.headY * 0.35, 0)
    head.rotation.set(current.headP * 0.65, current.headY * 0.65, current.headR)
    left.shoulder.rotation.set(current.lShP, 0, current.lShZ)
    left.elbow.rotation.x = current.lEl
    right.shoulder.rotation.set(current.rShP, 0, current.rShZ)
    right.elbow.rotation.x = current.rEl
    legL.thigh.rotation.x = current.lTh
    legL.knee.rotation.x = current.lKn
    legL.ankle.rotation.x = current.lAn
    legR.thigh.rotation.x = current.rTh
    legR.knee.rotation.x = current.rKn
    legR.ankle.rotation.x = current.rAn

    blink -= dt
    const lid = blink < 0.11 ? 0.1 : 1
    if (blink < 0) blink = 1.8 + Math.random() * 3.4
    eyes.forEach((eye) => (eye.scale.y = lid))
    brows.forEach((brow) => (brow.position.y = 0.108 + (speaking ? Math.max(0, Math.sin(time * 2.4)) * 0.01 : 0)))
    wordPulse = Math.max(0, wordPulse - dt * 7)
    const talk = speaking ? 0.3 + Math.abs(Math.sin(time * 12.5) * Math.sin(time * 4.7)) * 0.7 + wordPulse * 0.4 : 0
    mouthOpen += (talk - mouthOpen) * (1 - Math.exp(-dt * 24))
    mouth.scale.set(1 - mouthOpen * 0.12, 1 + mouthOpen * 3.4, 1)

    const d = Math.atan2(Math.sin(targetYaw - root.rotation.y), Math.cos(targetYaw - root.rotation.y))
    root.rotation.y += d * (1 - Math.exp(-dt * 7))
  }

  return {
    root,
    update,
    setMode: (next) => (mode = next),
    getMode: () => mode,
    advance(distance) {
      const before = Math.floor(phase / Math.PI)
      phase += (distance / 0.6) * Math.PI
      if (Math.floor(phase / Math.PI) !== before) onStep?.()
    },
    speak(on, kind = 'beat') {
      speaking = on
      if (on) gesture = kind
    },
    pulseWord: () => (wordPulse = 1),
    faceYaw: (yaw) => (targetYaw = yaw),
    lookAt(point) {
      looking = Boolean(point)
      if (point) lookTarget.copy(point)
    },
    headWorld: (out) => out.setFromMatrixPosition(head.matrixWorld),
    handWorld: (side, out) => out.setFromMatrixPosition((side > 0 ? left : right).hand.matrixWorld),
  }
}
