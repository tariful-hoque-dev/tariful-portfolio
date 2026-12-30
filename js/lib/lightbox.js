import { $ } from './dom.js'

// One shared photo viewer for the gallery and the race certificates.
// Items look like { src, alt, title, text, meta }.

let viewer = null

function build() {
  const dialog = $('[data-lightbox]')
  const img = $('[data-lightbox-img]', dialog)
  const title = $('[data-lightbox-title]', dialog)
  const text = $('[data-lightbox-text]', dialog)
  const meta = $('[data-lightbox-meta]', dialog)
  let items = []
  let pos = 0
  let opener = null

  const show = (p) => {
    pos = (p + items.length) % items.length
    const item = items[pos]
    img.classList.remove('is-ready')
    img.onload = () => img.classList.add('is-ready')
    img.src = item.src
    img.alt = item.alt
    title.textContent = item.title
    text.textContent = item.text
    meta.textContent = `${item.meta} · ${pos + 1} / ${items.length}`
    // warm the next photo
    new Image().src = items[(pos + 1) % items.length].src
  }

  $('[data-lightbox-prev]', dialog).addEventListener('click', () => show(pos - 1))
  $('[data-lightbox-next]', dialog).addEventListener('click', () => show(pos + 1))
  $('[data-lightbox-close]', dialog).addEventListener('click', () => dialog.close())
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(pos - 1)
    if (e.key === 'ArrowRight') show(pos + 1)
  })
  // Clicking the backdrop (the dialog element itself) closes it.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked')
    opener?.focus()
  })

  // Swipe left/right on touch screens.
  let x0 = null
  dialog.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true })
  dialog.addEventListener(
    'touchend',
    (e) => {
      if (x0 === null) return
      const dx = e.changedTouches[0].clientX - x0
      if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1))
      x0 = null
    },
    { passive: true },
  )

  return {
    open(list, index, button) {
      items = list
      opener = button
      show(index)
      dialog.showModal()
      document.documentElement.classList.add('is-locked')
    },
  }
}

/** Open the viewer on `list[index]`; focus returns to `button` when it closes. */
export function openLightbox(list, index, button) {
  viewer ??= build()
  viewer.open(list, index, button)
}
