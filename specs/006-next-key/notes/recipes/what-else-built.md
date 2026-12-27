# What else can I do with this? Built by a stranger

**The answer.** The recipe can be built from, and on a page with no form around the rows its keyboard table held where I tried it. Inside a form, the markup as printed fails: no button has a `type`, so **Actions** opens nothing, the menu's items send the form, and Enter in a text field presses Ada's **Duplicate**.

[The page](./what-else-built.html) is an article with the links, the passage, two orders as a list inside a delivery form, a note field in each, the split button and the search. [The probe](./what-else-built.mjs) ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## What I saw

Where I had to guess, or could read two ways:

| Place | The question | What I did | Evidence |
| --- | --- | --- | --- |
| Every `button` | The recipe never says `type="button"` | Added it to all but **Save** and the dialog's two | observed, below |
| Rows that are not a table | The scripts name `tbody` and `tr` | Used the list and `[data-order]`, and returned early where there is no row. The printed lines would throw there | reasoned |
| "must also ignore it" | No code. It names only P, but the pointer and Shift+F10 listeners hear the field too | Guarded P only | observed |
| "heard only by a row's button and its menu" | The sentence, or the code, which listens to the whole row | Kept the code | observed: P on a link in Ada's row marked her order paid |
| "Add this to the script above" | The block has its own `script` tags | Put it all in one script | reasoned |
| Where **Find a command** goes | Not said | After Printing, outside the form | reasoned |

Where what happened differed from the recipe, or it is silent:

- **Actions in a form, as printed**, opens nothing in all three (observed). The [HTML standard](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) says a button with `commandfor` and no `type`, inside a form, does nothing (read).
- **The menu's items, as printed, are submit buttons.** With the menu opened by script, **Duplicate** submitted the form. **Delete** did not open the dialog (observed).
- **Enter in a note field, as printed,** presses Ada's **Duplicate**, the form's first submit button. With `type="button"` it presses **Save** (observed, both ways).
- **Right click in a note field** opens the order's menu and takes away the browser's, with its Paste (the taking observed, the Paste reasoned). Links and selected words keep the browser's menu, as written (observed).
- **After a command from the search**, the focus is on **Find a command** in Chromium and Firefox and on the page in WebKit (observed). The recipe does not say where it should be.

What held (observed, three engines): Enter, Down and Up on the button; Down, Up, Home, End, Escape and Tab in the menu; Enter on an item; Delete then Escape; a pointer press on the unavailable item; the right button opening on release; Shift+F10 and the menu key; Tab past the last link; `details` staying open on Escape; the search running its command once; and before any script, the menu opening with each item a Tab stop. WebKit's two exceptions appeared as described. With the line that focuses the source taken out, WebKit ended on the page and the others did not, as described.

## What surprised me

The failure in a form is silent: no page error, and **Actions** merely does nothing. A list of orders with checkboxes or fields is very often a form. The recipe's specimen and copied-markup probe could pass without meeting this.

## What I could not settle

- Whether the menu's module should write `type="button"` itself. It could not help the **Actions** button, which is the page's own, nor the time before the script arrives.
- Click outside, the one-menu claim, the `div` around items, the `grid` table and the 200 rows: not tried.
- Long press, installed browsers and screen readers: unknown, as the recipe says.
