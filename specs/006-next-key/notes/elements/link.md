# Link

## The answer

A rule with no more weight than `a:any-link` can mark the current link without touching the pagination, the trail, the calendar or a page's own rule. Taking the line off has a price: the link stops answering the pointer, and in running text it no longer looks like a link. I found no case for a link drawn as a button.

## What I saw

[The probe](../../probes/element-link.mjs): Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 (all **observed** unless marked). The candidate `<style>` comes after the kit's sheet, so it wins every tie inside `ins.components`. `MATCH` below stands for `a:any-link:where([aria-current]:not([aria-current=false], [aria-current=""]))`.

```css
/* a */ @layer ins.components { MATCH { color: var(--ins-color-text-1); font-weight: var(--ins-font-weight-medium); text-decoration-line: none } }
/* b */ @layer ins.components { MATCH { color: var(--ins-color-text-1); font-weight: var(--ins-font-weight-medium) } }
/* c */ @layer ins.components { MATCH { font-weight: var(--ins-font-weight-medium) } }
```

As shipped, a current and a plain link in a `nav` compute the same at rest, under the pointer and focused. No candidate changes the keyboard ring.

| Current link | shipped | a | b | c |
| --- | --- | --- | --- | --- |
| Colour, light and dark | accent | text | text | accent |
| Weight | 400 | 500 | 500 | 500 |
| Underline | yes | no | yes | yes |
| Pointer can be seen | yes | **no** | line thickens | colour and line |
| Told apart in forced colours (Chromium, Firefox) | no | no line, weight | weight only | weight only |

- **Neighbours.** Pagination's current link and button, the trail's current link and `span`, and today compute identically with a, b and c: colour, ground, weight, line and outline, at rest, hover and focus, light and dark. The control `a:any-link[aria-current=page] { … }` does change the pagination.
- **The page's rule.** An unlayered `nav a { color: … }` beats all three. The same rule inside `ins.components` loses to a and b by weight.
- **Forced colours.** Screenshots: a is plain at a glance; in b and c the medium weight is visible but slight.
- **The menu moves.** The current word grows 1.25 px and pushes the links after it. Between two pages of a four-link menu, links shift by up to 1.25 px.
- **In running text,** a gives the paragraph's own colour, no line, weight 500. It reads as bold words.

**Values.** `MATCH` marks `page`, `step`, `location`, `date`, `time`, `true` and an unknown word, and leaves `false`, empty and absent. **Read** in [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-current): an unknown value should be treated as `true`; absent, empty or `undefined` means `false` and must not be exposed. So `MATCH` also marks the literal `undefined`, wrongly (**reasoned**, not run).

**A link dressed as a button** (three engines):

| | `a href` | `a href role="button"` | `button` |
| --- | --- | --- | --- |
| Meta click | new page | new page | click only |
| Enter | goes | goes | click |
| Space | scrolls | scrolls | click |
| Accessibility tree | link with address | button, **no address** | button |

The tree is Playwright's snapshot, plus Chromium's own for the address. A dressed link invites a Space it ignores; `role="button"` also hides where it goes.

**The author's tools** (Tabularius, practical-pig, studio-app): none found, either way. The nearest is Tabularius's `button.plain.go` (`src/inspect/app.js:1648`), which sets the address and also draws a pane.

## What surprised me

- Rule a loses the hover: the thickness changes on a line that is not there.
- a departs from [the ruling of 29 October](../../../../decisions.md#links) that a link is always underlined. So does the breadcrumb's last link.
- Tabularius marks a source line with `toggleAttribute('aria-current')` (`app.js:1288`), which writes the empty string. By the specification that says "not current" to a screen reader (**reasoned**).
- The vocabulary's `current` matches `[aria-current=page]` only. A token state built by `@apply` would mark `page` alone; `MATCH` has to be written by hand or the vocabulary widened (**reasoned**).

## What I could not settle

- Whether the slight weight of b and c is enough under a real Windows contrast theme, or in a page font without a medium face.
- Hover order if built as a token state: the vocabulary would likely let the pointer's colour win over the current one, unlike my direct `color`. Building it would settle it.
- What a screen reader says of the values. None was listened to.
