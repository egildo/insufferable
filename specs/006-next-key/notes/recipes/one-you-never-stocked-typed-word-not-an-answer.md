# When the typed word is not an answer

Probes: [strict list](../../probes/recipe-one-you-never-stocked-strict.mjs), [departure](../../probes/recipe-one-you-never-stocked-find.mjs), [the candidates' page](../../probes/recipe-one-you-never-stocked-find.html). "All": Playwright's Chromium 153, Firefox 155, WebKit 26.6 on a Mac.

## The answer

In a strict list, keep an unlisted word in the field and refuse only the sending. Use a `select` when the page can hold the list; otherwise a `datalist` with three lines of `setCustomValidity`, or with `pattern` and no script. For a file, build a search whose results are links.

## What I saw: the strict list

Forty names, `required`, by Enter and by Tab then Send. **observed**, all.

| | `select` | `datalist` + `pattern` | `datalist` + lines (bare or combobox) | lines that first normalise |
| --- | --- | --- | --- | --- |
| Listed name | sent | sent | sent | sent |
| Lower case, "Pesca", decomposed accent, trailing space | cannot be typed | refused | refused | listed name sent |
| Unlisted, emptied, one letter too many | cannot be typed, or unchosen is refused | refused | refused | refused |
| Without script | holds | holds | **unlisted is sent** | unlisted is sent |

- On the closed `select`, "Pe" reaches the thirtieth name, "Pèsca".
- `pattern` holds only if every name is escaped exactly. An unescaped dot accepts "Fxlli". An unbalanced bracket, or a needless `\-`, makes the check accept **anything**, silently. **read**: an [invalid pattern is dropped](https://html.spec.whatwg.org/multipage/input.html#the-pattern-attribute).
- WebKit, bare `datalist`: after a listed name typed in full, the first Enter sends nothing.
- Normalising on `change` comes before the form is checked. Names differing only in accents would need another rule (**reasoned**).

## What I saw: the departure

A is a `get` search form with links, improved by script. B is the combobox with `filter="none"`, ignoring trusted `change`. **observed**, all unless said.

| | A, links | B, combobox |
| --- | --- | --- |
| Partial or exact name, Enter | results page, no departure | nothing happens, one hit or many |
| Down, Enter | Down does nothing; Enter as above | departs |
| Keys to the only hit | Tab, Tab, Enter (WebKit: with Alt) | Down, Enter |
| Partial name, leave | nowhere | nowhere |
| Escape | Chromium, Firefox clear; WebKit kept the text | closes, then empties |
| Modified click | new tab (WebKit's middle click opened here: **unknown** in Safari) | Meta-click departs in the same tab; middle click does nothing |
| Copy the address | the link has `href` | the option has none |
| Back after arriving | field keeps the text, links remain | field is empty |
| Focus on arrival | on the target (no script, WebKit: body) | on the target, out of the field |
| No script | works from the server | nothing |
| `change` per choice | unused | one, untrusted |

- **Module never arrives**, WebKit: a file chosen from the native list sends a **trusted** `change`, so B's app ignores the choice. Chromium, Firefox: **unknown**.
- **B told by the value instead** (act when it equals a path): the exact name plus Enter departs, and so does **merely leaving the field**. The native choice then works.

## The search over commands

B in a `dialog` with `form method="dialog"`, all engines, **observed**.

- Enter with no option reached **closes the dialog and runs nothing**, with or without a Close button, even with "Print" typed in full.
- Down, Enter runs once when the app ignores trusted `change` or empties the field. With neither, Chromium and Firefox run it twice; WebKit once.

## What the departure owes that a word in a form does not

Address; Back, and the field then; focus on arrival; new tab; no script; Enter with no option reached; leaving that goes nowhere. I **propose a split**.

## Read

- The APG lets Enter on a selected suggestion [perform a default action](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (guidance).
- HTML's [`search`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-search-element) may hold quick-search links; a page of results belongs in the main content. [`type=search`](https://html.spec.whatwg.org/multipage/input.html#text-(type=text)-state-and-search-state-(type=search)) is a text field.
- Algolia Autocomplete chose options, and so [rebuilds the new tab](https://www.algolia.com/doc/ui-libraries/autocomplete/core-concepts/keyboard-navigation) with its own Cmd or Ctrl with Enter. No reason given for options.

## What surprised me

- Escaped correctly, `pattern` needs no script.
- Against the brief: the plain form is not as fast. It costs one key more with script, and a page load without.
- [The map](../../map/answers.md), "It must be one of yours", starts too high: a bare `datalist` does.

## What I could not settle

- Native popups in Chromium and Firefox, installed Safari, screen readers, touch.
- Whether a form of links with the combobox over it serves both; not built.
