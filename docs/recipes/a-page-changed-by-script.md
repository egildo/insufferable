# Changing pages without loading them

*The address changed and Back broke. Also searched as: client-side routing, single-page app, focus on route change.*

**A plain page load does all of it. A script that swaps pages owes what the browser gave free: the address, the title, the focus, the scroll, Back, and links that open in new tabs.**

## Which way

| You have | Write |
| --- | --- |
| Pages, and nothing that must live through a click | [Links](./link-tab-or-radio.md), and no script |
| Something a load would end: a sound playing, a drawing half made | [The router below](#what-a-script-adds) |
| A framework's router | Your framework's, after [these questions](#questions-for-a-frameworks-router) |
| A last choice to remember, such as a tab | [Writing after the `#`](#something-that-only-remembers) |

## The HTML

Every address answers with a whole page. This is `/pantry`.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pantry · Notebook</title>
<nav aria-label="Notebook">
  <a href="/pantry" aria-current="page">Pantry</a>
  <a href="/recipes">Recipes</a>
</nav>
<main>
  <h1 tabindex="-1">Pantry</h1>
  <p>Damson jam, three jars</p>
</main>
```

With no script the links load pages, and nothing is owed. `tabindex="-1"` lets the script give the heading the focus.

## What a script adds

Add this to every page. It uses the [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API), which hands your script each link and each press of Back. A browser without it loads pages as before.

```html
<script type="module">
  window.navigation?.addEventListener('navigate', (event) => {
    if (!event.canIntercept || event.hashChange || event.formData || event.sourceElement?.hasAttribute('download') || (event.destination.sameDocument && event.navigationType !== 'traverse') || event.navigationType === 'reload') return
    const left = navigation.currentEntry
    const back = event.navigationType === 'traverse' && event.destination.index < left.index
    event.intercept({
      async handler() {
        let page
        try {
          const response = await fetch(event.destination.url)
          if (!response.redirected) page = new DOMParser().parseFromString(await response.text(), 'text/html')
        } catch {}
        if (event.signal.aborted) return
        if (!page?.querySelector('nav') || !page.querySelector('main')) return location.reload()
        document.title = page.title
        for (const part of ['nav', 'main']) document.querySelector(part).replaceWith(page.querySelector(part))
        const followed = back && [...document.links].find((link) => link.href === left.url)
        ;(followed || document.querySelector('h1')).focus({ preventScroll: true })
      }
    })
  })
</script>
```

The browser keeps the address and Back, and puts the scroll where it was or at the top. The rest is yours.

| In the script | Why it is there |
| --- | --- |
| The first `return` | `#` links, forms sent with POST, links with `download` and addresses your scripts write with `history.pushState` or `replaceState` stay the browser's. A form sent with GET is swapped, like a link. A reload is the browser's too, or the one the script asks for would come back to the script, again and again |
| `signal.aborted` | A newer click has taken over. Without this, a late answer to the first replaces the newer page |
| `location.reload()` | No answer, a redirect, or a page with no `nav` or no `main`: the browser loads the address itself |
| `document.title` | It would name the page you left |
| `nav` replaced | It carries the mark of the current page |
| `followed`, and `h1` | Going on to a page, the focus goes to its heading. Going Back, to the link you had followed |

A link opened in a new tab never reaches the script. The router swaps `nav`, `main` and the title only, so every page needs the same styles and scripts, and a script inside the new `main` does not run.

Nothing tells a screen reader that the page has changed, except the heading that takes the focus. [Gatsby's user testing](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing) found a heading best for screen reader users. What it recommends in the end is more work: a small skip link that takes the focus, and a live region that names the page.

### Something that only remembers

To keep the last tab chosen, write it after the `#` with `location.replace`. It adds no step for Back. `location.hash = …` adds one at each choice, so Back walks through the tabs.

```html
<button type="button" value="variety">By variety</button>
<button type="button" value="date">By date</button>
<p id="shown"></p>
<script>
{
  const show = () => {
    const name = location.hash === '#date' ? 'date' : 'variety'
    document.getElementById('shown').textContent = `Showing: ${name}`
  }
  for (const button of document.querySelectorAll('button[value]')) button.addEventListener('click', () => location.replace(`#${button.value}`))
  addEventListener('hashchange', show)
  show()
}
</script>
```

Draw your tabs in `show`. A copied address, or a reload, then opens on the same one. The [server never sees](https://www.rfc-editor.org/rfc/rfc3986#section-3.5) what follows the `#`.

### Questions for a framework's router

| Ask | To see the answer |
| --- | --- |
| Is every address a page? | Reload on the third page. Open its address in a new window |
| Do new tabs work? | Ctrl or ⌘ with a click on a link |
| Does the title change? | Read the browser's tab |
| Where does the focus go? | Follow a link by keyboard, then type `document.activeElement` in the console |
| Does Back keep your place? | Scroll down, follow a link, press Back |
| Does the newest click win? | Slow the network in the developer tools. Click two links quickly |
| What if it fails? | Go offline in the developer tools. Click a link |
| Do choices fill up Back? | Change tab three times. Press Back once |

## What the server does

| Asked for | Answer |
| --- | --- |
| Any address in a link | The whole page, with its own title, the `nav` with its mark and one `h1` in `main` |

## The mistake

```html wrong
<a href="/recipes">Recipes</a>
<main>Damson jam</main>
<script>
document.querySelector('a').addEventListener('click', async (event) => {
  event.preventDefault()
  const text = await (await fetch(event.target.href)).text()
  const page = new DOMParser().parseFromString(text, 'text/html')
  document.querySelector('main').replaceWith(page.querySelector('main'))
})
</script>
```

The new words arrive, and the address and the title stay. A reload shows the old page, Back leaves for wherever you were before, and Ctrl or ⌘ with a click opens no new tab.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, on a server of the check's own, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, an installed browser, a phone and its Back gesture, a real slow network |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/a-page-changed-by-script.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [link](../../src/components/link.md) draws these links, the current one heavier. The router is your own.
