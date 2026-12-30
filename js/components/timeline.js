import { education } from '../data/education.js'
import { experience } from '../data/experience.js'
import { html, icon, iconLink, mount } from '../lib/dom.js'

const tagList = (tags) => (tags.length ? html`<ul class="tag-list">${tags.map((t) => html`<li class="tag">${t}</li>`)}</ul>` : '')

const stats = (items) => html`
  <ul class="tl-stats">${items.map((s) => html`<li><b>${s.value}</b><span>${s.label}</span></li>`)}</ul>`

const portal = (p) => html`
  <a class="tl-portal" href="${p.href}" target="_blank" rel="noopener noreferrer" data-glow data-cursor="Open">
    <span>
      <span class="tl-portal__kicker">${p.kicker}</span>
      <span class="tl-portal__title">${p.title}</span>
      <span class="tl-portal__text">${p.text}</span>
    </span>
    <span class="tl-portal__url">${p.url}${icon('arrow-up-right')}</span>
    <span class="sr-only"> (opens in a new tab)</span>
  </a>`

const area = (a, i) => html`
  <li class="role role--area" style="--i:${i}" data-glow>
    <p class="role__org">${icon(a.icon)}${a.title}</p>
    <ul class="check-list">${a.points.map((p) => html`<li>${p}</li>`)}</ul>
  </li>`

const workCard = (w, i) => {
  const inner = html`
    <span class="role__code">${w.code}</span>
    <span class="role__org">${w.title}</span>
    <span class="role__text">${w.text}</span>`
  return html`<li class="role role--work" style="--i:${i}" data-glow>${
    w.href
      ? html`<a class="role__inner" href="${w.href}" target="_blank" rel="noopener noreferrer">${inner}<span class="sr-only"> (opens in a new tab)</span></a>`
      : html`<div class="role__inner">${inner}</div>`
  }</li>`
}

const entry = (e) => html`
  <li class="tl-item ${e.current ? 'tl-item--now' : ''}" data-reveal>
    <div class="tl-item__meta">
      <span class="tl-item__period">${e.period}</span>
      <span class="tl-item__type">${e.type}</span>
      ${e.current ? html`<span class="now-badge"><i aria-hidden="true"></i>Current role</span>` : ''}
    </div>
    <span class="tl-item__node" aria-hidden="true"></span>
    <div class="tl-item__body">
      <h3 class="tl-item__title">${e.title}<span class="tl-item__org">${e.org}</span></h3>
      <p class="tl-item__summary">${e.summary}</p>
      ${e.stats ? stats(e.stats) : ''}
      ${e.portal ? portal(e.portal) : ''}
      ${e.links ? html`<div class="link-row tl-links">${e.links.map((l) => iconLink(l))}</div>` : ''}
      ${e.points.length ? html`<ul class="check-list">${e.points.map((p) => html`<li>${p}</li>`)}</ul>` : ''}
      ${e.roles
        ? html`<ul class="roles">${e.roles.map(
            (r, i) => html`<li class="role" style="--i:${i}" data-glow><p class="role__org">${r.org}</p><p class="role__text">${r.text}</p></li>`,
          )}</ul>`
        : ''}
      ${e.areas
        ? html`<p class="card-label tl-sub">${e.areasTitle}</p><ul class="roles roles--areas">${e.areas.map(area)}</ul>`
        : ''}
      ${e.work
        ? html`<p class="card-label tl-sub">${e.workTitle}</p><ul class="roles roles--work">${e.work.map(workCard)}</ul>`
        : ''}
      ${tagList(e.tags)}
    </div>
  </li>`

export function renderExperience(el) {
  mount(
    el,
    html`
      <div class="timeline__rail" aria-hidden="true"><span class="timeline__progress"></span></div>
      <ol class="timeline__list">${experience.map(entry)}</ol>`,
  )
}

export function renderEducation(el) {
  mount(
    el,
    education.map(
      (e) => html`
        <li class="edu" data-reveal>
          <p class="edu__level">${e.level}</p>
          <div class="edu__main">
            <h3 class="edu__institution">${e.institution}</h3>
            <p class="edu__degree">${e.degree}<span> · ${e.place}</span></p>
            ${e.detail ? html`<p class="edu__detail">${e.detail}</p>` : ''}
          </div>
          <p class="edu__result">
            <span class="edu__result-label">${e.result.label}</span>
            <span class="edu__result-value">${e.result.value}<span> / ${e.result.scale}</span></span>
          </p>
        </li>`,
    ),
  )
}
