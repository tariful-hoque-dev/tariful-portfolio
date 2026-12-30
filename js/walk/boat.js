import * as THREE from 'three'

// A small open nouka, the wooden country boat of Bangladesh, with a painted
// band and two oars.

function hullGeometry() {
  const rows = 30
  const cols = 12
  const pos = []
  const colors = []
  const index = []
  const tar = new THREE.Color(0x2c2119)
  const wood = new THREE.Color(0x77502f)
  const woodLight = new THREE.Color(0x96683c)
  const band = new THREE.Color(0x1f97a8)
  const cream = new THREE.Color(0xeadfc4)
  const c = new THREE.Color()
  for (let i = 0; i <= rows; i++) {
    const u = -1 + (2 * i) / rows
    const a = Math.abs(u)
    const beam = 0.98 * Math.max(0, 1 - a ** 2.6) ** 0.62 + 0.012
    const sheer = 0.44 + (u > 0 ? 0.62 : 0.5) * a ** 3.4
    const keel = -0.4 * (1 - u * u * 0.55) + 0.62 * a ** 4
    for (let j = 0; j <= cols; j++) {
      const v = j / cols
      const t = Math.PI * v
      const sin = Math.sin(t)
      pos.push(Math.cos(t) * beam, keel + (sheer - keel) * (1 - sin ** 1.4), u * 3.85)
      const edge = Math.min(v, 1 - v)
      if (edge < 0.05) c.copy(cream)
      else if (edge < 0.15) c.copy(band)
      else if (edge < 0.19) c.copy(cream)
      else if (edge > 0.36) c.copy(tar)
      else c.copy(j % 2 ? wood : woodLight)
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j
      const b = a + cols + 1
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

export function createBoat({ shadows }) {
  const group = new THREE.Group()
  group.rotation.order = 'YXZ'
  const lam = (hex, extra = {}) => new THREE.MeshLambertMaterial({ color: hex, ...extra })
  const add = (geo, material, x = 0, y = 0, z = 0, parent = group) => {
    const mesh = new THREE.Mesh(geo, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadows
    parent.add(mesh)
    return mesh
  }

  add(hullGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  add(new THREE.BoxGeometry(1.34, 0.05, 5.3), lam(0x8a6238), 0, 0.03, 0)
  add(new THREE.BoxGeometry(1.74, 0.06, 0.36), lam(0x9b7142), 0, 0.46, 0.72)
  add(new THREE.BoxGeometry(1.5, 0.05, 0.3), lam(0x9b7142), 0, 0.42, 2.25)

  // two oars. Each pivots on the gunwale and always points at Tarif's hand.
  const makeOar = (side) => {
    const oar = new THREE.Group()
    oar.position.set(side * 0.98, 0.62, 0.95)
    add(new THREE.CylinderGeometry(0.022, 0.026, 3.3, 6).rotateX(Math.PI / 2), lam(0x8c6a3f), 0, 0, -0.85, oar)
    add(new THREE.BoxGeometry(0.2, 0.024, 0.68), lam(0xd9c9a5), 0, 0, -2.72, oar)
    group.add(oar)
    return { oar, side }
  }
  const oars = [makeOar(1), makeOar(-1)]

  // wake behind the boat
  const wakeUniforms = { uTime: { value: 0 }, uPower: { value: 0 } }
  const wakeGeo = new THREE.PlaneGeometry(9, 19)
  wakeGeo.rotateX(-Math.PI / 2)
  const wake = new THREE.Mesh(
    wakeGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: wakeUniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uPower; varying vec2 vUv;
        void main() {
          float along = vUv.y;
          float x = abs(vUv.x - 0.5) * 2.0;
          float spread = 0.1 + along * 0.72;
          float v = smoothstep(0.075, 0.0, abs(x - spread));
          float ripple = 0.6 + 0.4 * sin(along * 60.0 - uTime * 7.0 + x * 12.0);
          float inner = smoothstep(spread, 0.0, x) * 0.1 * (0.5 + 0.5 * sin(along * 90.0 - uTime * 5.0));
          gl_FragColor = vec4(vec3(0.9, 0.97, 0.95), (v * ripple + inner) * (1.0 - along) * uPower * 0.55);
        }`,
    }),
  )
  wake.position.set(0, 0.04, 0)
  wake.layers.set(1)
  const wakeRoot = new THREE.Group()
  wakeRoot.add(wake)
  wake.position.z = -11.5

  const state = { yaw: 0 }
  const hand = new THREE.Vector3()
  const rest = new THREE.Vector3()
  let time = 0
  let rowing = false

  function place(x, z, yaw, instant) {
    if (instant) state.yaw = yaw
    else state.yaw += Math.atan2(Math.sin(yaw - state.yaw), Math.cos(yaw - state.yaw)) * 0.08
    group.position.x = x
    group.position.z = z
  }

  function update(dt, tarif) {
    time += dt
    const bob = Math.sin(time * 1.25) * 0.03 + Math.sin(time * 2.1) * 0.012
    group.position.y = 0.02 + bob
    group.rotation.set(Math.sin(time * 0.92) * 0.012, state.yaw, Math.sin(time * 1.1) * 0.016)
    wakeRoot.position.set(group.position.x, 0, group.position.z)
    wakeRoot.rotation.y = state.yaw
    wakeUniforms.uTime.value = time
    wakeUniforms.uPower.value += ((rowing ? 1 : 0) - wakeUniforms.uPower.value) * (1 - Math.exp(-dt * 2))
    group.updateMatrixWorld(true)
    for (const { oar, side } of oars) {
      if (rowing) {
        tarif.handWorld(side, hand)
        oar.lookAt(hand)
      } else {
        oar.lookAt(group.localToWorld(rest.set(side * 0.16, 1.08 + Math.sin(time) * 0.01, 2.4)))
      }
    }
  }

  return {
    group,
    wake: wakeRoot,
    state,
    update,
    place,
    setRowing: (on) => (rowing = on),
    /** World position of the spot on the bench where Tarif sits. */
    seatWorld: (out) => group.localToWorld(out.set(0, 0.03, 0.72)),
    forward: (out) => out.set(Math.sin(state.yaw), 0, Math.cos(state.yaw)),
  }
}
