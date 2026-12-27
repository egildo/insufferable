// Version two, with only what the table showed to be missing.
history.scrollRestoration = 'manual'
let shown = location.pathname + location.search

async function show(y) {
  const next = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html')
  document.querySelector('main').replaceWith(next.querySelector('main'))
  document.title = next.title
  shown = location.pathname + location.search
  const heading = document.querySelector('main h1')
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
  scrollTo(0, y)
}

const remember = () => history.replaceState({ y: scrollY }, '')

addEventListener('click', (event) => {
  const link = event.target.closest('a[href]')
  if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download') || link.hash) return
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  remember()
  history.pushState({ y: 0 }, '', link.href)
  show(0)
})

addEventListener('popstate', () => {
  if (location.pathname + location.search !== shown) show(history.state?.y ?? 0)
})
addEventListener('scrollend', remember)
addEventListener('pagehide', remember)
if (history.state) scrollTo(0, history.state.y)
