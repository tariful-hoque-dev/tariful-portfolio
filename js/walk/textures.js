import * as THREE from 'three'
import { seeded } from './map.js'

// Every surface texture is painted in code when the page loads.

const canvas = (w, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTexture(c, { color = true, repeat = true } = {}) {
  const tex = new THREE.CanvasTexture(c)
  if (color) tex.colorSpace = THREE.SRGBColorSpace
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

/** Turns a greyscale height painting into a tiling normal map. */
function normalFrom(source, strength = 2.2) {
  const w = source.width
  const h = source.height
  const data = source.getContext('2d').getImageData(0, 0, w, h).data
  const [out, ctx] = canvas(w, h)
  const img = ctx.createImageData(w, h)
  const at = (x, y) => data[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength
      const len = Math.hypot(dx, dy, 1)
      const i = (y * w + x) * 4
      img.data[i] = (dx / len) * 127 + 128
      img.data[i + 1] = (dy / len) * 127 + 128
      img.data[i + 2] = (1 / len) * 127 + 128
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(out, { color: false })
}

export function groundTextures() {
  const rand = seeded(3)
  const [c, ctx] = canvas(512)
  const [hc, hx] = canvas(256)
  ctx.fillStyle = '#b8ab98'
  ctx.fillRect(0, 0, 512, 512)
  hx.fillStyle = '#777'
  hx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) {
    const x = rand() * 512
    const y = rand() * 512
    const r = 1 + rand() ** 2 * 9
    const a = rand() * Math.PI
    const tone = 120 + rand() * 120
    const warm = rand()
    for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
      ctx.fillStyle = `rgba(${tone + warm * 20},${tone - warm * 12},${tone - warm * 44},.5)`
      ctx.beginPath()
      ctx.ellipse(x + ox, y + oy, r, r * (0.35 + rand() * 0.4), a, 0, Math.PI * 2)
      ctx.fill()
      const g = 80 + rand() * 150
      hx.fillStyle = `rgba(${g},${g},${g},.6)`
      hx.beginPath()
      hx.ellipse((x + ox) / 2, (y + oy) / 2, r / 2, (r / 2) * 0.55, a, 0, Math.PI * 2)
      hx.fill()
    }
  }
  return { map: toTexture(c), normalMap: normalFrom(hc, 3) }
}

export function barkTextures(light = false) {
  const rand = seeded(light ? 12 : 5)
  const [c, ctx] = canvas(256, 512)
  const [hc, hx] = canvas(128, 256)
  ctx.fillStyle = light ? '#cfccc2' : '#6a5543'
  ctx.fillRect(0, 0, 256, 512)
  hx.fillStyle = '#888'
  hx.fillRect(0, 0, 128, 256)
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256
    const y = rand() * 512
    const w = 2 + rand() * 7
    const h = light ? 3 + rand() * 7 : 30 + rand() * 120
    const dark = rand() < 0.6
    ctx.fillStyle = light ? (dark ? 'rgba(40,36,32,.55)' : 'rgba(255,252,240,.4)') : dark ? 'rgba(28,20,14,.5)' : 'rgba(150,128,102,.3)'
    const horizontal = light
    ctx.fillRect(x, y, horizontal ? h * 3 : w, horizontal ? w * 0.5 : h)
    const g = dark ? 40 : 190
    hx.fillStyle = `rgba(${g},${g},${g},.65)`
    hx.fillRect(x / 2, y / 2, (horizontal ? h * 3 : w) / 2, (horizontal ? w * 0.5 : h) / 2)
  }
  return { map: toTexture(c), normalMap: normalFrom(hc, 2.6) }
}

/** A painted spray of leaves on a transparent background. */
export function leafTexture(palette, seed = 8, count = 150) {
  const rand = seeded(seed)
  const [c, ctx] = canvas(512)
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = rand() ** 0.7 * 215
    const x = 256 + Math.cos(a) * r
    const y = 256 + Math.sin(a) * r
    const size = 13 + rand() * 17
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rand() * Math.PI * 2)
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)]
    ctx.beginPath()
    ctx.moveTo(-size, 0)
    ctx.quadraticCurveTo(0, -size * 0.62, size, 0)
    ctx.quadraticCurveTo(0, size * 0.62, -size, 0)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,220,.2)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-size * 0.8, 0)
    ctx.lineTo(size * 0.8, 0)
    ctx.stroke()
    ctx.restore()
  }
  return toTexture(c, { repeat: false })
}

/** A pine bough: needles spreading from a central stem. */
export function pineTexture() {
  const rand = seeded(19)
  const [c, ctx] = canvas(256, 512)
  ctx.lineCap = 'round'
  for (let b = 0; b < 7; b++) {
    const cx = 48 + b * 27
    for (let i = 0; i < 74; i++) {
      const t = rand()
      const y = 10 + t * 490
      const len = (18 + rand() * 24) * (1.05 - t * 0.5)
      const side = rand() < 0.5 ? -1 : 1
      ctx.strokeStyle = ['#2c5a3c', '#37694a', '#234c33', '#47785a'][Math.floor(rand() * 4)]
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, y)
      ctx.lineTo(cx + side * len, y + len * 0.55)
      ctx.stroke()
    }
  }
  return toTexture(c, { repeat: false })
}

/** The soft round glow used by lanterns, fireflies and mist. */
export function glowTexture() {
  const [c, ctx] = canvas(128)
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.22, 'rgba(255,255,255,.5)')
  g.addColorStop(0.55, 'rgba(255,255,255,.11)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return toTexture(c, { repeat: false })
}

/** A bold label painted on wood or banner cloth. */
export function bannerTexture(text, { w = 1024, h = 200, bg = '#1a1512', fg = '#f4e7cb' } = {}) {
  const [c, ctx] = canvas(w, h)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = fg
  ctx.font = `600 ${h * 0.56}px "Instrument Serif", Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h * 0.54)
  return toTexture(c, { repeat: false })
}
