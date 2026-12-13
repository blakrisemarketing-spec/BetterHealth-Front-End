import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'
import { whenAppReady } from './lib/app-ready.js'

// A lazy page chunk failed to load. After a redeploy that usually means this tab
// holds HTML pointing at chunk hashes that no longer exist, and a reload fetches
// fresh HTML that points at the new ones. Reload at most once per session so a
// chunk that is genuinely broken can't loop the page; after that the error
// reaches RouteErrorBoundary, which shows a Reload button. Skipped when the
// browser says it is offline, since a reload then just swaps our message for
// the browser's own offline page. The event is not preventDefault()ed, so the
// error still propagates to the boundary if the reload doesn't happen.
const PRELOAD_RELOAD_KEY = 'bh:chunk-reload'
window.addEventListener('vite:preloadError', () => {
  if (navigator.onLine === false) return
  try {
    if (sessionStorage.getItem(PRELOAD_RELOAD_KEY)) return
    sessionStorage.setItem(PRELOAD_RELOAD_KEY, '1')
  } catch {
    // sessionStorage blocked (private mode, storage disabled): without the
    // guard a reload could loop, so leave recovery to the boundary.
    return
  }
  window.location.reload()
})

// See src/lib/app-ready.js. The 15 s cap is a backstop for a page that never
// reports ready; until the swap, the pre-rendered page and its links still work.
const heroAnimations = (el) => {
  const hero = el.querySelector('[data-prerender-hero]')
  return hero && typeof hero.getAnimations === 'function' ? hero.getAnimations({ subtree: true }) : []
}

const root = document.getElementById('root')
let container = root
if (root.firstElementChild) {
  container = document.createElement('div')
  container.id = 'root'
  const show = () => {
    if (!root.isConnected) return
    const before = heroAnimations(root).map((a) => [a.animationName, a.currentTime])
    root.replaceWith(container)
    // The app's headline shows at once, font or not (see index.html).
    document.documentElement.classList.remove('hero-font-wait')
    // CSS animations in the new copy start from zero. Give each the progress of
    // its twin in the static hero (the homepage's floating labels and sky), in
    // the same frame, so nothing jumps. Only when both copies match exactly.
    const after = heroAnimations(container)
    if (after.length !== before.length) return
    if (after.some((a, i) => a.animationName !== before[i][0])) return
    after.forEach((a, i) => {
      if (before[i][1] != null) a.currentTime = before[i][1]
    })
  }
  whenAppReady(show)
  setTimeout(show, 15000)
}

createRoot(container).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
