# The village hall page, the stranger's second

A Sonnet agent was given the first page and the report on it, the packed kit as it stands after [the ten refinements](../README.md#what-was-accepted), the published documents and the example app, in an empty room. The task: the requests for a village hall, answered by two people, one at a kitchen table and one on a phone, who last month said yes twice for one Saturday. Their colour is wine red, and the corners of what they print are square. [Its page](../stranger/second-page.html), [its config](../stranger/second-page.config.json) and [its shape](../stranger/second-page.shape.tokens.json), and four pictures: [one request](../stranger/second-one-1280-light.png), [halfway through an answer, in dark](../stranger/second-half-1280-dark.png), [a telephone request refused](../stranger/second-call-refused-390-light.png) and [the list on a phone](../stranger/second-final-390-light.png). A second Sonnet agent, who had not seen it made, then took each of its own rules away and used the page for its task.

To see it run: `insufferable init` in an empty folder with the package installed, then the page as `index.html`, the config as `insufferable.config.json` and the shape file as `shape.tokens.json`, and `insufferable build`.

**It is evidence and not an app.** The reviewer found that “Change these details” can still move a yes onto a day that is given, that the confirmation of a new request stands far below on a phone, and that a day in the past is refused with the wrong words. All three are the page's own.

## What it shows

- **The theme is a few lines:** a hue, one colour and the example's shape file gave a wine, square page in both schemes, with no rule of its own for colour, focus or state.
- **Chosen, focused and refused are told apart at a glance, in light and in dark.** That rests on the ring being in the ink, which the guide advises and the example app does.
- **The whole task runs from the keyboard** in Chromium, Firefox and WebKit: a telephone request in 79 or 80 keys with what is typed, a refused answer corrected, Escape back to the row.
- **Nothing under 4.5 to 1,** at rest, with the dialog open and with an answer refused, in either scheme, measured in Chromium.

## Every rule it still needed

| Its own rule | Verdict |
|---|---|
| A column in the middle, off the phone's edge | The page's own |
| Title and buttons, filter and search, on one line that wraps | The page's own; at 200% text its title needs `min-inline-size: 0` |
| No margin on the title and the line of text in those rows | The page's own |
| Room under its warning | The page's own: the kit leaves the space between two blocks to the page |
| Wide text fields in the dialog | The page's own |
| The facts of a request in two columns | The page's own: the kit draws no bare `dl` |
| `overflow-wrap: anywhere` on a row's name | **The kit's.** In an English page Chromium and Firefox break no name at a hyphen, and a very long one pushes the last column away. [The table's page](../../../src/components/table.md) now gives the line; the rule is for Egildo to judge |
| “Recorded” in a plain `div`, not a note | **The kit's.** Under a wine red a plain note and a danger note were one box. The guide now says what to set |
| Sort cancelled and done by the page; the focus given a place when a row has gone; the reasons under the fields | Documented, and done as the documents say |

## The first page's workarounds

| Then | Now |
|---|---|
| A full width for the table | Gone inside `<insufferable-table>` |
| A skip button to Save, a script to scroll a field clear of a bar | Not met: the dialog's own footer stays, and no field was found covered |
| The browser's ring on a title that takes the focus | Gone: it is the kit's |
| Long words in a row's name | Only for names, as above |
| The browser's grey file button | Met again |
| A mark for “changed, not saved” | Not met |

## What it asks of the kit

Both pages ask for the first two.

1. **Less room round a dialog's words on a phone:** 34 px at each side of 390. At 200% text it is 68, and the dialog scrolls sideways under a button of three words. [Mended](../README.md#dialogs-on-a-phone) the same day.
2. **The file button drawn as the others are.**
3. **A long name in a row that breaks anywhere,** without crushing the names of a wide table, which is why that rule was refused.
4. **A word when an element's own name is used under a prefix.** `insufferable-table` in an app whose prefix is `hall` does nothing and says nothing. The guide says to rename; the developer missed it.
5. **A reason under a field whose label wraps it,** shown in the field's document, and not in the recipe alone.
6. **An example app that is an app,** with a list, one record and a form that refuses.

## Not checked

A screen reader, a real phone and its keyboard, installed browsers, print and right to left. Forced colours were looked at on a phone's width and 200% text in Chromium only.
