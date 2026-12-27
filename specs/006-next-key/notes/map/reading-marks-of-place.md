# Marks of place

**The answer.** No. A "Previous page" marked `aria-disabled="true"` looks out of reach and is still followed; and "current" is drawn in the breadcrumb and pagination only.

Probes: [marks](../../probes/reading-marks-of-place.mjs), [folding](../../probes/reading-marks-of-place-fold.mjs). "All three": Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright.

## What I saw

### No previous page (first page current)

| Markup | Drawn | Tab | Activation | Chromium tree | Words used |
| --- | --- | --- | --- | --- | --- |
| `a href aria-disabled` (as published) | grey; pointer cursor in Chromium and Firefox | reaches | click, Enter, modifier click: all follow | link, disabled, focusable | observed |
| `a` with no `href`, `aria-disabled` | grey, plain cursor | skips | nothing | generic, disabled | observed |
| item left out | nothing; row starts at "1" | — | — | absent | observed |
| `button disabled` | grey, plain cursor | skips | nothing | button, disabled | observed |

- **observed** Middle click also opens a new tab from the published link in Chromium and Firefox. In WebKit it opened nothing.
- **read** ARIA in HTML says `aria-disabled="true"` on an `a` with `href` is [NOT RECOMMENDED](https://www.w3.org/TR/aria-in-html/#el-a): the link stays operable. To disable one, it suggests removing the `href`.
- **read** An `a` without `href` [may not be named](https://www.w3.org/TR/aria-in-html/#el-a-no-href), so `aria-label` could not stay on it.

### "Current" on four hosts (all three, observed)

| Host | Drawn |
| --- | --- |
| breadcrumb, `page` | text colour, medium weight, no underline |
| pagination, `page` | accent ground |
| plain `nav` list, `page` | same as its neighbour |
| `ol` of steps, `step`, as links or as text | same as its neighbours |
| breadcrumb or pagination given `step` | same as its neighbours |

- **reasoned** In the menu or the steps a sighted reader cannot find their place. The kit's vocabulary spells `current` as `[aria-current=page]` only.
- **read** [`aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current) is meant for an item visually styled as current.
- **unknown** Whether the engines expose it: Chromium's protocol tree carries no such property.

### Landmarks and names

- **observed** (Chromium) Two `nav`s named "Notebook" are listed as two identical "navigation Notebook" entries. Different names list differently.
- **read** The Authoring Practices [advise a unique label](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) for each repeated landmark, unless content and purpose are identical.
- **observed** (all three) The `nav` in `dev/demo.html` holds three buttons, File, Search and Settings (File opens a menu), and **no links**. The Recipes, Pantry, Notes tabs are a tab list, also named "Notebook".
- **reasoned** Someone listing navigation landmarks finds one "Notebook" that goes nowhere.
- **observed** (all three) The breadcrumb's drawn chevron stays out of link names. A control mark without empty alternative text entered them ("Notebook >>").

### The folded navigation (all three, observed)

| Keyboard, 390 px | `nav popover` | `details` | left on page |
| --- | --- | --- | --- |
| follow "Method" | scrolls; **stays open** | scrolls; stays open | scrolls |
| next Tab | link after the heading | same | same |
| Escape with focus in list | closes, focus to button | not tried | — |
| Escape after following | closes; focus does not return to button | does nothing; stays open | nothing |

- **observed** The open popover is a small box mid-screen (about 108 × 95). It stays over the page, clear of the target heading.
- **observed** At 1000 px the essay's CSS shows the list, but as a narrow, centred, bordered box: the browser's popover styles remain. **read** `popover.css` styles only `div` and `section`.
- **observed** Opened narrow then widened, it stays open over the page (`position: absolute`), its button hidden.

### Previous and next by title

- **observed** A bare `nav` gives two underlined titles side by side. Nothing drawn, and nothing in the Chromium link names, says which is previous.
- **read** [`rel=prev`/`next`](https://html.spec.whatwg.org/multipage/links.html#link-type-next) state sequence; I saw no required visible or accessible effect on an `a`.
- **reasoned** It needs words ("Previous:", "Next:") in the text.
- **observed** Right to left with Latin titles, the two inline links keep left-to-right order, and typed `←` `→` detach and swap ends (screenshot, Chromium). With Arabic titles the order reverses; `←` `→` then point the wrong way, while `‹` `›` mirror correctly. A list with words stayed legible.

## What surprised me

- The essay promises "the same list" on a wide screen; with this stylesheet it gets a box.
- Against suspicion of the popover: all three shapes move the Tab starting point correctly.

## What I could not settle

- What a screen reader says for `aria-current` or a disabled link.
- Touch, installed Safari, and WebKit's middle click.
- What the published breadcrumb's current `href="#"` does on a real address.
