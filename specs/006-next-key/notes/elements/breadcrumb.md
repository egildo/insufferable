# Breadcrumb: scout's note

## The answer

Keep the element. `page` is drawn the same on a link and on a `span`, the link's planned rule does not change that look, and the steps stay apart without the sheet and when copied, so only the examples' `href="#"` needs changing. The one weak spot is in tabularius's cascade, where a present step marked `true` looks like any other plain-text step.

## What I saw

Probe: [`element-breadcrumb.mjs`](../../probes/element-breadcrumb.mjs). "All three": Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright.

| Last step | Colour | Weight | Underline |
| --- | --- | --- | --- |
| link or `span`, `page` | text | 500 | none |
| `span`, `true` | text | 400 | none |
| `span`, unmarked | text | 400 | none |
| link, `true` or unmarked | accent | 400 | yes |
| neighbour link | accent | 400 | yes |

- **observed** (all three) `true` draws nothing: a `span` stays plain text, a link stays a link.
- **observed** (all three) With `a:any-link:where([aria-current])` added after the link's block, a trail's `page` link is unchanged at rest, hovered and focused. The bare `a:any-link[aria-current]` leaves it unchanged too, though it repaints the page numbers.
- **reasoned** The bare rule ties with the breadcrumb's own selector, which wins only because it comes later in the built sheet. The `:where` form is weaker and does not depend on order.
- **observed** (all three) The `:where` rule does change a trail link marked `true`: text colour, medium, no underline.
- **observed** (Chromium tree) A menu named "Notebook" and a trail named "Breadcrumb" list as two names. Named alike, they list as "Breadcrumb" twice.
- **observed** (all three) Without the stylesheet the page reads as a navigation, a list and three items. Selected, with or without the sheet, parsed or built by script with no spaces, the steps come out on separate lines.
- **observed** (all three) Pressing the current link on a scrolled page at `?q=quince`:

| `href` | Address | Scroll | History | Back |
| --- | --- | --- | --- | --- |
| `#` | gains `#` | top, same document | one new entry | same page, old scroll |
| the page's own | unchanged | top, page loaded anew | no new entry | leaves for the previous page |

## What the sources say

- **read** The [APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) describes a trail as links to the current page's parents, in order of hierarchy. It does not say the last item must be a link. It says the current page's link has `aria-current="page"`, and that for a non-link "aria-current is optional". This is guidance.
- **read** [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-current): `page` is the current page in a set of pages, `true` the current item in a set. Authors *should* mark only one in a set. It describes the attribute as used where the item is styled as current.

## The cascade

- **read** (`app.js`, `cascade` and `showNode`) Its steps are configuration layers, root first: the engine's `core`, then each tabula down to the node that *governs* the selected path. `core` is a `span` with no page.
- **reasoned** It is a hierarchy of ancestors drawn as a trail, but not the APG's trail: one step is no page, and the last step is the governing node, which may sit above the path being viewed. So `true` is defensible and `page` could be false. It is a use the element never promised.
- **reasoned** There, the present step and `core` are both unlinked plain text. Only their place at the two ends tells them apart. I did not run tabularius; I found no rule of its own for this in `page.css`.

## What surprised me

- **observed** The own address reloads the page and loses the reader's scroll, as any link to the current page does. `#` is still the worse thing to copy, because it changes the address and adds a history entry.
- **read** (`dev/breadcrumb.html`) Every link there is `#`, not only the last. In `breadcrumb.md` only the current one is.
- Tabularius ends its main trail with a `span` marked `page`, a form `breadcrumb.md` does not show.

## What I could not settle

- **unknown** What a screen reader says for either value, or for two landmarks alike. VoiceOver would settle it.
- **unknown** Pasting into another app. I read the selection's text only.
