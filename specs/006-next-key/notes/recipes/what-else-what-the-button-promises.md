# What the button promises

| Step | Must | Should | Example, or guidance only | Exact section |
| --- | --- | --- | --- | --- |
| What a menu holds | A `menuitem` is owned by a `menu` or `menubar` | A `menu`'s author manages focus among its items | A menu is "often" commands | [menu](https://www.w3.org/TR/wai-aria-1.2/#menu), [menuitem](https://www.w3.org/TR/wai-aria-1.2/#menuitem) |
| `a href` as a menu item | none against | `menuitem` is allowed; keeping `link` written out is not recommended | | [ARIA in HTML, `a`](https://www.w3.org/TR/html-aria/#el-a) |
| Links in a menu button | | | Yes: `role="menuitem"` on the `a`, `menu` on the `ul` | [Navigation menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/) |
| Links for site navigation | | | No: a disclosure with a list, and no `menu` role | [Disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/#aboutthisexample) |
| Unavailable menu item | | `aria-disabled` comes with a changed look | Pattern: focusable, not activated | [menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/#keyboardinteraction), [`aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled) |
| Unavailable control in general | | | Convention: skip when a neighbour implies it, keep when it must be found; menu items are kept | [APG, disabled focus](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) |
| `disabled` in HTML | Not focusable; a user's click is not dispatched | | | [disabled](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute), [focusable area](https://html.spec.whatwg.org/multipage/interaction.html#focusable-area) |
| `aria-disabled` on a link | | Not recommended on `a href` | Remove `href` to show a disabled link | [ARIA in HTML, `a`](https://www.w3.org/TR/html-aria/#el-a) |
| `aria-haspopup` on the opener | If written, it matches the popup's role | | The pattern says the button has it (`menu` or `true`) | [pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/#wai-ariaroles,states,andproperties), [`aria-haspopup`](https://www.w3.org/TR/wai-aria-1.2/#aria-haspopup) |
| What `commandfor` exposes | Expanded state; a details relation unless the popover is the next sibling. No popup type | | | [HTML-AAM, command](https://w3c.github.io/html-aam/#att-command-popovers) |
| Single-character shortcut | Level A: can be turned off, remapped to include a modifier, or works only on focus | | Sufficient technique: off or remap | [2.1.4](https://www.w3.org/TR/WCAG22/#character-key-shortcuts), [Understanding](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) |
| `aria-keyshortcuts` | Browser changes no behaviour; unavailable on a disabled element | Keys are discoverable and block no browser or AT key | | [`aria-keyshortcuts`](https://www.w3.org/TR/wai-aria-1.2/#aria-keyshortcuts) |
| Choosing keys | | | Avoid system, AT and browser keys; never the only road | [APG, assigning](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_shortcuts_assigning) |
| A passage | No role asked of the author; `details` already maps to `group`, as does a popover on a generic element | | | [HTML-AAM, popover](https://w3c.github.io/html-aam/#att-popover) |
| Find and closed `details` | | Find searches it and opens it | | [HTML, find-in-page](https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found) |

## The answer

No source I read forbids links in a menu, and none makes `aria-haspopup` compulsory. The Authoring Practices show links both ways. A menu promises arrows and one Tab stop, and the kit's menu does not keep that promise for links.

## What I saw

The two examples, side by side. **read**: the navigation menu button puts `menuitem` on links so that link behaviour and the link context menu survive. The disclosure navigation says it leaves out the `menu` role, because site navigation does not provide what assistive technology expects of a menu. Both carry the same notice that examples are not for production. Neither mentions the other.

**observed**, Chromium 153, Firefox 155, WebKit 26.6 ([probe](../../probes/recipe-what-else-what-the-button-promises.mjs); WebKit needs Option+Tab):

| | List in a popover | Links in `insufferable-menu` | Buttons that set `location` |
| --- | --- | --- | --- |
| Tree | navigation, list, links with addresses | menu, menu items, no addresses | menu, menu items |
| Arrows | nothing | nothing | move |
| Tab | next link | next link | closes |
| Command or Control click opens a tab | yes | yes | no |
| Still open over a same-page heading | yes | yes | no |
| JavaScript off | works | works; menu items with no menu | nothing happens |

- **observed**: with links only, Down on the opener opens and focus stays on the opener. With one button among the links (the control), focus lands on it and Down cannot leave it. `menu.ts` looks only for child buttons.
- **reasoned**: so a menu role costs a link its name as a link, its place in a screen reader's list of links, and its address in this tree. It gains nothing until a script walks the links. New tab survives only while the item is an `a`.
- **observed**, Chromium's full tree only, not a screen reader: the kit's opener has `expanded` false then true, and no `hasPopup`. A hand-written `aria-haspopup="menu"` adds it. `menu.ts` writes none (**read**).

**Sources for skipping unavailable items.** **read**: the APG convention above skips some controls, not menu items. Windows' framework says disabled items are [not reached by standard keyboard navigation](https://learn.microsoft.com/en-us/windows/apps/design/input/keyboard-interactions#keyboard-and-narrator), which is a description, not advice. Its older guide says to [remove rather than disable](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus) in context menus, unless people would expect the command. [Apple's menu guidance](https://developer.apple.com/design/human-interface-guidelines/menus) says an unavailable item is dimmed and unresponsive; I found nothing there on focus.

**Keys.** **read**: letters in both cases, numbers, punctuation and symbols count, so a digit, `/` and `?` count, and so does Shift with a letter. **reasoned**: Escape and arrows are not printable characters, so they do not.

**The author's tools** (**read** in source; the verdicts are **reasoned**):

| Tool | Page-wide single characters | Off or remap | What holds them back | Meets 2.1.4 |
| --- | --- | --- | --- | --- |
| practical-pig `pick.html` | many letters, digits, brackets, `/`, `?` | none | text fields, the help dialog, an open menu. Tree letters are passed on to the page's keys on purpose | no |
| tabularius `app.js` | `/`, `?`, digits | none | text fields, `select`, editable areas | no |
| BelType `palette.js` | none here: Shift+Command or Control+P | not needed | | yes |

In BelType, a withheld row gets `disabled`, so the arrows pass over it, and its reason is drawn after its words by CSS and put in `title`.

**The smallest listener**, **observed** in all three:

```js
part.addEventListener('keydown', (e) => {
  if (e.key !== 'h' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing
    || e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])')) return
  e.preventDefault(); act()
})
```

It acts on a button inside the part. In a text field there the letter is typed and nothing acts, and outside the part nothing acts. A dispatched key with `isComposing`, a simulation, does nothing.

## What surprised me

- The specification allows what one example declines.
- A Windows source does support skipping, against the brief's expectation that the kit stands alone.
- Without the script, links authored with `role="menuitem"` are announced as menu items with no menu, which breaks the ownership *must*.

## What I could not settle

- What a screen reader says for each form, and whether it infers a menu button from `commandfor` alone. Needs devices.
- Whether WCAG's name, role, value criterion would be read as requiring `hasPopup`. I found no source saying so.
- Whether Find opens a closed `details` in each engine; read only.
- Long press and `contextmenu`: not tried.
