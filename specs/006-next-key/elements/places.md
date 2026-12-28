# Places

Breadcrumb, pagination, disclosure and tabs. The person says “where am I, what else is here, and how do I get to it?” All four elements answer well when nothing unusual happens. None needs a new part. What fails is at the edge: a pointer left on a button, a form around the tabs, a sheet of paper, a system that takes the colours away.

| Element | Disposition | In a line |
| --- | --- | --- |
| [Breadcrumb](#breadcrumb) | change, in its document and page only | The last link has its own address |
| [Pagination](#pagination) | change | The current page can be read under the pointer; the page before the first leads nowhere |
| [Disclosure, a link into it](#disclosure-a-link-into-it) | change | The title stays in view |
| [Disclosure, on paper](#disclosure-on-paper) | change, ruled 27 December | It opens |
| [Tabs, keys, forms and names](#tabs-keys-forms-and-names) | change | Four repairs in the module, one rule, and the document |
| [Tabs, one that is unavailable](#tabs-one-that-is-unavailable) | change, ruled 27 December | They can, and it refuses |
| [Tabs, which panel shows](#tabs-which-panel-shows) | keep | The app that takes a tab away takes its panel |

## What the family shares

**The mark of where you are must survive.** The current page number loses it under the pointer. In forced colours, the mode in which the system replaces a page's colours with a few of its own, the page number, the selected tab and the selected pill all lose it. One answer serves all three: *a line under the chosen one*. The strip already has that line, so it keeps it and its neighbours lose theirs. The other two get an underline. No system colour is named, so this does not wait for the author's ruling on them.

An inset outline was the other candidate. It is as visible, but it looks like a second focus ring, and an item has only one outline, so focus would replace it ([scout's note](../notes/elements/pagination.md)). A border moves the row.

**A link and a button promise different things.** `aria-disabled` stops neither. A link stops when it has no `href`. A button stops when the app ignores its press.

**One proof.** [`element-places-lead.mjs`](../probes/element-places-lead.mjs) holds every case below with its control. Run by itself it tries the proposals, and all hold. With `BUILT=1` it tries the kit as built: it fails today in every engine on each repair named here, and passes when everything marked *change* is built. `PAPER=1` and `REACH=1` add the two plans that wait. It judges all four elements in one run, so a worker who builds one of them reads the lines named in its exit, and leaves the others failing. The engines are Playwright's Chromium 153, Firefox 155 and WebKit 26.6; forced colours are emulated, in the first two only.

**The edits are written out.** Three patches against `cda1976`. The second and third go on top of the first, in either order, each only after its ruling:

1. [`places-ready.patch`](../notes/elements/places-ready.patch), everything marked *change*
2. [`places-paper.patch`](../notes/elements/places-paper.patch)
3. [`places-reach.patch`](../notes/elements/places-reach.patch)

All three were built on a fresh copy of the repository, with `notOurs` added: it compiles, its 108 tests pass, and the probe holds (observed). The patches divide by file, so each element can be taken alone, with `git apply --include`. Two scouts reproduced the plans from their own copies, and what they found is corrected here ([one](../notes/elements/places-tried-1.md), [two](../notes/elements/places-tried-2.md)). Their notes and probes describe the plans as they were then. No patch touches `dist/` or `CHANGELOG.md`, which wants a line under *Unreleased* for each element whose behaviour changes.

**Needed from the shared family,** for the tabs only. Breadcrumb, pagination and disclosure need nothing.

| What | Where | Without it |
| --- | --- | --- |
| `notOurs(event)`: is this key somebody else's? | [`shared-keys.patch`](./shared-keys.patch), first | `tabs.ts` does not compile |
| The ring's rule in forced colours | [`shared-last.patch`](./shared-last.patch), before or with the tabs | The strip's mark is there and cannot be seen, because every tab is still a box |
| `freeId`, one helper for every element's names | [`shared-names.patch`](./shared-names.patch), after the tabs | Nothing. It takes the place of the tabs' own few lines |

The first two were tried under these plans, and the probe holds (observed). The rule in the second also needs the two lines of `src/index.css` that import it. They are in `shared-last.patch`. The third applies on top of the ready patch, and collides with the plan for the unavailable tab on two neighbouring lines of `tabs.md`: whoever builds the later of the two mends those by hand.

## Breadcrumb

**Change, in the document and its page.** The sheet is right, and the published example is not.

**Case.** “Take me one level up” is a copied trail, and the copy brings `href="#"` with it. Pressing the last step then changes the address and adds a step for Back (observed, [probe](../probes/element-breadcrumb.mjs)). With its own address the page loads again and history is unchanged, but only while the reader is on exactly that address. From `?scale=2`, from `#method`, or from the same address with a slash at the end, the press adds a step after all, and the query is lost (observed, three engines, [probe](../probes/tried-places-breadcrumb.mjs)). So the repair gives the link an honest address; it does not make the press harmless. A `span` does.

**Before and after.** In [`breadcrumb.md`](../../../src/components/breadcrumb.md) the last link becomes:

```html
<li><a href="/notebook/recipes/quince-paste" aria-current="page">Quince paste</a></li>
```

Three sentences join it. The current step may be a `span`, which is drawn alike and is what tabularius writes. The link loads the page again without its query, so where that matters the `span` is the one to write. The trail draws only `page`. The example stays a link, because that is what [the recipe](../recipes/place-answer-or-view.md) writes and a trail made from a list of addresses gives it for nothing. In [`dev/breadcrumb.html`](../../../dev/breadcrumb.html) every parent goes to `index.html` and every current step to `breadcrumb.html`.

**Considered and declined.** Drawing any `aria-current`. Tabularius marks a step of its cascade `true`, and it does look like plain text (its source was read, not run). That trail is made of configuration layers, not pages, and nobody else has one. Two lines in its own sheet are enough.

**What would break it.** The [link's planned rule](./actions.md) for `aria-current`. Written with `:where()`, it leaves the trail's `page` unchanged at rest, under the pointer and in focus (observed, all three). It does repaint a trail link marked `true`, which is harmless.

**Exit.** A search for `href="#"` finds nothing in the two files, and `node probes/element-breadcrumb.mjs` still holds.

## Pagination

**Change.** Someone presses 3, leaves the pointer where it is, and cannot read where they are.

**Case and evidence.** All observed, in three engines.

| | Light | Dark |
| --- | --- | --- |
| Current page at rest | 7.89 to 1 | 8.37 |
| With the pointer on it | **1.09** | **1.26** |
| While pressed | **1.32** | **1.68** |

The ground turns pale and the text stays white. Where buttons swap the page, that number is the one just pressed. Three smaller faults go with it:

- “Previous” on page one is grey and is still followed.
- A button that holds an arrow is 34 px wide where the link is 37, and its icon is squeezed from 21 px to 18.
- In forced colours the current page looks like its neighbours.

**After.** See [the sketch](../sketches/pagination.html).

1. **Tokens**, [`pagination.tokens.json`](../../../tokens/pagination.tokens.json). Inside `ins.pagination.item.current`, two groups, each with its `$description`:

   | Group | Token | Value |
   | --- | --- | --- |
   | `hover` | `backgroundColor` | `{ins.color.accent}` |
   | `disabled` | `color` | `{ins.color.text.disabled}` |
   | | `backgroundColor` | `{ins.color.line}` |

   The selected pill already has `hover` and `disabled` for the same reason. `disabled` is needed because, without it, `hover` puts the accent back under grey text when the whole row is unavailable. The current page then also keeps a grey ground at rest, where today it loses its mark.

2. **Sheet**, [`pagination.css`](../../../src/components/pagination.css). `inline-size: auto` on the item, which undoes the icon button's fixed width. Then, inside `ul.pagination`:

   ```css
   @media (forced-colors: active) {
     & > li > [aria-current=page] {
       text-decoration: underline 3px;
     }
   }
   ```

3. **Document and pages.** The unreachable link, in `pagination.md`, `dev/pagination.html` and `dev/index.html`:

   ```html
   <li><a role="link" aria-disabled="true" aria-label="Previous page"><insufferable-icon name="chevron-left"></insufferable-icon></a></li>
   ```

   It is drawn as before, except that the pointer over it is no longer a hand in Chromium and Firefox. No press follows an address, and Tab skips it. The role is there so that it may keep its name. The page's other links get real addresses, its buttons a `type`, and a right-to-left row with the two icons swapped. The document gains two facts: page links keep the rest of the question, as in `?q=quince&p=2`, and the form with buttons uses `aria-disabled` for the end of the row. `disabled` on the button just pressed drops the focus to the page; `aria-disabled` keeps it (observed), and the app ignores the press.

**Considered.** A third group, `active`, was in this plan and is taken out. A press with the pointer is already covered by `hover`. What is left is Space held down on the current page, in Chromium and WebKit, where the number is hard to read until the key comes up (observed). That press leads nowhere, and a public name is a high price for it. Respelling `hover` for this group as “not the current page” needs fewer tokens. The CSS would be right and the FigCraft drawing, which reads the tokens, would go on showing the pale ground.

**What it costs.** An app that has set `--ins-pagination-item-hover-background-color` no longer changes the current page with it; the new name is `--ins-pagination-item-current-hover-background-color`. In the FigCraft library, two variables of the item move from one collection to another, and the old ones are removed (observed, by `pnpm figcraft --dry-run` on the copy). The library is already behind the tokens: seven breaking changes to its variables wait before these two, so sync it once, after every token plan.

**Order and ownership.** Tokens, sheet, document, pages. One worker, alone: `button.css` and `link.css` are not touched. `dev/index.html` has other hands in it, so change only that line.

**Exit.** `pnpm build`, `pnpm test`, then `BUILT=1` on the family's probe: every line whose name begins with *pagination* holds, the one under *forced colours* included, and so do all the lines of the two *pagination* sections. This was seen on a copy with nothing else built. The lines of the strip, the pill, the fold and the tabs go on failing until theirs are. The control is that page 2 still takes its pale ground under the pointer. Stop there: which numbers to show is the app's. To back out, revert the token file and the sheet.

**Left open.** Nobody has seen a real Windows contrast theme. There, by emulation, the unreachable Previous takes the plain text colour and nothing marks it unavailable. That is true of every unavailable control, and [the answers' plan](./answers.md) puts the shape to the author.

## Disclosure, a link into it

**Change.** “With a sheep's cheese, make the Spanish one.” The link opens the fold and puts the passage at the top of the window, with the word “Spain” just out of sight. She cannot tell which recipe she is reading.

**Evidence.** Without the rule the title is cut in every full-window case tried. With `8rem` it is in view for one line, for three lines at 320 px, and with the text at 200% (observed, [probe](../probes/element-disclosure.mjs)). `4lh` failed on the longest title. In a pane 250 px high with the text at 200%, `8rem` pushes the passage itself out. That is one known limit. The other is where the `id` stands. On the first thing in the fold the title is well in view, and on the second paragraph it still is. On the sixth it is above the window again (observed, [probe](../probes/tried-places-disclosure.mjs)). More room would not cure that. A passage so far down wants a heading of its own.

**After.** At the end of [`disclosure.css`](../../../src/components/disclosure.css), with a comment that says why. See [the sketch](../sketches/disclosure.html).

```css
details :target {
  scroll-margin-block-start: 8rem;
}
```

It is a literal because it is room for a title of unknown length, not a step of any scale. The rule for tokens governs token files, and the build and the tests accept it.

**The document**, [`disclosure.md`](../../../src/components/disclosure.md), gains:

- The `id` goes on the first thing after the `summary`, or near it. On the `details` or in the summary, the link opens nothing.
- Under a header that stays in place, the app gives `scroll-padding` to the box that scrolls, which adds to this room. Its own `scroll-margin` on `:target` replaces the room, and the title is hidden again (observed).
- A shared `name` closes what somebody was reading.
- A field's description, and a required field, stay outside a closed fold. An empty required field in one stops Save, and nothing shows (observed, three engines).

For an app that cannot move the field, the document gives these lines. The last one is not decoration: without it WebKit opens the fold and focuses nothing.

```js
form.addEventListener('invalid', ({ target }) => {
  for (let fold = target.closest('details'); fold; fold = fold.parentElement.closest('details')) fold.open = true;
  target.offsetHeight; // WebKit gives the field the focus only once the open details has been laid out
}, true);
```

**For whoever writes the document.** The tests refuse a bare figure in it. Write “stops short of the top of the window”, not `8rem`.

**Order and exit.** Sheet, document. One worker, alone. With `BUILT=1` on the family's probe, the line *the link opens the fold and leaves its title in view* holds. To back out, delete the rule.

## Disclosure, on paper

**Ruled 27 December:** a closed fold opens on paper.

**The fact that decides.** What is left out of a print is invisible, and what is too much shows in the preview. A cook who prints three methods with two closed finds out in the kitchen.

**The case against, which is real.** Six short folds and one that holds a log of 300 rows went from one page to fourteen (observed, Chromium's PDF). In the author's two tools the shell is one window high, so they would still print about one window; but in practical-pig the opened “Not checked” and “Excluded” would push the results off it (reasoned from its source). If those tools are printed more often than documents are, the answer should be no, and the rule belongs in the page that wants it.

**After.** Below the previous rule:

```css
@media print {
  details:not([open])::details-content {
    content-visibility: visible;
    padding-block-end: t(insufferable.ins.disclosure.open.paddingBlockEnd);
  }
}
```

The room below is what an open fold has. It is on the content and not on the `details`, so that whoever takes the content away takes the room with it. Folds in folds, touching folds and a group sharing a `name` all print, and the screen does not change (observed, three engines). A browser that does not know `::details-content` prints as it does today (reasoned).

The document says that it prints open, that the chevron still points as closed, and how to print one as it stands:

```css
@media print { .answers:not([open])::details-content { display: none } }
```

The first draft of this plan had the room on the `details` and `content-visibility: hidden` in the exception. That left the closed fold 47 px high on paper, against 34 on the screen. Now it is the same on both (observed, three engines).

**A trap.** Do not move the rule into an `@scope`: Firefox 155 then ignores it, though it reports the value as applied (observed).

**Exit.** With `BUILT=1 PAPER=1`, the three *on paper* lines of the family's probe hold, and *on the screen, the open one only* still does. Printing from installed Safari and Firefox is still to be tried by a person. To back out, delete the block.

## Tabs, keys, forms and names

**Change.** Small repairs in [`tabs.ts`](../../../src/components/tabs.ts), one rule in [`tabs.css`](../../../src/components/tabs.css), and a document brought level with the code.

**Case and evidence.** Each was observed in the three engines, and each fails in the family's probe with `BUILT=1`.

| She does | Today | After |
| --- | --- | --- |
| Alt+Left, to go back | Another tab is chosen, and the key is cancelled | The key is the browser's |
| An arrow that the app has already used | The tab moves too | It stays |
| Presses a tab inside a form | Nothing at all. In Firefox, Enter in a field no longer saves either | The tab is chosen, and Enter saves |
| The app puts a tab in front | Two tabs share an `id`, and a panel is named after the wrong one | Every tab has its own |
| An arrow, where the next tab has `hidden` | That tab is chosen, and the focus stays behind | It is passed over |

The third happens because an HTML button inside a form that has a `command` and no `type` [does nothing when pressed](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) (read), and the element writes the command. Nobody was found using the last; the toolbar's plan passes over `hidden` too, and one condition is cheaper than a warning.

**After, in the module.** Five edits:

```ts
// 1. isEnabled: a hidden tab cannot be chosen. Add 'hidden' to the observer's attributeFilter as well.
const isEnabled = (tab: HTMLButtonElement) => !tab.disabled && !tab.hidden && tab.getAttribute('aria-disabled') !== 'true';

// 2. The first line of #onKeydown.
if (notOurs(event)) return;

// 3. In #sync, after aim(tab, this.id).
if (!tab.hasAttribute('type')) tab.setAttribute('type', 'button');

// 4. In #sync, in place of the line that writes the id.
if (!tab.id) tab.id = this.#freeId(index);

// 5. A new private method, before #sync.
#freeId(from: number) {
  const root = this.getRootNode() as Document | ShadowRoot;
  while (root.getElementById(`${this.id}-tab-${from}`)) from++;
  return `${this.id}-tab-${from}`;
}
```

An authored `type` or `id` stands. A counter that is never used twice looks simpler, and starts again from one on a page whose HTML was saved and restored; a name is therefore taken only if it is free. The shared family's `freeId` replaces the last two edits when it comes.

**After, in the sheet.** In forced colours the browser paints the clear line under every tab, so the line says nothing, and the pill loses its ground. See [the sketch](../sketches/tabs.html).

```css
@media (forced-colors: active) {
  insufferable-tabs:not(.pill) > button:not([aria-selected=true]) {
    border-block-end-style: none;
    margin-block-end: t(insufferable.ins.tabs.tab.borderBlockEndWidth);
  }

  insufferable-tabs.pill > button[aria-selected=true] {
    text-decoration: underline 3px;
  }
}
```

The margin keeps the words level. The first rule earns nothing without [the ring's rule](#what-the-family-shares): today every tab also draws its clear outline there, and that box hides the strip's line. With both, only the selected tab has a line and no tab at rest has a box (observed on the copy, Chromium and Firefox). The pill's underline depends on nothing.

**After, in the document**, [`tabs.md`](../../../src/components/tabs.md). Its first example gets `type="button"`, because before the script arrives nothing else keeps a tab from sending the form. Corrected: it says the strip scrolls by `scrollIntoView`, and the code moves the strip's own scroll; it says Tab goes on to the panel, and Tab follows the document. Added: chords are the browser's; an app with keys of its own asks `event.defaultPrevented`; and a panel is for a view nobody links to, searches or prints. The sheet's opening comment credits the browser with the scrolling, and is corrected too. What is said about panels is [below](#tabs-which-panel-shows).

**Order and ownership.** The shared family's `notOurs` first, and its ring's rule before or with the sheet. Then module, sheet, document. One worker; `src/keys.ts` is not his. No token, drawing or page changes. The menu and the toolbar need the same guard and the toolbar the same type, in their own plans.

**Exit.** `pnpm build`, `pnpm test`, and `BUILT=1` on the family's probe: the *tabs* section, and the lines of the strip and the pill under *forced colours*. The probe writes the ring's rule itself, so it cannot tell whether that has been built. Look at a strip in emulated forced colours as well. The controls: plain arrows, Home, End and Shift with an arrow still move; an authored `type="submit"` still sends. The scout's probes, [`element-tabs.mjs`](../probes/element-tabs.mjs) and [`element-tabs-panels.mjs`](../probes/element-tabs-panels.mjs), state the faults of 0.5.5. Afterwards the first stops, because its patches no longer find their place, and the second fails on its three lines about a hidden tab. That is expected; its other lines hold (observed on the copy). To back out, revert the three files.

**Left open.** Typing with an input method was not tried: that `notOurs` leaves such a key alone is read from its two conditions, not seen. What an older browser does with a button that has a command and no type. Whether Alt+Left then goes back in an installed browser.

## Tabs, one that is unavailable

**Ruled 27 December:** the arrows can reach an item that is not available. `disabled` is passed over, `aria-disabled` is reached and refuses. It must be built together with the menu's and the toolbar's, or the three will differ.

**Case.** “Why can't I open the print log?” Today the arrows pass over it, so someone on the keyboard never learns that it is there. No user in the author's tools was found; the case is the menu's, and the reason to do it here is one rule for the kit.

**After**, on top of the previous plan:

```ts
const isReachable = (tab: HTMLButtonElement) => !tab.disabled && !tab.hidden;
const isEnabled = (tab: HTMLButtonElement) => isReachable(tab) && tab.getAttribute('aria-disabled') !== 'true';

// In #sync, in place of the line that finds the stop.
const reachable = tabs.map(isReachable);
const stop = reachable[selected] ? selected : enabled.includes(true) ? enabled.indexOf(true) : reachable.indexOf(true);

// In #onKeydown: tabs.map(isReachable) goes to nextIndex, and the last line becomes:
if (isEnabled(tabs[next])) tabs[next].click();
```

| Right, onto an `aria-disabled` tab | Today | After |
| --- | --- | --- |
| Focus | goes past it | on it, with the ring |
| Selection, panel and Tab stop | move to the tab after | stay |
| Sent | `--select`, from the tab after | nothing |
| Then Enter | | `--select` goes out, and the element refuses it, so the app can say why |

The arrow does not click the tab, and that matters: an app that owns the state would hear a choice nobody made, and might obey it. `nextIndex` needs no change.

**What it costs.** One press more for whoever is on the way past. From the refused tab, the one of Tab and Shift+Tab that faces the selected tab stops there once before leaving the strip. An arrow from the refused tab back to the selected one sends `--select` for a tab already in front (observed). A press on that tab does the same today (reasoned), so an app that loads on the command already has to compare. The document's lines on the walk and on the stop change, and are in the patch.

**Exit.** `BUILT=1 REACH=1` on the family's probe, the *tabs* section. The control is that `disabled` is still passed over. What a screen reader says there is unknown. To back out, revert the third patch alone.

## Tabs, which panel shows

**Keep the code.** The document says what the app must do.

Take away the selected tab, or point it at another panel, and two panels show: the old one and the new (observed, [probe](../probes/element-tabs-panels.mjs)). The scout tried a repair in which the element remembers the panels it has wired and hides one that no tab names. It works, and I would not build it. The [contract](../../../specs.md#the-element-contract) says that an element keeps no state beyond what the attributes say. An app that keeps such a panel on purpose, and shows it in the same step, would be overruled. And whoever removes a tab has its panel in hand: practical-pig hides it in the same line (read). The fault shows the first time the page is tried, so it cannot be shipped unseen.

The document now says, in the ready patch:

- An app that takes a tab away, or points it elsewhere, takes the old panel away too. If the focus was on that tab, it goes to the one now selected.
- The element does not watch the panels. One that arrives later is found when something on the strip next changes.
- It writes a panel's `hidden` only when that changes. It now watches `hidden` inside the strip, and a panel there, written at every pass, would wake it for ever: the page froze in the three engines ([probe](../probes/sweep-tabs.mjs)).
- An app's own `display` on a panel outranks `hidden`, so it is written on the panel `:not([hidden])`.
- `hidden` is written by hand only on a panel whose content comes from a script too. The map said never. Tabularius does it, and is right to: without its script there is nothing in those panels to lose.

**What would change my mind.** A second tool whose tabs can be closed while selected.

**Change: a panel someone is already writing in.** A strip that marks no tab shows its first panel. If its script comes late, and she is writing in the second, that panel goes from under her hands and the next letters are lost ([review](../reviews/5-before-phase-3.md#2-a-late-tab-strip-can-take-the-rest-of-a-sentence), observed in all three). With no tab marked, the strip now selects the one she stands on, or whose panel she is in, and the first otherwise: [`places-held.patch`](./places-held.patch), a few lines of `tabs.ts` and a sentence of `tabs.md`. It keeps nothing in mind, so a strip an app draws again without its marks is covered too.

A tab the page marks wins over the focus. The mark is the app's word, and an element that overruled it would sooner or later show a panel the app had put away. The examples mark no tab, so the common case is the safe one. A page that does mark one, and has a field in another panel, looks at the focus before it writes the mark; `tabs.md` says so.

Exit: `node specs/006-next-key/probes/before-phase-3.mjs tabs`. Its controls are a disabled tab, a marked tab, nobody inside, and the app changing the tab afterwards.

One case remains: a strip inside a shadow root whose panel shows a field of the page outside, through a `slot`. The strip cannot see that field, and its letters are lost (observed, all three). No tool does this.

**Not taken up.** A strip that scrolls does not follow a selection the app makes out of view. Nobody is known to have a strip that overflows. Following the address, manual activation and vertical tabs were settled before.
