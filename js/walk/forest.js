import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CLEARINGS, groundAt, onBridge, onJetty, pathDistance, seeded, walkPoints, waterDistance } from './map.js'
import { barkTextures, leafTexture, pineTexture } from './textures.js'

// Trees are built from real branching limbs with painted leaf sprays. Every
// plant is instanced in chunks, so only the part of the forest in view is drawn.

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const UP = V(0, 1, 0)
const CHUNK = 95

function limb(a, b, r0, r1, seg = 6) {
  const len = a.distanceTo(b)
  const geo = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true)
  geo.translate(0, len / 2, 0)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()))
  geo.translate(a.x, a.y, a.z)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * len * 0.45)
  return geo
}

function leafCard(p, w, h, center, rand, droop = 0) {
  const geo = new THREE.PlaneGeometry(w, h)
  geo.rotateZ(rand() * Math.PI * 2)
  geo.rotateX(-Math.PI / 2 + (rand() - 0.5) * 1.5 + droop)
  geo.rotateY(rand() * Math.PI * 2)
  geo.translate(p.x, p.y, p.z)
  const n = p.clone().sub(center).normalize()
  const normals = geo.attributes.normal
  const colors = new Float32Array(normals.count * 3)
  const shade = 0.62 + THREE.MathUtils.clamp((p.y - center.y) * 0.1 + 0.3, 0, 0.5)
  for (let i = 0; i < normals.count; i++) {
    normals.setXYZ(i, n.x, n.y, n.z)
    colors.set([shade, shade, shade], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

function broadTree(seed, trunkH, spread, limbs, twigs, size) {
  const rand = seeded(seed)
  const wood = []
  const leaves = []
  const top = V((rand() - 0.5) * 0.7, trunkH, (rand() - 0.5) * 0.7)
  const center = top.clone().add(V(0, spread * 0.4, 0))
  wood.push(limb(V(0, -0.5, 0), top, 0.46, 0.27, 8))
  for (let i = 0; i < limbs; i++) {
    const a = (i / limbs) * Math.PI * 2 + rand()
    const end = top.clone().add(V(Math.cos(a) * spread * (0.6 + rand() * 0.4), 1.5 + rand() * 2.2, Math.sin(a) * spread * (0.6 + rand() * 0.4)))
    wood.push(limb(top, end, 0.23, 0.1))
    for (let j = 0; j < twigs; j++) {
      const b = rand() * Math.PI * 2
      const tip = end.clone().add(V(Math.cos(b) * spread * 0.5, 0.5 + rand() * 1.5, Math.sin(b) * spread * 0.5))
      wood.push(limb(end, tip, 0.09, 0.03, 4))
      for (let k = 0; k < 5; k++) {
        const p = tip.clone().add(V((rand() - 0.5) * 2.4, (rand() - 0.5) * 1.5, (rand() - 0.5) * 2.4))
        leaves.push(leafCard(p, size * (0.8 + rand() * 0.5), size * (0.8 + rand() * 0.5), center, rand))
      }
    }
  }
  return { wood: mergeGeometries(wood), leaves: mergeGeometries(leaves) }
}

function pineTree(seed) {
  const rand = seeded(seed)
  const h = 15 + rand() * 4
  const wood = [limb(V(0, -0.5, 0), V(0, h, 0), 0.38, 0.05, 7)]
  const leaves = []
  for (let t = 0; t < 11; t++) {
    const y = 4.5 + (t / 11) * (h - 4)
    const reach = (1 - t / 11) * 3.6 + 0.7
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.7
      const geo = new THREE.PlaneGeometry(reach * 0.85, reach * 1.55)
      geo.translate(0, -reach * 0.72, 0)
      geo.rotateX(1.18)
      geo.rotateY(a + Math.PI)
      geo.translate(0, y, 0)
      const n = V(Math.sin(a), 0.65, Math.cos(a)).normalize()
      const normals = geo.attributes.normal
      const shade = 0.66 + (t / 11) * 0.42
      const colors = new Float32Array(normals.count * 3)
      for (let k = 0; k < normals.count; k++) {
        normals.setXYZ(k, n.x, n.y, n.z)
        colors.set([shade, shade, shade], k * 3)
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      leaves.push(geo)
    }
  }
  return { wood: mergeGeometries(wood), leaves: mergeGeometries(leaves) }
}

function grassClump() {
  const rand = seeded(31)
  const pos = []
  const col = []
  const base = new THREE.Color(0x3a5532)
  const tip = new THREE.Color(0x7d9158)
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2
    const x = Math.cos(a) * rand() * 0.34
    const z = Math.sin(a) * rand() * 0.34
    const h = 0.26 + rand() * 0.34
    const lean = 0.05 + rand() * 0.2
    const w = 0.013
    const ox = Math.cos(a)
    const oz = Math.sin(a)
    const px = -oz * w
    const pz = ox * w
    const mx = x + ox * lean * 0.4
    const mz = z + oz * lean * 0.4
    pos.push(x - px, 0, z - pz, x + px, 0, z + pz, mx + px * 0.7, h * 0.55, mz + pz * 0.7)
    pos.push(x - px, 0, z - pz, mx + px * 0.7, h * 0.55, mz + pz * 0.7, mx - px * 0.7, h * 0.55, mz - pz * 0.7)
    pos.push(mx - px * 0.7, h * 0.55, mz - pz * 0.7, mx + px * 0.7, h * 0.55, mz + pz * 0.7, x + ox * lean, h, z + oz * lean)
    for (const t of [0, 0, 0.55, 0, 0.55, 0.55, 0.55, 0.55, 1]) {
      const c = base.clone().lerp(tip, t)
      col.push(c.r, c.g, c.b)
    }
  }
  return plainGeometry(pos, col)
}

function fern() {
  const pos = []
  const col = []
  const base = new THREE.Color(0x22482c)
  const tip = new THREE.Color(0x6e9a52)
  for (let f = 0; f < 8; f++) {
    const yaw = (f / 8) * Math.PI * 2 + f * 0.4
    const length = 0.9 + (f % 3) * 0.2
    const spine = (t) => [length * t, 0.55 * t - 0.5 * t * t]
    const put = (x, y, z) => pos.push(x * Math.cos(yaw) - z * Math.sin(yaw), y, x * Math.sin(yaw) + z * Math.cos(yaw))
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.2) / 7
      const [ax, ay] = spine(t)
      const [bx, by] = spine((i + 1) / 7)
      const w = 0.13 * Math.sin(Math.PI * Math.min(1, t + 0.1)) + 0.02
      for (const s of [1, -1]) {
        put(ax, ay, 0)
        put(bx, by, 0)
        put((ax + bx) / 2 + 0.05, ay - 0.05, s * w)
        const c = base.clone().lerp(tip, t)
        for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b)
      }
    }
  }
  return plainGeometry(pos, col)
}

function plainGeometry(pos, col) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  const normals = new Float32Array(pos.length)
  for (let i = 1; i < normals.length; i += 3) normals[i] = 1
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  return geo
}

function rock() {
  const geo = new THREE.IcosahedronGeometry(1, 2)
  const pos = geo.attributes.position
  const rand = seeded(44)
  const memo = new Map()
  const colors = new Float32Array(pos.count * 3)
  const stone = new THREE.Color(0x56584f)
  const moss = new THREE.Color(0x4c6a36)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`
    if (!memo.has(key)) memo.set(key, 0.74 + rand() * 0.42)
    const k = memo.get(key)
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k * 0.68, pos.getZ(i) * k)
    c.copy(stone).lerp(moss, THREE.MathUtils.smoothstep(pos.getY(i), 0.05, 0.6))
    colors.set([c.r, c.g, c.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.deleteAttribute('uv')
  geo.computeVertexNormals()
  return geo
}

/** Adds wind to a plant material in the vertex shader. */
function withWind(material, uniforms, amount) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vec3 windRoot = instanceMatrix[3].xyz;
       float windH = max(position.y, 0.0) * ${amount.toFixed(4)};
       transformed.x += sin(uTime * 1.1 + windRoot.x * .3 + position.y * .5) * windH;
       transformed.z += cos(uTime * .9 + windRoot.z * .3 + position.x * .7) * windH * .7;`,
    )
  }
  material.customProgramCacheKey = () => `wind-${amount}`
  return material
}

export function createForest(scene, tier) {
  const dense = tier === 'high' ? 1 : tier === 'mid' ? 0.68 : 0.36
  const uniforms = { uTime: { value: 0 } }
  const rand = seeded(2026)

  const oakBark = barkTextures(false)
  const birchBark = barkTextures(true)
  const woodMat = new THREE.MeshLambertMaterial({ ...oakBark })
  const birchMat = new THREE.MeshLambertMaterial({ ...birchBark })
  const leafMat = (map) => withWind(new THREE.MeshLambertMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true }), uniforms, 0.012)

  const oakLeaf = leafMat(leafTexture(['#2d5a33', '#3b6d3b', '#4a7c3f', '#24492c', '#5d8a45']))
  const ashLeaf = leafMat(leafTexture(['#40683a', '#5a7f42', '#6f8f47', '#31552f'], 15))
  const goldLeaf = leafMat(leafTexture(['#a69150', '#8f8b4a', '#b89b52', '#6f7c43', '#c2a55c'], 21, 120))
  const pineLeaf = leafMat(pineTexture())

  const species = {
    oak: { ...broadTree(1, 6.8, 4.2, 5, 3, 3.3), wood: null, woodMat, leafMat: oakLeaf },
    ash: { ...broadTree(2, 8.4, 3.2, 4, 3, 2.9), woodMat, leafMat: ashLeaf },
    birch: { ...broadTree(3, 9.5, 2.4, 3, 3, 2.3), woodMat: birchMat, leafMat: goldLeaf },
    pine: { ...pineTree(4), woodMat, leafMat: pineLeaf },
  }
  species.oak.wood = broadTree(1, 6.8, 4.2, 5, 3, 3.3).wood

  const clumpMat = withWind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), uniforms, 0.09)
  const small = {
    grass: { geo: grassClump(), mat: clumpMat, layer: 1 },
    fern: { geo: fern(), mat: withWind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), uniforms, 0.06), layer: 1 },
    rock: { geo: rock(), mat: new THREE.MeshLambertMaterial({ vertexColors: true }) },
  }

  const chunks = new Map()
  const add = (type, x, z, y, scale, yaw = rand() * Math.PI * 2) => {
    const key = Math.floor(z / CHUNK)
    if (!chunks.has(key)) chunks.set(key, {})
    ;(chunks.get(key)[type] ||= []).push({ x, y, z, scale, yaw })
  }

  // trees thicken near the path and thin out on the far hills
  const kinds = ['oak', 'oak', 'ash', 'pine', 'pine', 'birch']
  const wanted = Math.round(760 * dense)
  for (let i = 0, n = 0; i < wanted * 12 && n < wanted; i++) {
    const x = -165 + rand() * 420
    const z = 62 - rand() * 545
    const near = pathDistance(x, z)
    if (near < 7.5 || near > 118 || rand() > 1.15 - near / 130) continue
    if (waterDistance(x, z) < 2.5 || CLEARINGS.some((c) => Math.hypot(c.x - x, c.z - z) < c.r)) continue
    const y = groundAt(x, z)
    if (y > 15 || z < -470) continue
    add(kinds[Math.floor(rand() * kinds.length)], x, z, y - 0.2, 0.85 + rand() * 0.75)
    n++
  }

  // the undergrowth follows the path closely
  const path = walkPoints()
  const edge = (min, max, each, fn) => {
    for (let i = 0; i < path.length; i += 3) {
      for (let k = 0; k < each * dense; k++) {
        const p = path[i]
        const a = rand() * Math.PI * 2
        const r = min + rand() ** 1.3 * (max - min)
        const x = p.x + Math.cos(a) * r
        const z = p.z + Math.sin(a) * r
        if (pathDistance(x, z) < min * 0.85 || waterDistance(x, z) < 0.6 || onBridge(x, z) || onJetty(x, z)) continue
        fn(x, z, groundAt(x, z))
      }
    }
  }
  edge(2.6, 14, 16, (x, z, y) => add('grass', x, z, y - 0.03, 0.8 + rand() * 0.6))
  edge(3.6, 15, 2.4, (x, z, y) => add('fern', x, z, y, 0.55 + rand() * 0.6))
  edge(4.5, 18, 0.5, (x, z, y) => add('rock', x, z, y, 0.25 + rand() ** 2 * 1.1))

  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const p = new THREE.Vector3()
  const s = new THREE.Vector3()
  const c = new THREE.Color()
  const groups = []
  const spawn = (group, geo, mat, items, layer) => {
    const mesh = new THREE.InstancedMesh(geo, mat, items.length)
    items.forEach((it, i) => {
      q.setFromAxisAngle(UP, it.yaw)
      mesh.setMatrixAt(i, m.compose(p.set(it.x, it.y, it.z), q, s.setScalar(it.scale)))
      const tint = 0.8 + ((it.x * 13.7 + it.z * 7.1) % 1 + 1) % 1 * 0.36
      mesh.setColorAt(i, c.setRGB(tint, tint, tint * 0.94))
    })
    mesh.computeBoundingSphere()
    if (layer) mesh.layers.set(layer)
    group.add(mesh)
  }
  for (const [key, content] of chunks) {
    const group = new THREE.Group()
    group.userData.z = (key + 0.5) * CHUNK
    for (const [type, items] of Object.entries(content)) {
      if (species[type]) {
        spawn(group, species[type].wood, species[type].woodMat, items)
        spawn(group, species[type].leaves, species[type].leafMat, items)
      } else {
        spawn(group, small[type].geo, small[type].mat, items, small[type].layer)
      }
    }
    scene.add(group)
    groups.push(group)
  }

  let reach = tier === 'low' ? 170 : 290
  let frame = 0
  return {
    update(dt, camera) {
      uniforms.uTime.value += dt
      if (frame++ % 15) return
      for (const g of groups) g.visible = Math.abs(g.userData.z - camera.position.z) < reach
    },
    setQuality: (level) => (reach = level === 'low' ? 170 : 230),
  }
}
