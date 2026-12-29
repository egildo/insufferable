# A place, an answer or a view

Three people want the pantry. “Look at the pantry”, says one, and sends a link. “Put the pantry in the export”, says another, and presses a button. “Show me the jars by date”, says the third, who is in the pantry already. The words may stand in the same strip at the top of the page. Ask three questions, in this order.

| Ask | If yes, it is | Write |
| --- | --- | --- |
| Must someone who opens this address afresh see this? | a place | a page, and a link to it |
| Must the server be told? | an answer | a field in a form |
| Is it all here already, and may a reload forget it? | a view | headings, one under the other. Tabs only if they get in each other's way |

Each keeps different promises.

| | A link | A radio button | A tab |
| --- | --- | --- | --- |
| Opens in a new tab | yes | no | no |
| Back | the page before, its title and its scroll | after sending: the form, with the choice made | leaves the page |
| Reload | the same page | Firefox keeps an unsent choice, the others drop it | the first tab again |
| Title | the page's own | the answered page's | does not change |
| The form sends | nothing | the choice | nothing |
| Without script | works | works | every panel shows, and the buttons do nothing |

All observed, with the kit's tabs.

**The near misses.**

- **List or Grid** looks like two tabs. But tabs need two passages, and this is one passage drawn two ways. With tabs there were two copies of the list, and a jar ticked in List was not ticked in Grid. Use radio buttons and one list, as [below](#with-the-kit-tabs-and-an-address-that-remembers). For the choice among fields see [Which of these?](./which-of-these.md).
- **Tabs that stand in for a field.** They look the same and send nothing.
- **A menu of commands** does things to what is here, and leads nowhere: see [What else can I do with this?](./what-else.md).
- **The section a link pointed at.** CSS can find it with `:target`. That says where the person was sent, and stays true after they scroll away. Do not draw it as “you are here”.

## The document

This page needs no kit. Its two views of the same jars are simply left on the page. A server, or a build, must answer each address in it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pantry · Notebook of preserves</title>
<style>
  nav [aria-current] { color: inherit; font-weight: bold; text-decoration: none }
</style>

<nav aria-label="Notebook">
  <ul>
    <li><a href="/recipes">Recipes</a></li>
    <li><a href="/pantry" aria-current="page">Pantry</a></li>
  </ul>
</nav>

<main>
  <h1>Pantry</h1>
  <form action="/pantry">
    <p><label for="q">Find a jar</label> <input id="q" name="q" type="search"> <button>Find</button></p>
  </form>

  <h2>By variety</h2>
  <ul>
    <li>Damson jam, three jars</li>
    <li>Quince paste, two tins</li>
  </ul>
  <h2>By date</h2>
  <ul>
    <li>2 September, damson jam</li>
    <li>9 November, quince paste</li>
  </ul>

  <h2>Export the notebook</h2>
  <form action="/export">
    <fieldset>
      <legend>Include in the export</legend>
      <label><input type="radio" name="part" value="recipes" checked> Recipes</label>
      <label><input type="radio" name="part" value="pantry"> Pantry</label>
    </fieldset>
    <p><button>Export</button></p>
  </form>
</main>
```

**A search makes a place.** A form without a `method` puts its answer in the address: `/pantry?q=quince`. The results can then be sent, reloaded and returned to. The server has three things to write: the words back into the field, the number of results on the page, and a title such as “2 jars for quince · Pantry”. If sending the form changes something, use `method="post"`.

**The mark of the current page** is `aria-current="page"`, on the link, which keeps its address. In a series of steps it is `aria-current="step"`. ARIA [describes these values](https://www.w3.org/TR/wai-aria-1.2/#aria-current) and advises one mark in each set (read). So a page may have several: one in the menu, one in the trail, one among the page numbers. Draw every one, with something more than colour. Without the line of CSS above, a browser shows no difference.

**Two `nav`s need two names**, such as “Notebook” and “Jar list pages”. This is [advice](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/#aria_lh_step3) (read). Leave out the word “navigation”: the element says it.

## With the kit: tabs, and an address that remembers

Use tabs when the two lists are long, and nobody needs both. Whether a passage may be hidden at all is decided in [Show me all of it](./all-or-one-part.md). In the page above, link the kit, put this in place of the two lists, and replace the line of CSS with [the kit's version](#where-am-i-and-is-there-more). The paths are [yours to set](./README.md#copying-the-code).

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">
<script type="module" src="/node_modules/insufferable/dist/components/tabs.js"></script>

<h2>Jars on the shelf</h2>
<insufferable-tabs id="order" aria-label="Order of the jars">
  <button type="button" value="variety" aria-controls="by-variety">By variety</button>
  <button type="button" value="date" aria-controls="by-date">By date</button>
</insufferable-tabs>
<section id="by-variety">
  <h3>Jars by variety</h3>
  <ul>
    <li>Damson jam, three jars</li>
    <li>Quince paste, two tins</li>
  </ul>
</section>
<section id="by-date">
  <h3>Jars by date</h3>
  <ul>
    <li>2 September, damson jam</li>
    <li>9 November, quince paste</li>
  </ul>
</section>
```

The kit writes the roles, names each panel after its tab and hides the panel that is not in front. `type="button"` matters inside a form. Without it, a tab pressed before the script arrives sends the form, and afterwards it [does nothing at all](./README.md#a-button-says-what-it-is) (observed).

**May tabs have an address?** Yes, if it only remembers. It is still a view: no new tab opens, the title stays, and a server cannot send the right panel first.

```html
<script type="module">
  const tabs = document.getElementById('order')
  const usable = (tab) => !tab.disabled && tab.ariaDisabled !== 'true'
  const address = (tab) => `#order=${encodeURIComponent(tab.value)}`
  const follow = () => {
    const named = [...tabs.children].find((tab) => usable(tab) && location.hash === address(tab))
    if (named) for (const tab of tabs.children) tab.setAttribute('aria-selected', tab === named)
  }
  tabs.addEventListener('command', (event) => {
    if (!event.defaultPrevented && event.command === '--select' && usable(event.source)) location.replace(new URL(address(event.source), location))
  })
  addEventListener('hashchange', follow)
  follow()

  // Until the kit leaves these to the browser: Alt or Cmd with Left is Back.
  tabs.addEventListener('keydown', (event) => {
    if (/^(Arrow|Home|End)/.test(event.key) && (event.altKey || event.ctrlKey || event.metaKey)) event.stopPropagation()
  }, true)
</script>
```

`location.replace` changes the address [without adding a step for Back](./README.md#writing-the-address). That suits tabs, because each arrow key chooses one. Assigning `location.hash` adds a step for every tab passed, and Back then leaves the keyboard on a tab that is no longer selected (observed). The lines ask `defaultPrevented` because an app may [cancel the command](../../../src/components/tabs.md#sends) to refuse a tab. Without that question they opened the refused tab (observed).

| She does | It happens |
| --- | --- |
| Tab, then Right | By date is selected and shown. The address ends in `#order=date`. The keyboard stays on the tab |
| Presses Back | She leaves the page, however many tabs she tried |
| Returns, reloads, or opens the copied address | By date is in front |
| Pastes `#order=variety` in the same window | By variety comes forward. It is a step of its own, which Back undoes |
| Follows a link to another part of the page | The tab stays. If that part is behind the other tab, nothing shows. A reload then forgets the tab, since the address names the other part |
| Searches, or turns to page 2 | By variety is in front again. The new address has no `#order` |

**The last row is where this ends.** If the order must survive a search, it is part of the question. Put it in the form and let the server answer `?q=quince&order=date`: it was a place. The same holds if somebody needs By date in a new tab, or if the server must fetch it. Write links in a `nav`. The kit has no drawing of those as tabs.

**Four limits.** The address holds one choice, so only one strip on a page can remember. The script that [follows a link into a panel](./all-or-one-part.md#when-it-must-be-a-panel) does not go with this one: the passage shows, but `#order=date` takes the place of its address (observed). Give a strip one of the two, or let the app join them in one listener. Before the script arrives both lists show, and then one goes. An address that is the `id` of a panel would also ask the browser to scroll there (reasoned).

**The last lines mend the kit.** Without them, a tab takes Alt+Left or Cmd+Left for a plain Left. It cancels the key and chooses another tab. In WebKit, where Playwright has the shortcut, Cmd+Left then stayed on the page, and with these lines it went back (observed). Use them with any tabs, remembered or not.

**List or Grid** needs no script. The [segmented control](../../../src/components/segmented.md) is a group of radio buttons. Keep it outside any form, or the choice is sent.

```html
<style>
  :root:has([name=draw][value=grid]:checked) #jars { display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)) }
</style>
<fieldset class="segmented">
  <legend>Draw the jars as</legend>
  <label><input type="radio" name="draw" value="list" checked> List</label>
  <label><input type="radio" name="draw" value="grid"> Grid</label>
</fieldset>
<ul id="jars">
  <li>Damson jam, three jars</li>
  <li>Quince paste, two tins</li>
</ul>
```

## Where am I, and is there more?

**The kit draws the current link**, in the text colour, heavier, on a thicker line; the [breadcrumb](../../../src/components/breadcrumb.md) and the [pagination](../../../src/components/pagination.md) draw theirs. Take out the broad rule of the first page, which beats the kit's own and repaints the page numbers. A menu that wants no lines names its `nav`:

```css
nav[aria-label=Notebook] a { text-decoration: none }
```

**The last link of a trail** has the page's own address. The published example has `href="#"`, which jumps to the top and changes the address.

```html
<nav aria-label="Breadcrumb">
  <ol class="breadcrumb">
    <li><a href="/">Notebook</a></li>
    <li><a href="/pantry" aria-current="page">Pantry</a></li>
  </ol>
</nav>
```

**The page before the first.** The published pagination marks its previous link as disabled and leaves the `href`. Click, Enter and modified click all followed it. ARIA in HTML [advises removing the `href`](https://www.w3.org/TR/html-aria/#el-a), and [shows](https://www.w3.org/TR/html-aria/#example-communicate-a-disabled-link-with-aria) the rest of the answer (read).

```html
<nav aria-label="Jar list pages">
  <ul class="pagination">
    <li><a role="link" aria-disabled="true" aria-label="Previous page"><insufferable-icon name="chevron-left"></insufferable-icon></a></li>
    <li><a href="?page=1" aria-current="page">1</a></li>
    <li><a href="?page=2">2</a></li>
    <li><a href="?page=2" aria-label="Next page"><insufferable-icon name="chevron-right"></insufferable-icon></a></li>
  </ul>
</nav>
<script type="module" src="/node_modules/insufferable/dist/components/icon.js"></script>
```

The role is needed: without an `href`, an `a` is no longer a link and may not be named. I would keep this item in a row of numbers and leave it out everywhere else. Without it, “1” stood 42 px nearer the start, so every number shifts when page two opens, perhaps under a finger. The price is one item that listeners meet and cannot use. The keyboard skips it.

These links are for a list without a search. `?page=2` replaces everything after the question mark, so under the results for quince the server writes `?q=quince&page=2`. On a page that reads right to left, swap the two chevrons, since the kit's icons do not turn.

**A site's menu on a phone.** A few links can stay on the page and wrap. A long list may fold into a `popover`, but the browser's box must be undone where there is room. This stands in place of the first page's `nav`, not beside it.

```html
<style>
  @media (width >= 40em) {
    [popovertarget=site-menu] { display: none }
    #site-menu:not(:popover-open) { all: unset; display: block }
  }
</style>
<p><button type="button" popovertarget="site-menu">Menu</button></p>
<nav id="site-menu" popover aria-label="Notebook">
  <ul>
    <li><a href="/recipes">Recipes</a></li>
    <li><a href="/pantry" aria-current="page">Pantry</a></li>
  </ul>
</nav>
```

The rule in [the essay](../../../docs/essays/the-page-that-is-already-finished.md#a-menu-that-folds) leaves a narrow, centred, bordered box in a wide window. With the rule above, a menu that is open when the phone is turned stays a box over the page. Escape, or a press elsewhere, puts the list back in its place. Links within the same page need [one more line](./what-else.md#the-document), to close it.

## Back, and the keyboard

A real page returns with its title and its scroll. The map counted one loss, the keyboard sent to the top. That came from the test: Playwright switches off the store in which browsers keep the last page alive. With it on, Chromium and Firefox returned the keyboard to the very link that was followed, its ring showing (observed). The standard [keeps the focused element](https://html.spec.whatwg.org/multipage/interaction.html#focused-area-of-the-document) of a page that is left but still alive, though it does not mention Back (read). In [the shared browser tests](../probes/recipe-place-answer-or-view-wpt.mjs) Chrome and Safari keep a text field's focus. Firefox 162 fails: the field loses the focus, then gets it back (read). So on a real page, **write nothing**.

A page is not always kept. One sent with `Cache-Control: no-store` came back with the keyboard at the top. There are [other reasons](https://web.dev/articles/bfcache) (read), a listener for `unload` among them. Remove the reason before you write a repair.

## If a script changes the page instead

The app then owes what the browser gave. `navigation.intercept()` returns three things: the address, Back and Forward, and the scroll. The rest took [33 lines](../probes/recipe-place-answer-or-view-script.mjs).

| Owed by the script | Without it |
| --- | --- |
| The title | It names the last page |
| The current mark, in a menu outside what was swapped | It points at the wrong page |
| The keyboard: the new heading going forward, the followed link going back | It is at the top both times |
| The newer of two quick clicks wins | A late answer can replace the page she asked for |
| The address waits for the answer | The new address stands over the old page |
| A failed answer, another language, another stylesheet | The page is broken. Let the browser load it |

The followed link is what a browser does with a page it has kept. The heading rests on half of [one study of five sessions](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing). It was best for people using a screen reader. For everybody, the study recommends a small skip link in each view, focused after the change, because a wide heading was cut off under magnification, and now a live region that names the page (read). I prefer the heading, which needs neither. Keep it short. Move the keyboard only after the navigation has finished, or the scroll is lost in some engines.

I would not do this for speed. It is worth 33 lines when something must live through the click, such as a drawing half made or a sound that is playing.

## The proof

| What | Where it was seen |
| --- | --- |
| The markup in this file, each piece beside a version that fails | [Probe](../probes/recipe-place-answer-or-view-lead.mjs) |
| Back with the page kept, and not kept | [Probe](../probes/recipe-place-answer-or-view-kept.mjs) |
| Link, radio button and tab; the marks and the menu | [Probe](../probes/recipe-place-answer-or-view-trial.mjs) and [probe](../probes/recipe-place-answer-or-view-marks.mjs), on [the specimen](./place-answer-or-view.html) |
| Four ways to give panels an address; tabs against radio buttons for List or Grid | [Probe](../probes/recipe-place-answer-or-view-address.mjs), [probe](../probes/recipe-place-answer-or-view-list-or-grid.mjs) |
| Modified keys, a disabled tab, awkward names, a second strip, a search, a `base` | [Probe](../probes/recipe-place-answer-or-view-break.mjs), on the lines above and on their first version |
| The script that swaps, with each repair removed in turn | [Probe](../probes/recipe-place-answer-or-view-swap.mjs) |

The engines were Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless a line says otherwise.

Another panel, or a longer name, leaves this recipe intact. Putting a passage behind a tab that somebody else must be sent to breaks it.

**A fault in the kit.** Under emulated forced colours, the selected tab, the current page number and the checked segment looked like their neighbours in Chromium and Firefox. The page number and the segment are marked now; the tab waits for wave 5. The link survives, because it loses its underline. WebKit kept the kit's colours, so it says nothing. This belongs to the elements.

**Unknown.**

- **Back from a tab** in installed browsers. Put the keyboard on one of the kit's tabs and press Alt+Left or Cmd+Left, with and without the last lines of the script.
- **Safari on Back**, after a link. Open a long page, Tab to a link near its end, press Enter, go Back, press Tab. The next link should have the focus. The same journey in Firefox needs a hand as well: the probe saw the focus return and could not press Tab.
- **What a screen reader says** of `aria-current` and of the disabled link. The [published results](https://a11ysupport.io/tech/aria/aria-current_attribute) for the first are from 2018 to 2021.
- **The swap in installed browsers.** [MDN's data](https://github.com/mdn/browser-compat-data/blob/main/api/NavigateEvent.json) gives Safari 27.3 for the part that holds the address back (read).

## The view

Make it a page whenever somebody might want to send it. The browser then keeps every promise without a script. The price is a load, and a server or a build that can write the page. Send answers with radio buttons. Leave views on the page, and use tabs only when they are in each other's way.

Give tabs a remembered address in a tool where reloading loses the person's place, with `location.replace`. The app pays about a dozen lines, and the memory ends at the next search.

Three things would change my mind. If installed Safari loses the keyboard on Back, real pages cost more than I say. If people press Back expecting the previous tab, each tab should be a step, and then the keyboard needs a repair. And if a screen reader passes over the disabled link in silence, the item should go.
