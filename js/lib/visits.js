// Live portfolio visit counter, backed by the free Abacus counting API
// (no sign-up). Every page load on the live site, from anywhere, adds one
// visit to the total and one to today's count (Dhaka date). The numbers on
// screen then follow the counter live through Abacus's event stream, with
// polling as a fallback. On localhost the counts are only read, so local
// testing never inflates them. The free API can be slow or briefly down, so
// the page starts from the last confirmed total and is marked "live" only
// while the API answers.

const API = 'https://abacus.jasoncameron.dev'
const NS = 'tariful-hoque-portfolio'
const KEY = 'visits'
const POLL_MS = 20000
const LAST_CONFIRMED = 444 // total confirmed on 31 Dec 2026
const STORE = 'th-portfolio-visits'

/** Counter key for the current day in Dhaka, e.g. "day-2026-12-31". */
const todayKey = () => `day-${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' })}`

const remembered = () => {
  try {
    return Number(localStorage.getItem(STORE)) || 0
  } catch {
    return 0
  }
}
const remember = (total) => {
  try {
    localStorage.setItem(STORE, String(total))
  } catch {}
}

const isLocal = () => location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)

async function call(mode, key = KEY, wait = 10000) {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), wait)
  try {
    const res = await fetch(`${API}/${mode}/${NS}/${key}`, { cache: 'no-store', signal: abort.signal })
    if (!res.ok) throw new Error(`Counter returned ${res.status}`)
    const { value } = await res.json()
    return Number(value) || 0
  } finally {
    clearTimeout(timer)
  }
}

const count = (key) => (isLocal() ? call('get', key) : call('hit', key, 20000))

/**
 * Add this page load as a visit (read-only on localhost). `total` and `today`
 * settle separately, so one failing never hides the other.
 */
export function recordVisit() {
  const total = count(KEY)
  const today = count(todayKey())
  // callers may ignore either one
  total.catch(() => {})
  today.catch(() => {})
  return { total, today }
}

/**
 * Call `onValue(total)` whenever the counter changes, for as long as the page
 * is open, and `onState(isLive)` when the connection comes or goes. Prefers
 * the live event stream; falls back to polling.
 */
function follow(onValue, onState) {
  let timer = 0
  const read = () =>
    call('get')
      .then((n) => {
        onValue(n)
        onState(true)
      })
      .catch(() => onState(false))
  const poll = () => {
    clearInterval(timer)
    timer = setInterval(() => {
      if (!document.hidden) read()
    }, POLL_MS)
  }
  if (!('EventSource' in window)) return poll()

  let failures = 0
  const stream = new EventSource(`${API}/stream/${NS}/${KEY}`)
  stream.onmessage = (e) => {
    failures = 0
    onState(true)
    try {
      onValue(Number(JSON.parse(e.data).value) || 0)
    } catch {}
  }
  stream.onerror = () => {
    // the browser retries on its own; after a few failures switch to polling
    if (++failures >= 3) {
      stream.close()
      read()
      poll()
    }
  }
}

/** Show the live numbers in every [data-visits] block on the page. */
export function initVisits() {
  const boxes = [...document.querySelectorAll('[data-visits]')]
  if (!boxes.length) return
  const all = (sel) => boxes.flatMap((b) => [...b.querySelectorAll(sel)])
  const outs = all('[data-visits-count]')
  const todayOuts = all('[data-visits-today]')
  const todayRows = all('[data-visits-today-row]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let shown = 0
  let raf = 0

  const render = (n) => outs.forEach((o) => (o.textContent = n.toLocaleString('en-US')))
  const showToday = (n) => {
    if (!n) return
    todayOuts.forEach((o) => (o.textContent = n.toLocaleString('en-US')))
    todayRows.forEach((r) => (r.hidden = false))
  }
  const setLive = (on) => boxes.forEach((b) => b.classList.toggle('is-live', on))

  const show = (total) => {
    // the counter only ever goes up
    if (!total || total <= shown) return
    remember(total)
    const first = !shown
    boxes.forEach((box) => {
      box.hidden = false
      if (first) return
      // a new visit arrived while this page is open
      box.classList.remove('is-bumped')
      void box.offsetWidth
      box.classList.add('is-bumped')
    })
    const from = shown
    shown = total
    cancelAnimationFrame(raf)
    if (reduced) return render(total)
    const start = performance.now()
    const span = first ? 1400 : 600
    const tick = (now) => {
      const p = Math.min(1, (now - start) / span)
      render(Math.round(from + (total - from) * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // background tabs pause animation frames; make sure the final number lands
    setTimeout(() => shown === total && render(total), span + 100)
  }

  // a new total means today's number moved too; bursts are read once
  let todayTimer = 0
  const update = (total) => {
    if (total > shown) {
      clearTimeout(todayTimer)
      todayTimer = setTimeout(() => call('get', todayKey()).then(showToday).catch(() => {}), 1500)
    }
    show(total)
  }

  // show a number at once, then count this visit and keep following the total
  show(Math.max(LAST_CONFIRMED, remembered()))
  const visit = recordVisit()
  visit.today.then(showToday).catch(() => {})
  visit.total
    .then((n) => {
      show(n)
      setLive(true)
    })
    .catch(() => {})
    .finally(() => follow(update, setLive))
}
