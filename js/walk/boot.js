import { createUI } from './ui.js'

// Loads the 3D scene only when this device can show it. Anything else gets the
// same walk as readable cards with links to the real sections.

const ui = createUI()

function webglAvailable() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

if (!webglAvailable() || new URLSearchParams(location.search).has('cards')) ui.fatal()
else import('./app.js').then(({ launch }) => launch(ui)).catch(() => ui.fatal())
