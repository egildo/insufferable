# Read it, work down it, or write in it: the trial

Specimen: [`read-work-or-write.html`](../../recipes/read-work-or-write.html). Probes: [the trial](../../probes/recipe-read-work-or-write-trial.mjs) and [the trap](../../probes/recipe-read-work-or-write-trap.mjs). Both exit 0.

## The answer

Yes. One page gives each table its own keyboard with a plain table, one `grid` attribute, or a form with ordinary fields, and each kept its promise in Chromium 153, Firefox 155 and WebKit 26.6. Before the script, reading and writing work and the sort, Finish and Move buttons do nothing. The trap is a sortable header inside a form: there its buttons never sort, and in Firefox they also swallow Enter.

## What I saw

All **observed**.

| Part | Result |
| --- | --- |
| Read | No Tab stop. The tree names the table by its caption and gives five `rowheader`s, the total's among them. |
| Another order | Up and down, the total in `tfoot` stays last. Control: a total in the `tbody` moved to the middle. |
| Work down | One Tab stop. Down, Space, Down, Right, Enter tick order 41 and open order 42. End, Enter finishes it and the focus is on order 43's Finish. Control without `grid`: 13 stops, Down does nothing, and finishing drops the focus to the page. |
| Write | Each field is named "Vranja Kilograms" and so on. Three corrections and the save take 9 keys from the first field. An empty weight is refused and holds the focus, from any field. Enter in the second field saves all four. Down turns 7 into 6.9. |
| Put first | Three presses take order 44 to the top with the focus on that button. A fourth does nothing. Control: moving the pressed row drops the focus at the first press. |
| Script off | Sort, Finish and Move do nothing but still look pressable. Select all ticks only itself. Part 3 is 13 Tab stops. The form refuses an empty weight and sends all four. |
| 390 px | No sideways scroll of the window. |

Enter in a field, with another button earlier in the form:

| Earlier button, no `type` unless said | Chromium, WebKit | Firefox |
| --- | --- | --- |
| A row's `Remove` | presses Remove | presses Remove |
| The same, `type="button"` | saves | saves |
| Sort title, before `table.js` | presses the title and submits | the same |
| Sort title, after `table.js` | saves | presses the title: nothing saves, nothing sorts |
| Sort title, after `table.js`, mouse click | does not sort | does not sort |
| Sort title, `type="button"` | saves; a click sorts | saves; a click sorts |

**Read.** The HTML standard's [button activation behaviour](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early for a button in a form whose `type` is absent, before it looks at `commandfor`. So the failed click is what the standard asks. The Firefox difference appears only when `command` is added by script; written in the markup, Firefox saves like the others. A stale default button as the cause is **reasoned**.

The repair is `type="button"` on every sort title and every button in a row.

## What surprised me

- `table.md` shows sort titles as `<button>` with no `type`. Inside a `<form>` that markup never sorts, with or without script, and the page does not say so. Its "Without script" sentence, that sort buttons do nothing, is also untrue inside a form: they submit it.
- Enter does press a row's own button. That is plain HTML, not the kit.
- The first row's Move up, left enabled, keeps the focus and is silent. What a screen reader says is **unknown**; by the tree nothing is announced after any move (**reasoned**: the page has no live region).
- In the screenshot (Chromium), a row header is set small and grey with the header's stronger line under it, and sits higher than its figure. `table.md` says a `th` in the body is drawn as a header. It looks like a fault.

## Hard to write from the documents alone

- **Write in it.** No page shows fields in a table, a field named by two headers, or what a button's `type` does in a table inside a form.
- **Put this one first.** The documents have nothing on reordering.

## What I could not settle

- Installed Safari, Firefox and Chrome, and any screen reader.
- Whether a person correcting a column expects Enter to go down. Here Enter saves the whole table; only a watched person would settle it.
