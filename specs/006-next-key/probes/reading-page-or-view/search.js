// Loaded by the probe on top of a version: the search swaps the list alone and stays in the field.
const status = Object.assign(document.createElement('p'), { role: 'status' })
if (window.STATUS) document.querySelector('header').append(status)
document.querySelector('search form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const url = `index.html?${new URLSearchParams(new FormData(event.target))}`
  const next = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html')
  history.pushState(null, '', url)
  document.querySelector('main ul').replaceWith(next.querySelector('main ul'))
  status.textContent = next.querySelector('main [data-count]').textContent
})
