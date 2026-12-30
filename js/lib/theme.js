import { $ } from './dom.js'

const KEY = 'portfolio-theme'
const root = document.documentElement

export const isLight = () => root.dataset.theme === 'light'

/**
 * Dark/light switch in the header. The saved theme is already on <html>
 * before the first paint (see the script in index.html); dark is the default.
 */
export function initTheme() {
  const btn = $('[data-theme-toggle]')
  if (!btn) return

  const apply = (theme) => {
    root.dataset.theme = theme
    btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`)
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#04060b' : '#f4f7fb'
  }
  apply(isLight() ? 'light' : 'dark')

  btn.addEventListener('click', () => {
    const next = isLight() ? 'dark' : 'light'
    apply(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // storage blocked: the choice lasts until the page is reloaded
    }
  })
}
