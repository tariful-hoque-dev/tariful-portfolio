import * as THREE from 'three'

// The layout of the walk: one continuous route on foot, by boat and on foot
// again, plus the terrain carved around it.

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

const fract = (x) => x - Math.floor(x)
const hash = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453)
function valueNoise(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), u), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v)
}
/** Smooth noise between 0 and 1. */
export const fbm = (x, y) => valueNoise(x, y) * 0.5 + valueNoise(x * 2.03, y * 2.03) * 0.3 + valueNoise(x * 4.1, y * 4.1) * 0.2

/** Seeded random numbers, so the forest is the same on every visit. */
export function seeded(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WALK_A = [[0, 8], [1, -6], [2, -18], [-2, -34], [-9, -52], [-13, -70], [-10, -88], [-3, -106], [2, -120], [3, -128], [3, -150], [5, -162], [13, -178], [22, -196], [26, -208], [26, -219]]
const BOAT = [[26, -224], [20, -262], [32, -305], [26, -350], [28, -395], [26, -428], [36, -450], [56, -453], [69, -448]]
const WALK_B = [[74, -446.5], [84, -446], [96, -433], [112, -432], [122, -450], [106, -467], [86, -472]]
const RIVER = [[26, -234], [20, -262], [32, -305], [26, -350], [28, -395], [30, -425]]

export const LAKE = { x: 32, z: -445, rx: 46, rz: 42 }
export const FALLS = { x: 30, z: -479.5 }
export const JETTY_Y = 0.86
export const BRIDGE = { x: 3, z0: -127, z1: -151 }
/** Open ground kept free of trees around the campfire, finish line, photos and last stop. */
export const CLEARINGS = [{ x: -19, z: -80, r: 11 }, { x: 106, z: -416, r: 17 }, { x: 129, z: -452, r: 16 }, { x: 86, z: -472, r: 14 }]

const spaced = (list, step) => {
  const curve = new THREE.CatmullRomCurve3(list.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
  return curve.getSpacedPoints(Math.ceil(curve.getLength() / step)).map((p) => ({ x: p.x, z: p.z }))
}

const walkA = spaced(WALK_A, 0.5)
const boatLeg = spaced(BOAT, 0.5)
const walkB = spaced(WALK_B, 0.5)
const points = [...walkA, ...boatLeg, ...walkB]
const dist = new Float32Array(points.length)
for (let i = 1; i < points.length; i++) dist[i] = dist[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z)

const stops = {
  in0: dist[walkA.length - 1],
  in1: dist[walkA.length],
  out0: dist[walkA.length + boatLeg.length - 1],
  out1: dist[walkA.length + boatLeg.length],
}

const pathSamples = [...walkA, ...walkB].filter((_, i) => i % 7 === 0)
const riverSamples = spaced(RIVER, 5)

export function pathDistance(x, z) {
  let best = Infinity
  for (const p of pathSamples) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d < best) best = d
  }
  return Math.sqrt(best)
}

/** Signed distance to the water's edge: negative means in the water. */
export function waterDistance(x, z) {
  let river = Infinity
  for (const p of riverSamples) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d < river) river = d
  }
  const channel = Math.sqrt(river) - 16
  const lake = (Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) - 1) * Math.min(LAKE.rx, LAKE.rz)
  const stream = Math.abs(z - (-139 + Math.sin(x * 0.05) * 4)) - 5.5
  return Math.min(channel, lake, stream)
}

function rawHeight(x, z) {
  const near = pathDistance(x, z)
  const water = waterDistance(x, z)
  let h = 0.55
  h += smooth(3.5, 16, near) * (fbm(x * 0.045 + 3, z * 0.045) - 0.42) * 3
  h += smooth(26, 120, near) * (1.5 + fbm(x * 0.012, z * 0.012 + 9) * 20)
  h = Math.max(h, 0.3)
  h = lerp(-2.4, h, smooth(-1.5, 5, water))
  h += smooth(-474, -486, z) * (36 + fbm(x * 0.04, 7) * 12)
  h += smooth(-22, -40, x) * smooth(-372, -420, z) * (20 + fbm(z * 0.04, 3) * 10)
  return h
}

let grid = null

/** Samples the terrain into a grid. Later height lookups read this grid. */
export function buildGrid(step) {
  const x0 = -170
  const z0 = 70
  const nx = Math.ceil(430 / step) + 1
  const nz = Math.ceil(680 / step) + 1
  const data = new Float32Array(nx * nz)
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) data[j * nx + i] = rawHeight(x0 + i * step, z0 - j * step)
  }
  grid = { x0, z0, nx, nz, step, data }
  return grid
}

export function groundAt(x, z) {
  const { x0, z0, nx, nz, step, data } = grid
  const fx = clamp((x - x0) / step, 0, nx - 1.001)
  const fz = clamp((z0 - z) / step, 0, nz - 1.001)
  const i = Math.floor(fx)
  const j = Math.floor(fz)
  const u = fx - i
  const v = fz - j
  const at = (a, b) => data[b * nx + a]
  return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v)
}

export const onBridge = (x, z) => Math.abs(x - BRIDGE.x) < 2.4 && z < BRIDGE.z0 && z > BRIDGE.z1
export const onJetty = (x, z) => (Math.abs(x - 26) < 1.8 && z < -207 && z > -224) || (z < -444 && z > -449.5 && x > 69 && x < 87)

/** Height of the surface Tarif walks on. */
export function walkY(x, z) {
  if (onBridge(x, z)) {
    const t = (z - BRIDGE.z0) / (BRIDGE.z1 - BRIDGE.z0)
    return 0.72 + Math.sin(Math.PI * t) * 0.95
  }
  if (onJetty(x, z)) return JETTY_Y
  return groundAt(x, z)
}

export const routeLength = dist[dist.length - 1]

/** The route at a distance: where Tarif is, which way he faces, and how he travels. */
export function routeAt(d) {
  const target = clamp(d, 0, routeLength - 0.001)
  let lo = 0
  let hi = dist.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (dist[mid] <= target) lo = mid
    else hi = mid
  }
  const t = (target - dist[lo]) / Math.max(1e-5, dist[hi] - dist[lo])
  const a = points[lo]
  const b = points[hi]
  const mode = target < stops.in0 ? 'walk' : target < stops.in1 ? 'in' : target < stops.out0 ? 'boat' : target < stops.out1 ? 'out' : 'walk'
  const hop = mode === 'in' ? (target - stops.in0) / (stops.in1 - stops.in0) : mode === 'out' ? (target - stops.out0) / (stops.out1 - stops.out0) : 0
  return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), yaw: Math.atan2(b.x - a.x, b.z - a.z), mode, hop }
}

/** Distance along the route of the point nearest to x, z. */
export function markOf(x, z) {
  let best = 0
  let bestD = Infinity
  points.forEach((p, i) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return dist[best]
}

export const boatStart = () => ({ ...boatLeg[0], yaw: Math.atan2(boatLeg[3].x - boatLeg[0].x, boatLeg[3].z - boatLeg[0].z) })
export const boatEnd = () => {
  const n = boatLeg.length
  return { ...boatLeg[n - 1], yaw: Math.atan2(boatLeg[n - 1].x - boatLeg[n - 4].x, boatLeg[n - 1].z - boatLeg[n - 4].z) }
}
/** The two jetty spots where Tarif steps into and out of the boat. */
export const hopEnds = () => ({ board: walkA[walkA.length - 1], land: walkB[0] })
export const walkPoints = () => [...walkA, ...walkB]
export const boatPoints = () => boatLeg
