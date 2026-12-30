import { gallery, galleryCategories } from '../data/achievements.js'
import { $$, html, mount } from '../lib/dom.js'
import { openLightbox } from '../lib/lightbox.js'

const catLabel = Object.fromEntries(galleryCategories.map((c) => [c.id, c.label]))
const countIn = (id) => gallery.filter((g) => g.cat === id).length

/** Filterable photo wall with captions, plus a keyboard- and swipe-friendly lightbox. */
export function renderGallery(el) {
  mount(
    el,
    html`
      <div class="gallery-filter" role="group" aria-label="Filter photos by category" data-reveal>
        <button class="filter-btn" type="button" aria-pressed="true" data-cat="all">All<span>${gallery.length}</span></button>
        ${galleryCategories.map(
          (c) => html`<button class="filter-btn" type="button" aria-pressed="false" data-cat="${c.id}">${c.label}<span>${countIn(c.id)}</span></button>`,
        )}
      </div>
      <ul class="gallery-wall" data-gallery-wall aria-label="Photo gallery">
        ${gallery.map(
          (g, i) => html`
            <li class="shot ${g.h > g.w ? 'shot--tall' : ''}" data-cat="${g.cat}" style="--i:${i % 6}" data-reveal>
              <button class="shot__btn" type="button" data-index="${i}" data-cursor="View" data-glow
                aria-label="${g.caption}: ${g.text} Open photo ${i + 1} of ${gallery.length}">
                <span class="shot__media" style="--ratio:${(g.w / g.h).toFixed(3)}">
                  <img src="${g.thumb}" alt="${g.alt}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async" />
                  <span class="shot__scan" aria-hidden="true"></span>
                  <span class="shot__hud" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                </span>
                <span class="shot__caption">
                  <span class="shot__cat">${catLabel[g.cat]}</span>
                  <span class="shot__title">${g.caption}</span>
                  <span class="shot__text">${g.text}</span>
                </span>
              </button>
            </li>`,
        )}
      </ul>`,
  )

  initFilter(el)
  initLightbox($$('.shot__btn', el))
}

function initFilter(root) {
  const btns = $$('.gallery-filter .filter-btn', root)
  const shots = $$('.shot', root)
  btns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      shots.forEach((s) => {
        const show = cat === 'all' || s.dataset.cat === cat
        s.hidden = !show
        if (show) s.classList.add('is-in')
      })
    }),
  )
}

function initLightbox(buttons) {
  const item = (g) => ({ src: g.full, alt: g.alt, title: g.caption, text: g.text, meta: catLabel[g.cat] })
  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      // browse only the photos that are currently visible
      const order = buttons.filter((b) => !b.closest('.shot').hidden).map((b) => Number(b.dataset.index))
      openLightbox(order.map((i) => item(gallery[i])), order.indexOf(Number(btn.dataset.index)), btn)
    }),
  )
}
