import { builds, featured, moreWork } from '../data/projects.js'
import { html, icon, iconLink, mount } from '../lib/dom.js'

const browserFrame = (p) => {
  const live = p.links.find((l) => l.icon === 'arrow-up-right')
  return html`
    <a class="file__media" href="${live.href}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"
      data-cursor="Open" data-tilt>
      <span class="file__urlbar"><span class="terminal__dots"><i></i><i></i><i></i></span><span class="file__url">${p.url}</span></span>
      <img src="${p.image.src}" alt="${p.image.alt}" width="${p.image.width}" height="${p.image.height}"
        loading="lazy" decoding="async" />
    </a>`
}

/** One project as a case file. Wide files put the screenshot beside the text. */
const build = (p, wide = false) => html`
  <article class="file box ${wide ? 'file--wide' : ''}" id="project-${p.id}" data-reveal data-glow>
    <p class="file__bar"><span class="file__index">${p.index}</span><span class="file__kicker">${p.kicker}</span></p>
    ${browserFrame(p)}
    <div class="file__body">
      <h3 class="file__title">${p.title}</h3>
      <p class="file__summary">${p.summary}</p>
      <ul class="check-list">${p.features.map((f) => html`<li>${f}</li>`)}</ul>
      <ul class="tag-list">${p.tags.map((t) => html`<li class="tag">${t}</li>`)}</ul>
      <div class="link-row">${p.links.map((l, li) => iconLink(l, li === 0 ? 'link-chip link-chip--accent' : 'link-chip'))}</div>
    </div>
  </article>`

const before = builds.filter((p) => p.index < featured.index)
const after = builds.filter((p) => p.index > featured.index)

/** Projects above the featured case study. */
export function renderBuilds(el) {
  mount(el, before.map((p, i) => build(p, i === before.length - 1 && i % 2 === 0)))
}

/** Projects below it. */
export function renderBuildsRest(el) {
  mount(el, after.map((p) => build(p)))
}

// ------------------------------------------------------------ smaller work

function terminal(lines, title, cls = '') {
  return html`
  <div class="terminal ${cls}" aria-hidden="true">
    <div class="terminal__bar"><span class="terminal__dots"><i></i><i></i><i></i></span><span>${title}</span></div>
    <pre class="terminal__body">${lines.map(
      (l, i) =>
        html`<span class="terminal__line" style="--i:${i}">${l || ' '}${i === lines.length - 1 ? html`<span class="terminal__caret"></span>` : ''}</span>`,
    )}</pre>
  </div>`
}

const flow = (steps) => html`
  <ol class="flow" aria-label="Workflow">
    ${steps.map((s, i) => html`<li class="flow__step" style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span>${s}</li>`)}
  </ol>`

const mini = (p) => html`
  <article class="mini box" id="project-${p.id}" data-reveal data-glow>
    <div class="mini__visual">${p.visual === 'terminal' ? terminal(p.terminal, p.terminalTitle) : flow(p.flow)}</div>
    <div class="mini__body">
      <p class="mini__kicker">${icon(p.visual === 'terminal' ? 'terminal' : 'play')}${p.kicker}</p>
      <h3 class="mini__title">${p.title}</h3>
      <p class="mini__summary">${p.summary}</p>
      <ul class="tag-list">${p.tags.map((t) => html`<li class="tag">${t}</li>`)}</ul>
      <div class="link-row">${p.links.map((l) => iconLink(l))}</div>
    </div>
  </article>`

export function renderMoreWork(el) {
  mount(
    el,
    html`
      <div class="more-work__head" data-reveal>
        <p class="card-label">More work</p>
        <p class="more-work__note">Earlier and smaller projects that show range.</p>
      </div>
      <div class="more-work__grid">${moreWork.map(mini)}</div>`,
  )
}
