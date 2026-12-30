# Overlays

Toolbar, menu, popover, dialog, drawer and tooltip. The person says “let me do something here, and put me back where I was.” All six answer in an ordinary window, with a mouse, in Chromium. What fails is the return, the small window, and what the documents promise. No new part is needed.

| Element | Disposition | In a line |
| --- | --- | --- |
| [Toolbar](#toolbar) | change | Undo keeps the focus when it has nothing left to undo |
| [Menu](#menu) | change | It closes first and acts after, so a dialog knows where to return |
| [Popover](#popover) | change | It stays inside a small window |
| [Dialog](#dialog) | change | In a low window the title and the actions scroll; Enter saves |
| [Drawer](#drawer) | keep the code, correct the document | It is for looking and leaving, not for working beside |
| [Tooltip](#tooltip) | change | One Escape closes the hint, and leaves the dialog |
| [Menu and toolbar, what is unavailable](#menu-and-toolbar-what-is-unavailable) | change, ruled 27 December | They can, it says why, and it refuses |

## What the family shares

**The place to return to.** The platform hands the focus back to whatever had it at the opening. It fails when that thing is already gone, or never had the focus. The menu fails in both ways, and is repaired. In the other cases the document says what the app must do.

**The small window.** A page enlarged to 400% on an ordinary screen is a window of 320 by 256 px. There the popover and the menu run off the edge, and the dialog's title and actions leave nothing between them. The menu and the popover take one rule. The dialog takes another. In a window of 1280 by 800 nothing moves.

**`type="button"`.** Inside a form, a button with a `command` and no `type` [does nothing when pressed](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) (read). The toolbar writes the command itself, so it writes the type too. The menu does not, because an item may be there to send the form. Every example gets the type.

**The edits are written out,** as one patch for each element against `cda1976`: [toolbar](./overlays-toolbar.patch), [menu](./overlays-menu.patch), [popover](./overlays-popover.patch), [dialog](./overlays-dialog.patch), [drawer](./overlays-drawer.patch), [tooltip](./overlays-tooltip.patch). Each applies alone, and holds the code, the document and the page. [Reach](./overlays-reach.patch) goes on top of the toolbar's and the menu's, after its ruling. Built on a copy, alone and beside the ready patches of the other families, the kit compiles and its 108 tests pass. The patches leave out `dist/` and `CHANGELOG.md`.

**Needed first, from the shared family.** The toolbar and the menu import `notOurs` from `src/keys.ts`, as [the tabs do](./places.md#what-the-family-shares). It says whether a key is somebody else's: already used, part of a chord, or typed into an input method. Without it these two patches do not compile.

**Tried twice over.** Two agents reproduced the cases and tried to break the changes ([toolbar, menu and popover](../notes/elements/overlays-tried-1.md), [dialog, tooltip and what is unavailable](../notes/elements/overlays-tried-2.md)). What they found is repaired in the patches, and the repairs are proved in [`tried-overlays.mjs`](../probes/tried-overlays.mjs): each case fails with the repair taken out and holds with it, in the three engines.

**One proof.** [`element-overlays-lead.mjs`](../probes/element-overlays-lead.mjs) builds two copies, before and after, and states both answers for each case. All 341 hold in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. With `--built` it holds the repository's own `dist/` to the answers after: today it fails in every engine. Name the parts that are built: `node probes/element-overlays-lead.mjs --built toolbar menu`. Unless a line says otherwise, everything below that is called observed was seen there. No screen reader, finger or installed browser was used.

**Order and ownership.** `notOurs` first. One worker takes the menu and the popover, since they share a rule. One takes the toolbar with the shell's repair in [the panes' plan](./panes.md), since Escape in a narrow pane passes through both. One takes the dialog and then the drawer. The tooltip stands alone. `manual.md`, `dev/index.html`, `dev/demo.html` and `examples/app/index.html` are also in other families' patches: whoever integrates applies them one at a time.

## Toolbar

**Change.** A button that spends itself must not lose its place.

**Case and evidence.** Someone presses Undo until nothing is left.

| | Today | After |
| --- | --- | --- |
| Undo becomes `aria-disabled` under the focus | The Tab stop goes to Redo, and the arrows do not come back | The stop stays |
| Every button is `aria-disabled` | Tab passes the whole toolbar by | It stops at the first |
| The first button has `hidden` | Tab passes the whole toolbar by | It stops at the next |
| A toggle inside a form is pressed | Nothing | It turns |
| Escape in a pane of a narrow shell | An error in the console, and the pane closes | It closes |
| Alt with an arrow, to go back | The toolbar takes the key | The browser has it |

All observed, in three engines.

**After.** The stop stays on its button unless that is `disabled`, `hidden` or gone. A new stop is the first enabled button, or else the first that can be reached. The arrows still pass over `aria-disabled`: that is the part which waits. Two edits need a word:

- **When the focus moves, only the `tabindex` is written.** Today the element also shows and hides panels then. Escape sends the focus to the dock while the pane is still closing, and the browser refuses.
- **`toggleAttribute('hidden', !expanded)` replaces `target.hidden = !expanded`.** The element now watches `hidden`. A panel that stands inside the toolbar would otherwise wake it for ever.

The document tells the page to write `aria-disabled` on such a button, not `disabled`. A focused button that becomes `disabled` or `hidden` drops the focus to the page, and no element can stop that ([scout's note](../notes/elements/toolbar.md)).

**Declined.** The map's two conditions, one for the walk and one for the stop, without `hidden`. A focused button that becomes `disabled` then takes the whole toolbar out of Tab.

**Order.** `toolbar.ts`, `toolbar.md`, `dev/toolbar.html`. Then [`panes-late.patch`](./panes-late.patch), which holds the shell and this: the button already in focus when the script arrives is the stop.

**Exit.** `pnpm build`, `pnpm test`, and `--built toolbar`. The controls: a button written `type="submit"` still sends, a plain arrow still moves, and a `disabled` button still gives up the stop.

**Remaining risk.** A button hidden by a stylesheet, without the attribute, is not seen. To back out, revert the patch alone.

**Tried.** All six rows and the controls, before and after. Two things were found and are left as they are. A button whose `command` the app wrote, with no `type`, is still dead in a form: the toolbar types only toggles and disclosure buttons. And a panel standing inside the toolbar, hidden by the app while its button still says `aria-expanded="true"`, is now shown again, because the attribute is what the element follows. Not tried: a screen reader, an installed browser.

**Changelog.** *The toolbar keeps its place.* A button that becomes `aria-disabled` keeps the Tab stop; a hidden one is passed over; a toggle in a form works; chords are left to the browser.

## Menu

**Change.** “Delete”, then “Cancel”, must end on the button it began from.

**Case and evidence.**

| | Today | After |
| --- | --- | --- |
| An item opens a dialog, then Escape | The focus is on the page | On the menu's button |
| The button is clicked, then Escape, in WebKit | On the page | On the button |
| Three buttons open one menu | It always has the first one's name | The name of the one that opened it |
| A press on a disabled item, on a line, or between two items | The menu stays, and its keys are dead | The focus stays, and so do the keys |
| Down on its button, in a vertical toolbar | Moves on, and opens the menu too | Moves on |
| Nine items at 320 by 256, from twelve places | Never whole, and the last item is out of reach | Whole and within reach in all twelve |
| An item wider than the window | Its end is outside | It wraps |

All observed, in three engines unless named. The fifth line's *today* is read from the code.

**After, in the module.**

- **It closes before the item acts.** The click is heard in the capture phase, on its way down to the item, and the menu closes there. The focus is then back on the button, and the dialog remembers it. Today it closes on the next turn, when the dialog has already remembered an item about to vanish. Closing in today's listener is not enough: a dialog opened by a listener on the item still ends on the page ([scout's note](../notes/elements/menu.md)).
- **It gives the focus to what opened it,** just before opening, from `event.source`, but only when the focus is nowhere or around that button. WebKit does not focus a clicked button. An app that opens the menu from a text field keeps the caret there, and gets it back on Escape, also when the app refuses the opening.
- **It is named by what opened it,** if that names the menu in `commandfor`. Opened from a row, it keeps the app's name, as practical-pig's does (read).
- **It cancels a press that is not on an enabled item.** Its scrollbar is left out by measurement. In WebKit a cancelled press still drags one; the other two drew no scrollbar to try.

**After, in the sheet.** [The sketch](../sketches/menu.html) holds the rules. The menu is as wide as its longest item, and never wider or taller than the window; past that it wraps and scrolls. When neither side of the button has room, it stands across it. A `kbd` states its own width, or WebKit breaks an item that fits.

The scout proposed a smallest width of 16rem. It cures the squeeze, and widens a menu of two short items from 69 to 256 px in an ordinary window. `max-content` cures it and moves nothing.

**After, in the document.** One menu for each row, beside its button, with the record's key in its `id`. The items are direct children and buttons only, for things to do and not places to go. A text field inside a menu can no longer be clicked into. `showPopover({ source })` when an app opens it. An app's own listener on an item now finds the menu closed.

**Left open.** Whether the button should say `aria-haspopup`. Wait until someone has heard it in a screen reader.

**Order.** `menu.css` with `popover.css`, then `menu.ts`, `menu.md`, `dev/menu.html`.

**Exit.** `--built menu`. The controls: a custom command still goes out, a press outside still closes, an opening the app refuses moves no focus (a click has already moved it, natively, in Chromium and Firefox), and at 1280 by 800 no edge moves by more than 2 px (none at all without a shortcut).

**Remaining risk.** In a window lower than the menu, it covers its button until it closes. An app that looked at the open menu from an item's listener would find it closed; none was found in practical-pig. To back out, revert the patch; the popover's stands without it.

**Then.** The recipe [What else can I do?](../recipes/what-else.md) carries its own lines for the focus and the closing. They become unnecessary.

**Tried.** The dialog, button, naming, press and vertical-toolbar cases, the two windows, and the focus condition with its refusal. Not tried: touch scrolling of a long menu, a shadow root, a screen reader.

**Changelog.** *The menu closes before its item acts,* so the focus returns to its button after a dialog. It takes the name of the button that opened it, stays inside the window, and keeps its keys after a press on a disabled item.

## Popover

**Change,** in the sheet and the document.

**Case and evidence.** Someone reads a definition on a phone, or enlarges the page. At 390 px the panel is squeezed into whatever room is on one side of its button, and in one place of twelve covers it. At 320 by 256 it is 87 px wide and 1,094 high at worst, and its last control cannot be pressed from any of the twelve. After, it is whole and pressable from all twelve, and never narrower than 250 px. At 390 it no longer covers its button. At 1280 by 800 no edge moves. Observed, in three engines; see [the sketch](../sketches/popover.html).

**After, in the sheet.** The menu's rule, with the popover's own greatest width:

```css
overflow-wrap: break-word;
grid-template-columns: minmax(0, 1fr);
inline-size: max-content;
max-inline-size: min(t(insufferable.ins.popover.maxInlineSize), calc(100dvw - 2 * t(insufferable.ins.popover.marginBlock)));
max-block-size: calc(100dvh - 2 * t(insufferable.ins.popover.marginBlock));
```

And two more places to try, after the three it has: `block-end, block-start`. The browser's own rule for popovers already scrolls them.

The menu's `overflow-wrap: anywhere` is not used here: in a table inside a popover it split words in two, at 1280 by 800 as well. With the two lines above, words stay whole, a word longer than the panel still breaks, and a table wider than the panel scrolls sideways inside it.

**After, in the document.**

- The example gets `role="group"`. A `div` has no role, and [ARIA allows no name on one without](https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited) (read).
- Tab goes out of it and leaves it open, over what comes next. A page that minds closes it.
- Without anchor positioning it opens in the window's top corner. The document and the manual said “where the browser puts a popover”.

**Declined.** An element that closes the popover when the focus leaves. A manual popover must stay, and only the app knows which it wants.

**Order.** With the menu's sheet. Then `popover.md`, `dev/popover.html`, one line of `manual.md`.

**Exit.** `--built popover`.

**Remaining risk.** In a very low window it covers its button. Standing across the button, it may touch the window's side. To back out, revert the patch.

**Tried.** The two windows, the table and the long word. The twelve places are held by the family's probe. Not tried: a scrollbar that takes room, as on Windows.

**Changelog.** *The popover and the menu stay inside the window.* A panel wider or taller than the window wraps and scrolls.

## Dialog

**Change.** Two rules in the sheet, and an example that does what a person expects of Enter.

**Case and evidence.**

| | Today | After |
| --- | --- | --- |
| Six paragraphs at 320 by 256, a title of sixteen words | None can ever be seen whole | All six can |
| Six fields in their place, reached by Tab | Not counted | None is left covered |
| A word longer than the title's line, at 390 px | The dialog scrolls sideways | The word breaks |
| The document's example: Enter in the field | Nothing | It saves |
| The same: where it opens | On Close | In the field |
| The same: the form's answer | The field is outside the form | The field is in it |

Observed, in three engines; see [the sketch](../sketches/dialog.html). At 1280 by 500 the title and the actions still stick.

**After, in the sheet.** Before `dialog::backdrop`, and with `min-inline-size: 0; overflow-wrap: anywhere` on the title:

```css
@media (max-height: 30rem) {
  dialog > header, dialog > footer, dialog > form > footer { position: static; }
  dialog { scroll-padding-block: t(insufferable.ins.dialog.padding); }
}
```

A media query cannot read a token, so 30rem is written there and explained. The document names no figure, because the test wants a token beside each.

**After, in the document.** The fields stand inside the `form method="dialog"`. Cancel is a `type="button"` that closes, so Save is the only button that submits, and Enter presses it. These sentences join it or replace a wrong one; the evidence is in [the scout's note on leaving](../notes/elements/dialog-leaving.md):

- **Closing keeps what was typed,** so a dialog that only holds words asks nothing.
- **`returnValue` lasts.** Read it at `close`, then clear it, or Escape repeats the last answer.
- **`cancel` can be refused once.** A second Escape closes.
- **The focus goes back** only to something that can still take it.
- **Tab does not reach the page behind,** though it may leave for the browser's own controls.
- **A message to hear while it is open** stands inside it.

**The question changes.** “Discard the draft?” asks someone to confirm a loss that need not happen: closing empties nothing. It becomes “Delete the Quince notebook?”, “All fourteen pages go, for everyone who reads it. No copy is kept.”, **Keep it** with the focus, and **Delete the notebook**. It stands in the page, the drawing, the index, the button's page, the demo and the example app. The Arabic says the same, and an Arabic reader should read it.

**Order.** `dialog.css`, `dialog.md`, `dev/dialog.html`, then the question in the other files. Run `pnpm figcraft` afterwards, since the drawing's words change.

**Exit.** `--built dialog`. It reads the example out of the document and presses it.

**Remaining risk.** The line at 30rem is a near miss. Just above it, at 320 by 481 to 568, a title of sixteen words still leaves fields covered, up to 75 px, and in WebKit one by 202 px at 568; the dialog is there exactly as it is today. With a title of three words nothing is covered beyond 1 px, except one field by 28 px in WebKit at 568. The document asks for short titles. A higher line would unstick the title in ordinary windows. In a window tall and narrow, such as 320 by 640, a footer of three long labels wraps and still covers a field by up to 94 px ([scout's note](../notes/elements/dialog.md)). The document asks for short labels. Reopen it if a real dialog wraps. To back out, revert the patch.

**Tried.** The cases at 320 by 256, the example's Enter, the controls, and the heights above 30rem. Not tried: the sentences for the document, beyond the scout's runs; a screen reader; the Arabic.

**Changelog.** *In a low window a dialog's title and actions scroll with the rest,* and a long word in the title breaks.

## Drawer

**Keep the code.** Opened as a modal dialog it was right in every case tried, at three widths, both edges and both directions ([scout's note](../notes/elements/drawer.md)). Its sheet does not change: the dialog's rule for low windows reaches it, and no field was left covered. A line for the drawer's own padding was proposed and dropped, since with and without it nothing differed.

**The document changes.** Three sentences call it a panel “beside the page”, to be opened by `show()`. Opened so, on a page twelve rows long, it covered the button at the end of every row, ignored Escape and scrolled away. An `aside` covered none (observed by the scout). They now say:

- **A drawer is for looking or changing something, and then leaving.** What is used together with the page is an `aside`, or a pane of the shell.
- **It slides out in Chromium only.** In the other two it is gone at once.
- **Its actions do what they say.** On `dev/drawer.html` Reset only closed the drawer. It now puts the fields back and leaves it open.

**Files.** `drawer.md`, the description in `tokens/drawer.tokens.json`, one row of `manual.md` which becomes two, `dev/drawer.html`.

**Exit.** After the dialog's patch, `--built drawer`: six paragraphs of six can be seen at 320 by 256 where none could, no field is left covered, and Reset resets.

**What would break it.** An app that opens it with `show()` and lets people work behind it.

**Tried.** The low window with the dialog's change alone, and Reset on its page. Not tried: that the slide out is Chromium's alone, which rests on the scout.

## Tooltip

**Change.** The fallback for browsers without `interestfor` gets shorter and closer to the platform.

**Case and evidence.**

| Firefox and WebKit | Today | After |
| --- | --- | --- |
| Escape, on a control inside a dialog | Closes the hint and the dialog | Closes the hint |
| The pointer moves on to the hint, to read it | The hint goes | It stays |
| A tap, in Firefox | Shows the hint | Shows nothing |
| In forced colours, Chromium and Firefox | The hint has no edge | A line |

Observed. In Chromium the platform does the showing, and closes both layers with one Escape, before and after.

**After.** The element writes `popover="hint"` everywhere, and no longer asks whether the browser knows the word: one that does not reads it as a manual popover. The pointer on the hint counts as the pointer on its control. The focus shows it only where the browser would draw a ring (`:focus-visible`). The listener for Escape stays, for browsers without hints. For the edge, see [the sketch](../sketches/tooltip.html). It is a border and not a clear outline, which [the planned rule for forced colours](../notes/elements/forced-colours.md) removes.

**After, in the document.** A hint says more than its control's name, or it is heard twice: “Settings of this notebook”. It is never on a `disabled` button, where neither the keyboard nor Chromium's pointer finds it.

**Declined.** An element that leaves out a hint which repeats the name. The words are the page's, and the page can say more.

**Order.** `tooltip.ts`, `tooltip.css`, `tooltip.md`, `dev/tooltip.html`.

**Exit.** `--built tooltip`. The controls: Tab still shows it, and leaving the hint still hides it.

**Remaining risk.** A slow pointer still loses the hint in the 5 px between, in Chromium too. To back out, revert the patch. The whole fallback goes when `interestfor` is everywhere.

**Tried.** Escape, the pointer on the hint, the tap, forced colours and the controls; an unknown `popover` value reads as manual in all three. Not tried: a real finger.

**Changelog.** *The tooltip's fallback is a hint.* Where the platform has no `interestfor`, one Escape closes the hint and not the dialog under it, the pointer may rest on it, and a tap does not show it.

## Menu and toolbar, what is unavailable

**Ruled 27 December:** the arrows can reach a command that is not available, as in [the tabs' plan](./places.md#tabs-one-that-is-unavailable): `disabled` is passed over, `aria-disabled` is reached and refuses. The three must be built together.

**Case.** “Why can't I send it to Ada?” On the keyboard the item is passed over, and its reason is too faint: 2.56 to 1 in light, 2.71 in dark, where text needs 4.5.

**Who refuses.** The October ruling in [`decisions.md`](../../../decisions.md) says that an `aria-disabled` tab still sends its command, and the element's default ignores it. The menu and the toolbar do the same with a command that starts with `--`: it goes out, and whoever answers it can read `event.source` and refuse. A dialog, a popover or a form cannot, so what would reach one is stopped. One sentence covers all three: *what could not know better is stopped, and the press is still heard.*

| | The tabs and the toolbar | The menu |
| --- | --- | --- |
| A command that starts with `--` | goes out, to any target | goes out, to any target |
| Anything else the button would do | is stopped, by cancelling the click | is stopped, by cancelling the click |
| The element's own act | is refused | the menu stays open, and keeps the focus |
| The app hears | the command, or else the click, already cancelled | the command, or else the click, already cancelled |

**30 December 2026:** the table said that the menu stopped its item's command, and that the toolbar stopped one pointed elsewhere, with the click already cancelled; the author [chose otherwise](../../../decisions.md#the-next-key-fifteen-rulings).

So an app can still answer “She has no address yet.” Where the click is cancelled, its listener for clicks asks `event.defaultPrevented`. Where the command goes out, the app asks `event.source` for the attribute. A listener on the document in the capture phase runs before the element, and asks for the attribute too.

**After.** In both modules the walk and the landing ask only about `disabled` and `hidden`. In the menu these lines refuse:

```ts
if (item.getAttribute('aria-disabled') === 'true') {
  const sends = item.commandForElement && item.getAttribute('command')?.startsWith('--');
  if (!sends || (item.form && item.type !== 'button')) event.preventDefault();
  return;
}
```

The toolbar needs its own refusal too. Once the arrows reach it, Enter on an unavailable button that names a dialog, a popover or a menu would open the thing, and so would Down on a menu button. So the toolbar cancels, in the capture phase, the click on any unavailable button that sends no command starting with `--`, or that would send a form, and the tabs do the same. A menu's opening button that is unavailable opens nothing.

The reason is a `small` after the item's words. It takes the second grey, 5.05 in light and 5.34 in dark, from a new token, `ins.menu.item.reason.color`. The words stay faint. See the last case of [the sketch](../sketches/menu.html).

**Which to write.** If the person would look for the command, `aria-disabled` with the reason. If not, leave the item out.

**What it costs.** One press more for whoever is on the way past.

**Order.** After the toolbar's and the menu's patches, with [the tabs'](../notes/elements/places-reach.patch): `menu.tokens.json`, `menu.css`, `menu.ts`, `toolbar.ts`, the two documents, `dev/menu.html`. The recipe [What else can I do?](../recipes/what-else.md) then drops its `stopPropagation`, which keeps the press from the app.

**Exit.** `--built reach`. The controls: `disabled` is still passed over, an unavailable toggle still sends its command and does not turn, and an available button still opens its dialog. What a screen reader says there is unknown. How such an item looks in forced colours follows the ruling on system colours: for this item nothing changes. To back out, revert this patch alone.

**Tried.** The menu's refusals and the toolbar's reach; the dialog, popover and menu buttons that the toolbar now refuses. Not tried: a screen reader, and forced colours.

**Changelog.** *What is unavailable can be found.* The arrows reach an `aria-disabled` button in a toolbar and in a menu; it refuses, and can say why.
