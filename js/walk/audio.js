// The whole soundscape is synthesised live in the browser: evening wind,
// crickets, running water, footsteps, oars and a slow original piano-and-pad
// score. No audio files are downloaded.

const CHORDS = [
  [146.83, 220, 261.63, 329.63],
  [116.54, 174.61, 233.08, 293.66],
  [174.61, 220, 261.63, 392],
  [130.81, 196, 246.94, 329.63],
]
const SCALE = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99]

export function createAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  let ctx = null
  let master = null
  let music = null
  let ambience = null
  let sfx = null
  let reverb = null
  let waterGain = null
  let waterFilter = null
  let cricketGain = null
  let noise = null
  let on = false
  let timers = []
  let chord = 0

  const later = (fn, ms) => timers.push(setTimeout(fn, ms))
  const rand = (a, b) => a + Math.random() * (b - a)

  function noiseBuffer(seconds = 4, brown = false) {
    const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c)
      let last = 0
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1
        if (brown) {
          last = (last + 0.02 * white) / 1.02
          data[i] = last * 3.2
        } else {
          data[i] = white
        }
      }
    }
    return buffer
  }

  /** A long, soft forest reverb, generated rather than recorded. */
  function impulse(seconds = 3.4) {
    const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c)
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2
    }
    return buffer
  }

  function loop(buffer, filterType, freq, q, gainValue, out) {
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.value = freq
    filter.Q.value = q
    const gain = ctx.createGain()
    gain.gain.value = gainValue
    src.connect(filter).connect(gain).connect(out)
    src.start()
    return { filter, gain }
  }

  function build() {
    ctx = new Ctx()
    master = ctx.createDynamicsCompressor()
    master.threshold.value = -16
    master.ratio.value = 3
    const out = ctx.createGain()
    out.gain.value = 0
    master.connect(out).connect(ctx.destination)
    master.out = out

    reverb = ctx.createConvolver()
    reverb.buffer = impulse()
    const wet = ctx.createGain()
    wet.gain.value = 0.5
    reverb.connect(wet).connect(master)

    music = ctx.createGain()
    music.gain.value = 0.34
    music.connect(master)
    music.connect(reverb)
    ambience = ctx.createGain()
    ambience.gain.value = 0.8
    ambience.connect(master)
    sfx = ctx.createGain()
    sfx.gain.value = 0.7
    sfx.connect(master)
    sfx.connect(reverb)

    noise = noiseBuffer(4)
    const brown = noiseBuffer(6, true)

    // wind that slowly swells through the trees
    const wind = loop(brown, 'lowpass', 520, 0.4, 0.34, ambience)
    const leaves = loop(noise, 'bandpass', 3100, 0.5, 0.012, ambience)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.07
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.13
    lfo.connect(lfoGain).connect(wind.gain.gain)
    const lfo2 = ctx.createGain()
    lfo2.gain.value = 0.007
    lfo.connect(lfo2).connect(leaves.gain.gain)
    lfo.start()

    const water = loop(noise, 'bandpass', 800, 0.5, 0, ambience)
    waterGain = water.gain
    waterFilter = water.filter

    cricketGain = ctx.createGain()
    cricketGain.gain.value = 0.5
    cricketGain.connect(ambience)
    crickets()
    nightBird()
    pad()
    piano()
  }

  function crickets() {
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain()
    if (pan.pan) pan.pan.value = rand(-0.8, 0.8)
    pan.connect(cricketGain)
    const t = ctx.currentTime + 0.05
    const freq = rand(4100, 4700)
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.085
      const osc = ctx.createOscillator()
      osc.frequency.value = freq
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, start)
      g.gain.linearRampToValueAtTime(0.022, start + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.06)
      osc.connect(g).connect(pan)
      osc.start(start)
      osc.stop(start + 0.08)
    }
    later(crickets, rand(450, 1500))
  }

  function nightBird() {
    const t = ctx.currentTime + 0.05
    const base = rand(620, 860)
    for (let i = 0; i < 2; i++) {
      const start = t + i * 0.52
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, start)
      osc.frequency.exponentialRampToValueAtTime(base * 0.8, start + 0.36)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, start)
      g.gain.linearRampToValueAtTime(0.018, start + 0.07)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.42)
      osc.connect(g).connect(reverb)
      osc.start(start)
      osc.stop(start + 0.45)
    }
    later(nightBird, rand(14000, 30000))
  }

  function pad() {
    const notes = CHORDS[chord++ % CHORDS.length]
    const t = ctx.currentTime + 0.05
    const length = 13
    notes.forEach((freq, i) => {
      for (const detune of [-5, 5]) {
        const osc = ctx.createOscillator()
        osc.type = 'triangle'
        osc.frequency.value = freq
        osc.detune.value = detune
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(420, t)
        filter.frequency.linearRampToValueAtTime(820, t + length / 2)
        filter.frequency.linearRampToValueAtTime(380, t + length)
        const g = ctx.createGain()
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(0.03 / (1 + i * 0.25), t + 4.5)
        g.gain.setValueAtTime(0.03 / (1 + i * 0.25), t + length - 4.5)
        g.gain.linearRampToValueAtTime(0, t + length + 1.5)
        osc.connect(filter).connect(g).connect(music)
        osc.start(t)
        osc.stop(t + length + 1.6)
      }
    })
    later(pad, (length - 1) * 1000)
  }

  function pianoNote(freq, when, level) {
    for (const [ratio, amount, decay] of [[1, 1, 3.4], [2, 0.32, 1.9], [3, 0.1, 1]]) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq * ratio
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, when)
      g.gain.linearRampToValueAtTime(level * amount, when + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, when + decay)
      osc.connect(g).connect(music)
      osc.start(when)
      osc.stop(when + decay + 0.05)
    }
  }

  function piano() {
    const t = ctx.currentTime + 0.05
    const first = Math.floor(rand(0, SCALE.length - 3))
    pianoNote(SCALE[first], t, 0.09)
    if (Math.random() < 0.55) pianoNote(SCALE[first + 2], t + rand(0.45, 0.8), 0.06)
    if (Math.random() < 0.3) pianoNote(SCALE[first + 1] / 2, t + rand(1, 1.5), 0.05)
    later(piano, rand(3600, 7200))
  }

  /** One short burst of filtered noise, the base of footsteps and splashes. */
  function burst(type, freq, q, level, attack, decay) {
    if (!on) return
    const src = ctx.createBufferSource()
    src.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    filter.Q.value = q
    const g = ctx.createGain()
    const t = ctx.currentTime
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
    src.connect(filter).connect(g).connect(sfx)
    src.start(t, Math.random() * 3)
    src.stop(t + attack + decay + 0.05)
  }

  return {
    /** Must be called from a click, because browsers block sound before one. */
    start() {
      if (!Ctx) return
      if (!ctx) build()
      ctx.resume()
      on = true
      master.out.gain.cancelScheduledValues(ctx.currentTime)
      master.out.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2.2)
    },
    stop() {
      on = false
      if (ctx) master.out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5)
    },
    isOn: () => on,
    /** Music and ambience step back while Tarif is talking. */
    duck(talking) {
      if (!ctx) return
      const t = ctx.currentTime
      music.gain.setTargetAtTime(talking ? 0.15 : 0.34, t, 0.35)
      ambience.gain.setTargetAtTime(talking ? 0.5 : 0.8, t, 0.35)
    },
    /** How close the water is (0 to 1) and how much of that is the waterfall. */
    setWater(level, falls) {
      if (!ctx) return
      const t = ctx.currentTime
      waterGain.gain.setTargetAtTime(level * (0.2 + falls * 0.5), t, 0.4)
      waterFilter.frequency.setTargetAtTime(900 - falls * 460, t, 0.4)
      cricketGain.gain.setTargetAtTime(0.5 * (1 - falls * 0.8), t, 0.6)
    },
    step(surface) {
      if (surface === 'wood') {
        burst('bandpass', 240, 1.4, 0.34, 0.004, 0.13)
        burst('highpass', 1800, 0.6, 0.05, 0.002, 0.04)
      } else {
        burst('bandpass', rand(620, 980), 0.8, 0.13, 0.008, 0.11)
        burst('highpass', 3200, 0.5, 0.035, 0.012, 0.09)
      }
    },
    oar() {
      burst('bandpass', 1250, 0.7, 0.2, 0.09, 0.62)
      burst('lowpass', 340, 0.5, 0.16, 0.05, 0.34)
    },
    chime() {
      if (on) pianoNote(SCALE[5], ctx.currentTime + 0.01, 0.1)
    },
  }
}
