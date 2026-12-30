import { beats, chapters } from './script.js'

// Everything drawn over the 3D scene.

const $ = (selector) => document.querySelector(selector)
const pad = (n) => String(n).padStart(2, '0')
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function createUI() {
  const root = document.documentElement
  const el = {
    gate: $('[data-gate]'),
    fade: $('[data-fade]'),
    bar: $('[data-load-bar]'),
    loadText: $('[data-load-text]'),
    enter: $('[data-enter]'),
    enterSound: $('[data-enter-sound]'),
    enterQuiet: $('[data-enter-quiet]'),
    rail: $('[data-rail]'),
    heading: $('[data-heading]'),
    eyebrow: $('[data-eyebrow]'),
    title: $('[data-title]'),
    lede: $('[data-lede]'),
    hint: $('[data-hint]'),
    hots: $('[data-hots]'),
    caption: $('[data-caption]'),
    live: $('[data-live]'),
    count: $('[data-count]'),
    prev: $('[data-prev]'),
    next: $('[data-next]'),
    play: $('[data-play]'),
    replay: $('[data-replay]'),
    sound: $('[data-sound]'),
    card: $('[data-card]'),
    cardClose: $('[data-card-close]'),
    cardEyebrow: $('[data-card-eyebrow]'),
    cardTitle: $('[data-card-title]'),
    cardMeta: $('[data-card-meta]'),
    cardImage: $('[data-card-image]'),
    cardText: $('[data-card-text]'),
    cardPoints: $('[data-card-points]'),
    cardLive: $('[data-card-live]'),
    cardMore: $('[data-card-more]'),
    fallback: $('[data-fallback]'),
    fallbackList: $('[data-fallback-list]'),
  }

  const handlers = {}
  const emit = (name, ...args) => handlers[name]?.(...args)
  let words = []
  let shownChapter = -1
  let hotButtons = []
  let cardOpen = false
  let opener = null

  const dots = chapters.map((chapter, i) => {
    const item = document.createElement('li')
    const link = document.createElement('button')
    link.type = 'button'
    link.className = 'w-dot'
    link.setAttribute('aria-label', `Go to ${chapter.label}`)
    const label = document.createElement('span')
    label.className = 'w-dot__label'
    label.textContent = chapter.label
    const mark = document.createElement('span')
    mark.className = 'w-dot__mark'
    link.append(label, mark)
    link.addEventListener('click', () => emit('chapter', i))
    item.append(link)
    el.rail.append(item)
    return link
  })

  el.prev.addEventListener('click', () => emit('prev'))
  el.next.addEventListener('click', () => emit('next'))
  el.play.addEventListener('click', () => emit('play'))
  el.replay.addEventListener('click', () => emit('replay'))
  el.sound.addEventListener('click', () => emit('sound'))
  el.cardClose.addEventListener('click', () => api.closeCard())

  addEventListener('keydown', (event) => {
    if (root.dataset.walk !== 'running') return
    const onControl = event.target.closest?.('button, a')
    if (event.key === 'Escape' && cardOpen) api.closeCard()
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') emit('next')
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') emit('prev')
    else if (event.key === ' ' && !onControl) emit('play')
    else if (event.key === 'm' || event.key === 'M') emit('sound')
    else return
    event.preventDefault()
  })

  function buildHots(chapter) {
    el.hots.replaceChildren()
    hotButtons = chapter.cards.map((card) => {
      const node = document.createElement(card.link ? 'a' : 'button')
      node.className = 'w-hot'
      if (card.link) {
        node.href = card.link
        if (card.download) node.setAttribute('download', card.download)
        else if (/^https?:/.test(card.link)) {
          node.target = '_blank'
          node.rel = 'noopener noreferrer'
        }
      } else {
        node.type = 'button'
        node.addEventListener('click', () => api.openCard(card, node))
      }
      const dot = document.createElement('span')
      dot.className = 'w-hot__dot'
      const text = document.createElement('span')
      text.textContent = card.label
      node.append(dot, text)
      el.hots.append(node)
      return node
    })
  }

  const api = {
    on: (name, fn) => (handlers[name] = fn),
    setLoad(progress, text) {
      el.bar.style.transform = `scaleX(${progress})`
      if (text) el.loadText.textContent = text
    },
    /** Resolves with true for "with sound" and false for "quietly". */
    ready() {
      el.loadText.hidden = true
      el.enter.hidden = false
      el.enterSound.focus({ preventScroll: true })
      return new Promise((resolve) => {
        el.enterSound.addEventListener('click', () => resolve(true), { once: true })
        el.enterQuiet.addEventListener('click', () => resolve(false), { once: true })
      })
    },
    begin() {
      root.dataset.walk = 'running'
      el.gate.classList.add('is-gone')
      setTimeout(() => (el.gate.hidden = true), 1300)
    },
    /** The soft fade that passes over a long stretch of the walk. */
    fade: (on) => el.fade.classList.toggle('is-on', on),
    /** Shows the caption, counter, heading and map for a beat. */
    setBeat(index) {
      const beat = beats[index]
      el.caption.textContent = ''
      words = beat.text.split(' ').map((word) => {
        const span = document.createElement('span')
        span.textContent = `${word} `
        el.caption.append(span)
        return span
      })
      el.live.textContent = beat.text
      el.count.textContent = `${index + 1} / ${beats.length}`
      el.prev.disabled = index === 0
      el.next.disabled = index === beats.length - 1
      el.hint.classList.toggle('is-hidden', index > 0)
      if (beat.chapter !== shownChapter) {
        shownChapter = beat.chapter
        const chapter = chapters[beat.chapter]
        el.heading.classList.remove('is-in')
        void el.heading.offsetWidth
        el.eyebrow.textContent = chapter.eyebrow
        el.title.textContent = chapter.title
        el.lede.textContent = chapter.lede
        el.heading.classList.add('is-in')
        buildHots(chapter)
        dots.forEach((dot, i) => {
          dot.classList.toggle('is-here', i === beat.chapter)
          if (i === beat.chapter) dot.setAttribute('aria-current', 'step')
          else dot.removeAttribute('aria-current')
        })
      }
    },
    captionProgress(fraction) {
      const count = Math.ceil(fraction * words.length)
      words.forEach((span, i) => span.classList.toggle('is-said', i < count))
    },
    setPlaying(playing) {
      el.play.dataset.state = playing ? 'playing' : 'paused'
      el.play.setAttribute('aria-label', playing ? 'Pause the walk' : 'Play the walk')
    },
    setSound(on) {
      el.sound.dataset.state = on ? 'on' : 'off'
      el.sound.setAttribute('aria-label', on ? 'Sound off' : 'Sound on')
    },
    /** Places the lantern labels next to their lanterns on screen. */
    placeHots(points) {
      if (innerWidth < 760) {
        hotButtons.forEach((node) => (node.style.transform = ''))
        return
      }
      const order = points.map((p, i) => ({ ...p, i })).filter((p) => p.visible).sort((a, b) => a.y - b.y)
      let lastY = -Infinity
      hotButtons.forEach((node, i) => node.classList.toggle('is-off', !points[i]?.visible))
      for (const p of order) {
        const y = clamp(Math.max(p.y, lastY + 50), 92, innerHeight - 170)
        lastY = y
        const node = hotButtons[p.i]
        if (node) node.style.transform = `translate3d(${Math.round(clamp(p.x, 16, innerWidth - node.offsetWidth - 70))}px, ${Math.round(y)}px, 0)`
      }
    },
    isCardOpen: () => cardOpen,
    openCard(card, from) {
      opener = from
      el.cardEyebrow.textContent = card.eyebrow || ''
      el.cardTitle.textContent = card.title
      el.cardMeta.textContent = card.meta || ''
      el.cardMeta.hidden = !card.meta
      el.cardText.textContent = card.text || ''
      el.cardText.hidden = !card.text
      el.cardImage.hidden = !card.image
      if (card.image) {
        el.cardImage.src = card.image
        el.cardImage.alt = `${card.title} preview`
      }
      el.cardPoints.replaceChildren(
        ...(card.points || []).map((point) => {
          const li = document.createElement('li')
          li.textContent = point
          return li
        }),
      )
      el.cardLive.hidden = !card.href
      if (card.href) {
        el.cardLive.href = card.href
        el.cardLive.querySelector('span').textContent = card.hrefLabel || 'Open live'
      }
      el.cardMore.hidden = !card.more
      if (card.more) el.cardMore.href = card.more
      el.card.hidden = false
      cardOpen = true
      requestAnimationFrame(() => el.card.classList.add('is-open'))
      el.cardClose.focus({ preventScroll: true })
      emit('card', true)
    },
    closeCard() {
      if (!cardOpen) return
      cardOpen = false
      el.card.classList.remove('is-open')
      setTimeout(() => !cardOpen && (el.card.hidden = true), 320)
      opener?.focus?.({ preventScroll: true })
      emit('card', false)
    },
    /** The walk as readable cards, for devices that cannot show the 3D scene. */
    fatal() {
      root.dataset.walk = 'cards'
      el.gate.hidden = true
      el.fallback.hidden = false
      el.fallbackList.replaceChildren(
        ...chapters.map((chapter, i) => {
          const item = document.createElement('li')
          item.className = 'w-plain'
          const no = document.createElement('p')
          no.className = 'w-plain__no'
          no.textContent = `${pad(i + 1)} · ${chapter.label}`
          const title = document.createElement('h2')
          title.textContent = chapter.title
          const quote = document.createElement('blockquote')
          quote.textContent = chapter.beats.map((b) => b.text).join(' ')
          const link = document.createElement('a')
          link.href = `index.html#${{ welcome: 'top', running: 'cocurricular', research: 'project-air-quality' }[chapter.id] || chapter.id}`
          link.textContent = `Open ${chapter.label}`
          item.append(no, title, quote, link)
          return item
        }),
      )
    },
  }
  return api
}
