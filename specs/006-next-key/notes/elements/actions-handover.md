# Handed over: actions

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`actions.md`](../../elements/actions.md), by an Opus lead, finished at 11:41.
- **Scouts** (Sonnet) reported on button, button-long-words, button-shadow-root, icon, icon-build, kbd, link.
- **Trial 1** (Sonnet): finished, [note](./actions-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./actions-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> The plans for link, button, icon and kbd are in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/actions.md. Three changes are ready: link, button and icon. Kbd is a keep with one owed paragraph. One part of the button, showing aria-disabled in forced colours, waits on the author.
> 
> Each edit is written out as a patch against cda1976: link.patch, button.patch, icon.patch and kbd.patch, in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/notes/elements/. Each patch holds code, tests, document and page. They were applied alone and all together, in two orders, on fresh copies. The build passes and so do all tests (108, or 111 with the icon's three new ones). The CHANGELOG lines are in the plans, not in the patches.
> 
> The probe /Volumes/dev/Codeberg/insufferable/specs/006-next-key/probes/element-actions-lead.mjs builds the first three patches in a folder of its own and compares the result with the shipped sheet, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Every fault it tests shows as shipped and is gone after. On 44 pages of dev/, at 1280 and 390 px, only the two squeezed Close buttons and the titles beside them change. The 1280 comparison was repeated after I mended a timing fault in the probe that had made the density page look different. I stopped the repeat at 390, so that width rests on the first run, which left out what the density page changes by itself.
> 
> Sketches: /Volumes/dev/Codeberg/insufferable/specs/006-next-key/sketches/link.html and button.html. Icon and kbd have none: the icon's fault is in the build, and the kbd is not redrawn. Not tried: a real Windows contrast theme, installed browsers, a screen reader.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| link | change | Draw the current link in the text colour, at medium weight, on the 2 px line, through a new token group ins.link.here and a selector that weighs nothing, so the pagination, the breadcrumb and a page's own rules still win. | nothing |
| button | change | Hide a busy button's children with opacity, give the ring a missing side and a pressed toggle a second edge in forced colours, keep the icon button from shrinking, and replace the @scope with one button:where(:not(...)) rule. The document stops advising aria-disabled on a busy button and writes type=button on its samples. | nothing |
| button, unavailable in forced colours | waiting | Recommended, not run: color and border-color GrayText on aria-disabled buttons, inside the forced-colors block only. | The author's ruling: may a stylesheet name a system colour in forced colours?; The button change, whose forced-colors block it joins |
| icon | change | Always add the five marks, read icons/ beside the config, refuse an SVG whose viewBox is not 0 0 24 24, give each icon character an empty spoken text, and correct the console warning. | nothing |
| kbd | keep | One paragraph in the document and a line on its page: the key only names a shortcut, the app listens, and a shortcut of one letter must be possible to switch off or change. | nothing |

Left for the author:

- May a stylesheet name a system colour in forced colours? I recommend yes for one case, GrayText on a button with aria-disabled. If no, the button stays as it is and the document asks for the reason in words beside it.
- The current link keeps its underline, thicker, where the map recommended none. Without a line it reads as bold words in running text, and your ruling of 29 October says a link is always underlined. If you prefer no line, one declaration changes.
- Button labels stay on one line by default. The scout proposed letting them all wrap, but short labels then break in tables and crowded rows. A page wraps its one long button with two declarations.
- An app's icon drawn off the 24px grid stops the build and is not scaled. An app of yours with a logo on another grid would change my mind.

Handed to other families:

- hidden: most elements ignore it, because their own display outranks the browser's rule. One important rule in ins.base, [hidden]:not([hidden='until-found' i]) { display: none !important; }, mended all twelve of the fourteen elements tried that stayed visible, and changed nothing on the pages of dev/ in three engines. It is written in actions.md, but the shared or base plan must own it; marks.md waits on it.
- In forced colours the clear outline puts a second ring round every button at rest. The shared rule for the focus ring should be built, and must also cover a busy button.
- The spinner's ring in forced colours is probably a closed circle too, as the button's was in Chromium. The same missing side would mend it; I did not test it.
- The recipe specs/006-next-key/recipes/did-it-take.md, line 169, says to write a busy button's words bare. Once the button change is built, a span is the better way.
- The marks drawn by the table and the tree lack the empty spoken text (/ "") that the breadcrumb already has. That belongs to their plans.
- manual.md, README.md, guide.md and specs.md are edited by my patches and by other leads' patches. The patches of marks, answers, values and places passed a dry run on top of mine, each by itself.
- Tabularius writes an empty aria-current (src/inspect/app.js:1288, read by the scout), which by ARIA means not current. The new link rule rightly leaves it plain, so the tool should write true.
- The untracked folder /Volumes/dev/Codeberg/insufferable/undefined/ holds button screenshots that a probe seems to have written to a wrong path. I did not make it and left it alone.
- My first scratch copy was the shared folder scratchpad/kit. The results in actions.md come from the shipped sheet or from later copies of my own, not from that folder.

## What was done with it

On 27 December a Sonnet agent tried what had changed after the two trials ([`tried-actions.mjs`](../../probes/tried-actions.mjs), Chromium 153, Firefox 155, WebKit 26.6 under Playwright; all five patches on a fresh copy, 111 tests pass).

- **link:** kept as received. Tried by the first stranger, unchanged since.
- **button:** kept as received, patch unchanged. The case table of the plan now says that in Firefox a busy plain toggle with a word was already told apart.
- **button, unavailable:** corrected. The document line in the patch said that the pagination's items are not greyed; its buttons are, since the `:not()` added weight. The plan's table says so too.
- **icon:** kept as received.
- **kbd:** kept as received.
- **Left open:** the ruling on `GrayText`; a real Windows theme, installed browsers, a screen reader; `dev/shadow.html` in WebKit.
