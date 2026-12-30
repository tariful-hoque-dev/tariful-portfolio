// Tarif's voice uses the browser's built-in English speech. Nothing is
// downloaded. When speech is missing or muted the subtitles carry the words.

const MALE_VOICES = [
  /Microsoft (Andrew|Brian|Guy|Ryan|Christopher|Eric).*(Natural|Online)/i,
  /Microsoft (Andrew|Brian|Guy|Ryan|Christopher|Eric|Roger|Steffan|William|Prabhat)/i,
  /Google UK English Male/i,
  /\b(Daniel|Rishi|Aaron|Arthur|Oliver|Reed)\b/i,
  /Microsoft (David|Mark|George|Ravi)/i,
  /\bmale\b/i,
]

export function createVoice() {
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null
  let voice = null
  let muted = false
  let serial = 0
  let silent = false

  function pickVoice() {
    const english = (synth?.getVoices() || []).filter((v) => /^en[-_]/i.test(v.lang))
    for (const pattern of MALE_VOICES) {
      const hit = english.find((v) => pattern.test(v.name) && !/female/i.test(v.name))
      if (hit) return (voice = hit)
    }
    voice = english.find((v) => v.default) || english[0] || null
  }
  if (synth) {
    pickVoice()
    synth.addEventListener?.('voiceschanged', pickVoice)
  }

  return {
    available: () => Boolean(synth),
    /** Subtitles only, without changing the visitor's saved preference. */
    setSilent: (next) => (silent = next),
    isMuted: () => muted,
    setMuted(next) {
      muted = next
      if (next) this.cancel()
    },
    /** Browsers only allow speech that starts from a click, so call this on Start. */
    unlock() {
      if (!synth || muted) return
      const u = new SpeechSynthesisUtterance(' ')
      u.volume = 0
      synth.speak(u)
    },
    /** How long a line takes to say, in seconds. */
    estimate: (text) => Math.max(1.3, text.split(/\s+/).length * 0.36 + 0.35),
    /** Speaks a line. Returns false when the subtitles should carry it instead. */
    speak(text, { onStart, onWord, onEnd }) {
      if (!synth || muted || silent) return false
      const id = ++serial
      synth.cancel()
      const u = new SpeechSynthesisUtterance(text)
      if (voice) u.voice = voice
      u.lang = voice?.lang || 'en-GB'
      u.rate = 0.97
      u.pitch = 0.98
      u.onstart = () => id === serial && onStart?.()
      u.onboundary = (e) => id === serial && e.name !== 'sentence' && onWord?.(e.charIndex / text.length)
      u.onend = () => id === serial && onEnd?.()
      u.onerror = () => id === serial && onEnd?.(true)
      synth.speak(u)
      return true
    },
    cancel() {
      serial++
      synth?.cancel()
    },
  }
}
