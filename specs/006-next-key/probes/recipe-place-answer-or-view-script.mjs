// Swaps <main> on the Navigation API, and repairs only what recipe-place-answer-or-view-swap.mjs shows to be needed.
// Without the API nothing happens here and every link loads its page.
const dress = (d) => d.documentElement.lang + [...d.querySelectorAll('script, style, link[rel=stylesheet]')].map((e) => e.outerHTML)
const mine = dress(document)
let leaving

window.navigation?.addEventListener('navigate', (event) => {
  if (leaving || !event.canIntercept || event.hashChange || event.sourceElement?.hasAttribute('download') || event.formData || event.navigationType === 'reload') return
  if (event.navigationType === 'push') navigation.updateCurrentEntry({ state: { followed: event.destination.url } })
  let page
  const get = () => (page ??= load(event))
  // Where the navigation can be cancelled, ask before the address changes.
  event.intercept({ precommitHandler: event.cancelable ? get : undefined, handler: async () => show(event, await get()) })
})

// Another language, stylesheet or script, a page that is not one of ours, or no answer: the browser loads it.
async function load(event) {
  try {
    const answer = await fetch(event.destination.url, { signal: event.signal })
    const next = new DOMParser().parseFromString(await answer.text(), 'text/html')
    if (dress(next) === mine) return next
  } catch (error) {
    if (event.signal.aborted) throw error
  }
  leaving = true
  if (event.navigationType === 'traverse') location.reload()
  else location.assign(event.destination.url)
}

async function show(event, next) {
  if (!next) return
  document.title = next.title
  document.querySelector('nav[aria-label=Menu]').replaceWith(next.querySelector('nav[aria-label=Menu]'))
  document.querySelector('main').replaceWith(next.querySelector('main'))
  const followed = navigation.currentEntry.getState()?.followed
  const link = event.navigationType === 'traverse' && [...document.querySelectorAll('main a[href]')].find((a) => a.href === followed)
  const target = link || document.querySelector('main h1')
  if (!link) target.tabIndex = -1
  // After the browser's own scroll, which a focus moved earlier can spoil. It runs only if this navigation was not overtaken.
  navigation.transition.finished.then(() => target.focus({ preventScroll: !link }), () => {})
}
