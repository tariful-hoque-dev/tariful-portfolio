import { about } from '../data/profile.js'
import { builds, featured, moreWork } from '../data/projects.js'
import { skillGroups } from '../data/skills.js'
import { techIcons } from '../data/tech-icons.js'
import { $, html, icon, mount } from '../lib/dom.js'

// The first screen: an index of the work. Everything here is a short view of
// the same data the full sections below use.

const work = [...builds, featured].sort((a, b) => a.index.localeCompare(b.index))
const PICKS = 3

const category = (p) => p.kicker.split(' · ')[0]
const liveLink = (p) => p.links[0]

const shortTags = (p, n) => html`
  <ul class="tag-list">
    ${p.tags.slice(0, n).map((t) => html`<li class="tag">${t}</li>`)}
    ${p.tags.length > n ? html`<li class="tag tag--more" title="${p.tags.slice(n).join(', ')}">+${p.tags.length - n}</li>` : ''}
  </ul>`

const pick = (p, i) => html`
  <li class="pick box" data-reveal style="--i:${i}" data-glow>
    <p class="pick__top"><span>${p.index}</span>${icon('plus')}</p>
    <p class="pick__cat">// ${category(p)}</p>
    <h3 class="pick__title"><a href="#project-${p.id}">${p.shortTitle || p.title}</a></h3>
    <p class="pick__text">${p.summary}</p>
    <img class="pick__shot" src="${p.image.src}" alt="${p.image.alt}" width="${p.image.width}" height="${p.image.height}" decoding="async" />
    <div class="pick__foot">
      ${shortTags(p, 3)}
      <a class="go" href="${liveLink(p).href}" target="_blank" rel="noopener noreferrer" aria-label="${liveLink(p).label}: ${p.title} (opens in a new tab)">${icon('arrow-up-right')}</a>
    </div>
  </li>`

/** Selected projects: the first three, as cards. */
export function renderPicks(el) {
  mount(el, work.slice(0, PICKS).map(pick))
}

const caseRow = (p, i) => html`
  <li class="case-row" data-reveal style="--i:${i}" data-glow>
    <span class="case-row__no">${p.index}</span>
    <img class="case-row__shot" src="${p.image.src}" alt="${p.image.alt}" width="${p.image.width}" height="${p.image.height}" loading="lazy" decoding="async" />
    <div class="case-row__body">
      <h3 class="case-row__title"><a href="#project-${p.id}">${p.shortTitle || p.title}<span> – ${category(p)}</span></a></h3>
      <p class="case-row__text">${p.summary || p.lede}</p>
      ${shortTags(p, 3)}
    </div>
    <dl class="case-row__facts">
      ${p.highlights.map((h) => html`<div><dt>${h.label}</dt><dd>${h.value}</dd></div>`)}
    </dl>
    <a class="go go--box" href="${liveLink(p).href}" target="_blank" rel="noopener noreferrer" aria-label="${liveLink(p).label}: ${p.title} (opens in a new tab)">${icon('arrow-up-right')}</a>
  </li>`

/** Case studies: the other four products, as rows. */
export function renderCaseRows(el) {
  mount(el, work.slice(PICKS).map(caseRow))
}

// One tick per skill, so the bar is a count and not a claim about level.
const skillTicks = (g) => html`
  <li>
    <a href="#skills-${g.id}">
      <span>${g.title}</span><b>${g.skills.length}<span class="sr-only"> skills</span></b>
      <i class="ticks" style="--n:${g.skills.length}" aria-hidden="true"></i>
    </a>
  </li>`

export function renderSkillIndex(el) {
  mount(el, skillGroups.map(skillTicks))
  const total = skillGroups.reduce((n, g) => n + g.skills.length, 0)
  el.insertAdjacentHTML('afterend', html`<p class="trio__note">${total} skills. One tick is one skill, each with its evidence.</p>`.value)
}

/** The owner's own list of core interests, each pointing at the work behind it. */
const SERVICE_TARGETS = {
  'AI-driven full-stack development': '#projects',
  'Machine Learning & Artificial Intelligence': '#project-air-quality',
  'Data analysis & data-driven solutions': '#skills-data',
  'Explainable AI (XAI)': '#about',
  'RAG and LLM applications': '#project-jachai',
  'AI security and software testing': '#experience',
  'UI/UX design': '#skills-design',
}

export function renderServices(el) {
  mount(
    el,
    about.focus.map((f) => html`<li><a href="${SERVICE_TARGETS[f] || '#projects'}"><span>${f}</span>${icon('arrow-up-right')}</a></li>`),
  )
}

const TOOLS = ['VS Code', 'Git & GitHub', 'GitHub Actions CI', 'Docker', 'Vercel', 'Netlify', 'Figma', 'Postman', 'Playwright', 'k6 load testing', 'OWASP ZAP', 'Claude Code', 'Google AI Studio', 'Jupyter', 'Chrome DevTools']
const known = new Set(skillGroups.flatMap((g) => g.skills.map((s) => s.name)))

export function renderTools(el) {
  mount(el, TOOLS.filter((t) => known.has(t)).map((t) => html`<li>${t}</li>`))
}

export function renderTechStack(el) {
  mount(
    el,
    techIcons.map(
      (t) => html`
        <li${t.color === 'mono' ? '' : html` style="--ink:${t.color}"`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t.path}"/></svg><span>${t.name}</span>
        </li>`,
    ),
  )
}

/** Log lines with the visitor's own clock. */
export function initSyslog() {
  const log = $('[data-syslog]')
  if (!log) return
  const skills = skillGroups.reduce((n, g) => n + g.skills.length, 0)
  $('[data-syslog-loaded]', log).textContent = `${work.length + moreWork.length} projects, ${skills} skills loaded`
  const now = Date.now()
  log.querySelectorAll('time').forEach((t, i) => {
    t.textContent = `[${new Date(now + i * 1000).toLocaleTimeString('en-GB')}] `
  })
}
