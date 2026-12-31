# Explain this while I keep typing

“How many kilos may I still put in?” Only this page can tell her, so the words stay on it. “How do I weigh them?” She may know already, and if not, the summary says where to look. One fact decides: **can she go on without these words?** If she can, ask how long they must stay in view.

The near miss is a definition against instructions. She reads what a batch is, once, and it may close. She follows how to weigh while she types, and it may not.

The reason an answer was refused belongs to [It said no](./refused-and-corrected.md); a panel to consult while working, to [Keep this beside me](./keep-this-beside-me.md).

## The page

All three ways, to compare them. Take only what your words need, right after the field they explain.

```html
<form action="/batches" method="post">
  <p><label for="weight">Fruit, in kilos</label>
    <input id="weight" name="weight" inputmode="decimal" aria-describedby="room">
    <span id="room">The pan takes 4 kg at most.</span></p>

  <details>
    <summary>How to weigh the fruit</summary>
    <p>Weigh it whole, before peeling.</p>
  </details>

  <p><button type="button" popovertarget="batch">What is a batch?</button></p>
  <div popover id="batch">A batch is what goes into the pan at one time.</div>

  <button>Save</button>
</form>
```

```css
#batch { inset: auto; margin: 0; position-area: block-end span-inline-end; position-try-fallbacks: flip-block }
```

`aria-describedby` ties the sentence to the field; it does not enforce the 4 kg. Do not point it into a closed `details`: the paragraph gave Chromium an empty description, and the `details` itself only its summary.

Keep `type="button"`. Without it, this button [sends the form](./README.md#a-button-says-what-it-is) and opens nothing.

The style opens the popover under its button, or above it when there is no room. The kit's stylesheet does this already. Unplaced, it opened mid-window and could hide the field, at 390 by 700 px and at 320 by 256, a window at 400% zoom. Placed, a definition of one sentence left the field clear, but one of five opened above and hid it. Give long words to `details`. The rule needs [Chrome 129, Firefox 147 or Safari 26](https://github.com/mdn/browser-compat-data/blob/main/css/properties/position-area.json) (read). In an older browser the popover still opens by its button, but it does not turn upwards, and may cover the field or lose words past the edge (observed, with the rule cut to what such a browser keeps).

## What stays

| | Back in the field by click or tap | Back by keyboard |
| --- | --- | --- |
| Sentence | there | there |
| `details` | open | open |
| `popover` | closed | open, until Escape |

All three work without script. In WebKit, Tab reached the summary but passed over the popover's button; Option+Tab reached both.

The price of hiding words is hers. Coming back with Shift+Tab selects what she had typed, and the next key replaces it. The price of showing them is room on the page.

## The tooltip

It explains nothing she needs. It belongs to a button that shows only an icon, and the kit asks it to say more than the button's name. First try writing the name on the button. Without script it appeared only in Chromium, and an emulated tap showed it in no engine, with the kit's script or without (observed).

One Escape should close one layer. Inside a dialog, a popover of kind `auto` or `hint` did so. A `manual` one let the dialog close first. The [kit's tooltip](../../../src/components/tooltip.md) writes `hint`, so in Firefox and WebKit one Escape closes the hint alone. In Chromium the browser's own `interestfor` closes both, and no word of ours cures that ([observed](../probes/recipe-explain-while-i-type-trial.mjs)).

## The proof

The page and what stays were observed on [the specimen](./explain-while-i-type.html), which adds a tooltip, by [its probe](../probes/recipe-explain-while-i-type-trial.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Descriptions were read in Chromium only.

Unknown: a long press on a real phone, what a screen reader says, and whether Tab in an installed Safari passes over the button. Each needs a person to try it.

I recommend the sentence; then `details`; a popover only for a definition. A field needing two paragraphs of essential explanation would change my mind, though I would first try to simplify the question.
