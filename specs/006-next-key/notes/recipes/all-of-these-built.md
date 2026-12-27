# All of these, built by a stranger

## The answer

The recipe can be built as written. In all three engines its table under *What the person sees*, its Enter behaviour, its *Paid* warning and its change form came out as it says. The places that made me guess are the larger “Select all 40 orders”, the data and filter behind that table, and what the server does with a press that has no `order`.

Page: [all-of-these-built.html](./all-of-these-built.html): the document inside a navigation, an article and a second section for the change form, without the kit. Probe: [all-of-these-built.mjs](./all-of-these-built.mjs): Playwright's Chromium 153, Firefox 155 and WebKit 26.6, with and without script. It exits 0, and its cases that must come out the other way did (boxes not disabled, Delete written first, `pageshow` line removed).

## Where I had to guess

| Place | What is missing | What I did |
| --- | --- | --- |
| *What the person sees* | It uses *Unpaid only*, orders 41 to 46 and a paid 43. The document has a search box, orders 41 to 43 and an unpaid 43. Typing “paid” in the search box shows no rows (observed) | Added an *Unpaid only* box and three rows, with 42 and 43 paid |
| *Unpaid only* itself | Whether it reads *Paid* as ticked now or as loaded, and whether a tick on *Paid* filters again at once | Read it as ticked now. A new tick hides nothing until the filter next runs |
| “Select all 40 orders” | What kind of button, where the hidden field sits, what the count says, whether the rows and the header's box tick, whether it replaces “Print all 40 orders” or joins it | A `type="button"` beside it, hidden without script. The count says “All 40 orders chosen” and no box changes, so the header reads clear over an order to delete all 40 (observed) |
| *Leave the rest as they were* | Nothing in the document leads to the change form. It is about trees, the table about orders | A separate section of the same page |

## Where two readings were possible

- **A press with no `order`.** The document says it “does nothing and says so; it never means all of them”. “Print all 40 orders” with nothing ticked sends no `order`, and so does Delete after “Select all 40 orders”, as `scope=all-40` (observed). A server written from that sentence alone would refuse both. Presumably `do=print-all` and `scope` are the exceptions (reasoned).
- **“If several acts may follow”.** This page has two, Print and Delete, yet the document shows the single-act form, “Print all 40 orders”.

## Where what happened differed

- **Reset without the handler.** The header's box stays mixed, as said. The count also goes blank, because a reset empties an `output` (observed). With the `setTimeout` handler it reads “None chosen”.
- **Enter on the header's box** also presses Print (observed). The recipe speaks of row boxes only.
- **The `pageshow` line** changed the outcome only for Back in Chromium, where removing it sent 41 and 44 under “None chosen”. Firefox and WebKit filtered correctly without it (observed).
- **The pages linked.** The form standard does skip disabled and unticked boxes and does not mention `hidden` (read). Implicit submission leaves it to the browser whether Enter submits at all, and names the first submit button as the one pressed (read). Adrian Roselli [advises](https://adrianroselli.com/2025/07/check-uncheck-all-in-a-table.html) a box outside the table unless testing says otherwise (read). The recipe reverses that burden.

## What surprised me

The browser sends a note and “Remove” together, so the recipe's refusal exists only once a server is written (observed).

## What I could not settle

The section *With the kit* was not tried: the recipe says to leave the element out of a table like this. I did not open the specimen, so I cannot say whether my guesses match it. Back in installed browsers and the count in a screen reader stay unknown.
