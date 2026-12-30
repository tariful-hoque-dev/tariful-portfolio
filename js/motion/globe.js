import { LAND } from '../data/land-dots.js'
import { $ } from '../lib/dom.js'
import { onMotionPreferenceChange, prefersReducedMotion } from '../lib/media.js'
import { isLight } from '../lib/theme.js'

// A dotted globe that sways around Dhaka, with a crosshair on the city.

const RAD = Math.PI / 180
const DHAKA = { lat: 23.81 * RAD, lon: 90.41 * RAD }
const VIEW_LAT = 14 * RAD

/** Unpack the land mask into [x, y, z] unit vectors. */
function landPoints() {
  const points = []
  LAND.rows.forEach((hex, r) => {
    const bits = [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('').replace(/^0*1/, '')
    const lat = (LAND.south + r * LAND.step) * RAD
    ;[...bits].forEach((bit, k) => {
      if (bit === '0') return
      const lon = (-180 + ((k + 0.5) * 360) / bits.length) * RAD
      points.push([Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)])
    })
  })
  return points
}

export function initGlobe() {
  const canvas = $('[data-globe]')
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const points = landPoints()
  const home = [Math.cos(DHAKA.lat) * Math.sin(DHAKA.lon), Math.sin(DHAKA.lat), Math.cos(DHAKA.lat) * Math.cos(DHAKA.lon)]
  let size = 0
  let raf = 0
  let inView = false

  const draw = (now) => {
    const turn = DHAKA.lon + (prefersReducedMotion() ? 0.18 : 0.18 + Math.sin(now / 5200) * 0.42)
    const [sinT, cosT] = [Math.sin(turn), Math.cos(turn)]
    const [sinV, cosV] = [Math.sin(VIEW_LAT), Math.cos(VIEW_LAT)]
    const c = size / 2
    const R = size * 0.44
    // rotate so `turn` faces the viewer, then tilt
    const project = ([x, y, z]) => {
      const x1 = x * cosT - z * sinT
      const z1 = x * sinT + z * cosT
      return [c + x1 * R, c - (y * cosV - z1 * sinV) * R, y * sinV + z1 * cosV]
    }
    const accent = isLight() ? '4, 112, 74' : '74, 222, 155'
    const dot = isLight() ? '40, 74, 60' : '190, 214, 206'

    ctx.clearRect(0, 0, size, size)
    ctx.strokeStyle = `rgba(${dot}, 0.14)`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(c, c, R, 0, Math.PI * 2)
    ctx.stroke()

    points.forEach((p) => {
      const [x, y, depth] = project(p)
      if (depth < 0.02) return
      ctx.fillStyle = `rgba(${dot}, ${(0.12 + depth * 0.62).toFixed(2)})`
      ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4)
    })

    const [hx, hy] = project(home)
    ctx.strokeStyle = `rgba(${accent}, 0.9)`
    ctx.beginPath()
    ctx.arc(hx, hy, 7, 0, Math.PI * 2)
    ctx.moveTo(hx + 15, hy)
    ctx.arc(hx, hy, 15, 0, Math.PI * 2)
    ;[[-24, 0, -10, 0], [10, 0, 24, 0], [0, -24, 0, -10], [0, 10, 0, 24]].forEach(([a, b, d, e]) => {
      ctx.moveTo(hx + a, hy + b)
      ctx.lineTo(hx + d, hy + e)
    })
    ctx.stroke()
    ctx.fillStyle = `rgb(${accent})`
    ctx.beginPath()
    ctx.arc(hx, hy, 2.4, 0, Math.PI * 2)
    ctx.fill()
  }

  const loop = (now) => {
    draw(now)
    raf = requestAnimationFrame(loop)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const update = () => {
    stop()
    if (!size) return
    if (inView && !document.hidden && !prefersReducedMotion()) raf = requestAnimationFrame(loop)
    else draw(performance.now())
  }

  new ResizeObserver(([entry]) => {
    size = Math.round(entry.contentRect.width)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    update()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    update()
  }).observe(canvas)
  document.addEventListener('visibilitychange', update)
  onMotionPreferenceChange(update)
}
