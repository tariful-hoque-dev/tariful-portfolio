import { formatKm, formatPace, formatTime, paceOf, races, summary } from '../data/cocurricular.js'
import { $$, html, icon, mount } from '../lib/dom.js'
import { openLightbox } from '../lib/lightbox.js'

const headline = [
  { icon: 'award', value: String(summary.count), title: 'Races finished', text: 'Five certified road races in Dhaka during 2026.' },
  { icon: 'map-pin', value: summary.totalKm.toFixed(1), unit: 'km', title: 'Raced in total', text: 'Across the 7.5 km and 7.321 km race categories.' },
  { icon: 'activity', value: formatTime(summary.best.time), title: 'Best 7.5 km time', text: `${summary.best.event}, ${summary.best.when}.` },
  { icon: 'arrow-up-right', value: formatPace(summary.bestPace), unit: '/km', title: 'Best pace', text: `Down from ${formatPace(summary.firstPace)} /km at my first race in ${summary.dated[0].when.slice(3)}.` },
]

const viewerItems = races.map((r) => ({
  src: `assets/img/certificates/${r.id}.webp`,
  alt: `Race certificate for Tariful Hoque: ${r.event}, ${formatKm(r.km)}, finishing time ${formatTime(r.time)}`,
  title: r.event,
  text: `${formatKm(r.km)} in ${formatTime(r.time)} · ${r.result}`,
  meta: `Certificate · ${r.when}`,
}))

const trendRow = (race, i) => {
  const pace = paceOf(race)
  // bars start at 5:00 /km so the differences stay visible
  const width = ((pace - 300) / (summary.firstPace - 300)) * 100
  return html`
    <li class="pace-row" style="--w:${width.toFixed(1)}%;--i:${i}">
      <span class="pace-row__when">${race.when}</span>
      <span class="pace-row__track" aria-hidden="true"><span class="pace-row__bar"></span></span>
      <span class="pace-row__value">${formatPace(pace)}<small> /km</small></span>
    </li>`
}

const certificate = (r, i) => html`
  <li class="cert ${i < 2 ? 'cert--wide' : ''}" data-reveal style="--i:${i}">
    <button class="shot__btn cert__btn" type="button" data-cert="${i}" data-cursor="View" data-glow
      aria-label="Open the certificate for ${r.event}, ${r.when}">
      <span class="shot__media cert__media">
        <img src="assets/img/certificates/${r.id}-thumb.webp" alt="Certificate for ${r.event}" width="${r.w}" height="${r.h}" loading="lazy" decoding="async" />
        <span class="shot__scan" aria-hidden="true"></span>
        <span class="shot__hud" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </span>
      <span class="cert__body">
        <span class="cert__when">${r.when}<span> · ${r.place}</span></span>
        <span class="cert__title">${r.event}</span>
        <span class="cert__stats">
          <span><b>${formatKm(r.km)}</b><small>Category</small></span>
          <span><b>${formatTime(r.time)}</b><small>Finish time</small></span>
          <span><b>${formatPace(paceOf(r))}</b><small>Pace /km</small></span>
        </span>
      </span>
    </button>
  </li>`

export function renderCocurricular(el) {
  mount(
    el,
    html`
      <ul class="milestones run-milestones">
        ${headline.map(
          (m, i) => html`
            <li class="milestone" data-reveal style="--i:${i}" data-glow>
              <span class="milestone__icon">${icon(m.icon)}</span>
              <p class="milestone__value">${m.value}${m.unit ? html`<small class="run-unit"> ${m.unit}</small>` : ''}</p>
              <h3 class="milestone__title">${m.title}</h3>
              <p class="milestone__text">${m.text}</p>
            </li>`,
        )}
      </ul>

      <div class="achv-block" data-reveal>
        <p class="card-label">Pace, race by race</p>
        <ol class="pace-list">${summary.dated.map(trendRow)}</ol>
        <p class="pace-note">A shorter bar means a faster pace.</p>
      </div>

      <div class="achv-block">
        <p class="card-label" data-reveal>Race certificates</p>
        <ul class="cert-grid">${races.map(certificate)}</ul>
      </div>`,
  )

  $$('[data-cert]', el).forEach((btn) =>
    btn.addEventListener('click', () => openLightbox(viewerItems, Number(btn.dataset.cert), btn)),
  )
}
