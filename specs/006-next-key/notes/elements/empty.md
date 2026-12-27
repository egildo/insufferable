# Empty: scout's note

## The answer

Keep, with more than the document to mend: two selectors leave `h5` and `h6` quiet. The one example cannot be copied for the other three nothings, since its sentence would be false and its buttons dead without a script.

## What I saw

Probe: [`element-empty.mjs`](../../probes/element-empty.mjs). "All three" is Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**The four sentences.** **observed** (all three, script off) Each link goes where it says; the `mailto:` address was only read. The shipped buttons go nowhere; the same button inside a form sends it.

```html
<div class="empty">
  <h2>No recipes yet</h2>
  <p>Write down the first one.</p>
  <p><a href="?new">New recipe</a></p>
</div>
<div class="empty">
  <h2>No recipe matches “marmalade”</h2>
  <p><a href="?">Show all recipes</a></p>
</div>
<div class="empty">
  <h2>You cannot see these recipes</h2>
  <p>Ada keeps this notebook. Ask her for access.</p>
  <p><a href="mailto:ada@example.org">Write to Ada</a></p>
</div>
<div class="empty">
  <h2>We could not load the recipes</h2>
  <p>There may be some.</p>
  <p><a href="?q=marmalade">Try again</a></p>
</div>
```

**read** No kit sheet styles `.button`, though `empty.css` names it, so `<a class="button">` is an ordinary link.

**Levels.** **observed** (all three)

| Box | `h1` | `h2` | `h3` | `h4` | `h5`, `h6` |
| --- | --- | --- | --- | --- | --- |
| 600 px | 47 px | 29 px | 21 px | 16 px | 16 px, quiet |
| 280 px | 21 px | 21 px | 21 px | 21 px | 16 px, quiet |

The repair is `:is(h1, h2, h3, h4)` to `:is(h1, h2, h3, h4, h5, h6)` at lines 42 and 53 of `empty.css`. Tried on a copy of the built sheet, it changed the colour and font of `h5` and `h6` only.

**Bare sentence.** **observed** `div.empty > p` is dashed, centred and 94 px tall in a 600 px box; a plain line is 24 px. `p.empty` gets nothing from the kit.

**Arriving late.** **observed** (Chromium only)

| Put where | In a live region |
| --- | --- |
| an ordinary `div` | nothing |
| a `role="status"` there from the start | heading, words and button; `atomic=true` |
| outside, beside a status line | the line only |

**reasoned** The second may read out the whole block, button included; a labelled `section` adds a region with the heading's name. The least is one status line, present from the start, and a `div.empty` outside it.

**Where the list was.** **observed** (all three) The focus was on the last row's button.

| Form | Plain table | `grid` |
| --- | --- | --- |
| in place of the table | body | body |
| row with a spanning cell | body | the link in that cell |
| after a table with no rows | body | the header cell "Act" |

**reasoned** The app should send the focus to the field that adds, else the list's heading outside the box. The heading inside, with `tabindex="-1"`, is right only when the box replaced that one too.

**Room.** **observed** (all three) A long German label and an unbroken word, in 280 px and at 320 px with a 200% root font: nothing sticks out, no sideways scroll. Without the class it scrolls. The dashed edge stays in forced colours (Chromium, Firefox).

## What the tools write

**read** A text search of the repositories under `Codeberg`, and almendron.

| Where | Form | Which nothing | Act |
| --- | --- | --- | --- |
| practical-pig, welcome | box, `h1` | nothing opened yet | two buttons |
| giufa, document | box, `h2`, line | none made | named in words |
| tabularius, two places | box, `h2` | not found; none made | a link; none |
| almendron, seven places in code | `p.empty` | none made, none chosen, unreadable | none |
| practical-pig panes, about 50 uses (some are notes) | `p.none` | none, none chosen, reading, failed | none found |
| tabularius, about 25 uses | `p.dim` | none, not read, not asked | none |
| giufa, lanes and times | `div.none` | filtered away, none yet | named in words |
| BelType studio | `li.msg` | none made | none |

None says "you may not see it".

## What surprised me

- The quiet sentence far outnumbers the box. **reasoned** It sits in panes, where a 94 px box would be wrong. That argues for a plain `p`, not a smaller box.
- There are more than four nothings: nothing chosen, not asked.
- In a narrow box every level is 21 px, so an `h4` grows. In a pane with several places, use no heading.

## What I could not settle

- What any screen reader says for the three late forms.
- Installed browsers, a real contrast theme.
- Whether a status inside the box, filled after the box arrives, is better than the line beside it. Not run.
