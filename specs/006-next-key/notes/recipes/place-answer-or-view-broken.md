# Breaking "A place, an answer or a view"

## The answer

It breaks. The heaviest claim is that tabs may remember an address for about ten lines, with nothing lost to the reader: the keyboard's Back is swallowed on a focused tab, an ordinary tab value is not restored, and a press on a disabled tab opens it. The rule "make it a page" held, though the recipe's own page numbers lose the search words.

## What I saw

All **observed** with [the break probe](../../probes/recipe-place-answer-or-view-break.mjs), Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright, alike in all three. It runs the recipe's own markup.

### Breaks that worked

| Break | What happens | Control | Smallest repair |
| --- | --- | --- | --- |
| Alt+Left or Cmd+Left, the keyboard's Back, with the keyboard on a tab | The key is cancelled and another tab is chosen | On a link the page does not cancel it | Kit: `nextIndex` in `src/keys.ts` is never told of modifiers; `tabs.ts` should leave a modified key alone |
| Tab value `età` or `by date` | The address holds `et%C3%A0`, `by%20date`; reload shows the first tab | `date` is restored | Compare with `encodeURIComponent(tab.value)`, or decode the hash |
| Press on a tab with `aria-disabled` | It opens. The lines write the address, and `follow()` then selects what the kit refused | Without the lines the press is refused | Both the listener and `follow()` skip a disabled tab |
| Kept address of a tab since disabled | It opens | — | Same |
| A second strip, with the same lines | One address holds one choice: reload forgets the first | — | Say: one remembering strip to a page |
| The page's own "Find a jar", with By date in front | The answer opens on By variety | — | Say it |
| Page number 2 on the answer to `?q=quince` | `?page=2`: the words are gone | — | Say the server writes `?q=quince&page=2` |
| `<base href="/recipes">` in the head | Pressing a tab loads `/recipes#order=date` | No base: stays | `location.replace(new URL(..., location.href))` |

The first is the worst. The recipe leaves the keyboard on the tab and promises that Back leaves the page. **reasoned**: an installed browser does not go back once the page cancels the key; headless engines have no Back shortcut to prove it. Cmd+[ is not affected. The same `nextIndex` serves other kit elements, not tried here.

The recipe does name the disabled limit ("test for it before writing the address"). It gives no line for it, and does not say that the tab then opens.

The `<base>` break is rare. The first three are not.

### Attempts that did not work

| Attempt | Result |
| --- | --- |
| `icon.js` refused | Previous and Next are still drawn |
| `tabs.js` refused, with a kept address | Both lists show |
| Right to left, arrows | Left goes forward and the address follows |

Right to left has one small fault: Previous sits on the right and still shows `chevron-left`, pointing inward. The kit's [pagination page](../../../../src/components/pagination.md) leaves the icons to the app; the recipe writes them as if fixed.

### Two links

- [ARIA `aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current): **read**, one mark in a set is a *should*. Holds.
- [HTML focused area](https://html.spec.whatwg.org/multipage/interaction.html#focused-area-of-the-document): **read**, a document's focused area stays the same when it stops being fully active. It supports the sentence for a kept page only, and does not mention Back.
- Also [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-a): **read**, says to remove `href` from a disabled link. Holds.

## What surprised me

The recipe says Chrome and Safari keep a text field's focus, and leaves out that Firefox fails the same test. **observed** with [the wpt.fyi probe](../../probes/recipe-place-answer-or-view-wpt.mjs): Firefox 162.0.1 and 164.0a1 fail, firing `blur` then `focus` (18 December 2026). That sits beside "Chromium and Firefox returned the keyboard" and should be said.

## What I could not settle

- Alt+Left and Cmd+Left in installed browsers. By hand: focus a tab, press the key, see whether the page goes back.
- Whether a screen reader's own keys reach the tab handler with a modifier.
- The repairs in the table are proposed, not run.
