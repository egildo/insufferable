// The probe sets window.VERSION before any script runs. Without it the pages are plain documents.
const version = window.VERSION

const load = async (url) => new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html')
const swap = async (url) => document.querySelector('main').replaceWith((await load(url)).querySelector('main'))

// Version two: swap and push, nothing else.
if (version === 'push') addEventListener('click', (event) => {
  const link = event.target.closest('a[href]')
  if (!link) return
  event.preventDefault()
  history.pushState(null, '', link.href)
  swap(link.href)
})

// Version three: the same swap through the Navigation API, nothing else.
if (version === 'intercept') window.navigation?.addEventListener('navigate', (event) => {
  if (!event.canIntercept || event.hashChange || event.downloadRequest !== null) return
  event.intercept({ handler: () => swap(event.destination.url) })
})

if (version === 'repaired') await import('./repaired.js')
