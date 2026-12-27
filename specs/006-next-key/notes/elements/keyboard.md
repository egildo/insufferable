# The keys an element takes that are not its own

## The answer

Today every element but the table's grid and the calendar takes Alt, Control and Command chords that no pattern names, and only the grid leaves alone a key that the app has already cancelled. The rule on trial is right with three amendments: Shift stays out of it (the combobox alone leaves Shift+Up and Down), Tab is not under it, and each named chord is written in its own handler.

## What I saw

All **observed** with [`probes/element-keyboard.mjs`](../../probes/element-keyboard.mjs) in Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, under Playwright; all three agreed. "Taken" means the element cancelled the key. The rule was patched into `dist/` as served.

| Element | Shift | Alt, Control, Command, each | With the rule (Shift out) |
| --- | --- | --- | --- |
| tabs, toolbar | Left, Right, Home, End | the same four | Shift only |
| toolbar, vertical | Up, Down, Home, End | the same four | Shift only |
| menu | Up, Down, Home, End | the same four | Shift only |
| menu button | Up, Down | the same two | Shift only |
| tree | four arrows, Home, End, Enter | the same seven | Shift only |
| splitter | Left, Right, Home, End, Enter | the same five | Shift only |
| grid | none | Control+Home and End only | unchanged |
| calendar | arrows, Home, End, Page Up and Down | none | unchanged |
| combobox, closed | Up, Down, Escape | the same three | Shift, and Alt+Up and Down |
| combobox, open | Up, Down, Enter, Escape | Up, Enter, Escape; Down with Control and Command, not Alt | Shift, and Alt+Up |

Negative control: plain keys did the same with and without the rule.

- **No exceptions** breaks two named chords: Control+Home and End in the [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), Alt+Down and Up in the [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). The calendar's Shift+Page Up survives because Shift is out.
- **Shift in the rule** breaks two things. Shift+D no longer finds "Damson" in the tree. In the menu, Shift+Tab leaves the menu open with the focus back on its button.
- **Shift matters in the combobox.** In a plain field, Shift+Up and Down select to the start and the end. The combobox takes both. It also takes Command+Up and Down, which move the caret to the ends.
- **A key the app cancelled in the capture phase** still acts on every element listed but the grid. With the rule, on none.
- **Down on a menu button** in a grid or a vertical toolbar moves and also opens the menu. With the rule it only moves.
- **A composition** (synthetic events, `isComposing` or `keyCode` 229): today the combobox's Enter, Down and Escape act, and so does the tree's letter. With the rule, none.
- **Read:** an input method gives [`keyCode` 229](https://w3c.github.io/uievents/#determine-keydown-keyup-keyCode) on `keydown`, and [WebKit's event order](https://bugs.webkit.org/show_bug.cgi?id=165004) on macOS is reported wrong (title only read). Keep both tests.
### Where the rule lives

One pure function in `keys.ts`, one line in each handler (the menu has two), one test in `test/keys.test.ts`.

```ts
export const notOurs = (e) => e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey;
```

The exceptions stay where they apply: the combobox lets Alt+Up and Down through and returns on Shift+Up and Down; the grid lets Control+Home and End through and keeps its Shift test; the calendar needs none; the menu's Tab line goes above the test.

The exported functions need no new argument. **Read:** `practical-pig` and `tabularius` use `keys.js` only through built copies of the kit. The [sample listbox](../../../../manual.md) in `manual.md`, section 6, needs the same line.

## What surprised me

- The rule takes away Alt+Down on a menu button, which opens the menu today. No pattern names it there. Plain Down, Enter and Space remain.
- Control+Enter and Command+Enter on an open combobox choose the option and are cancelled, so an app's "send" shortcut never arrives. The rule returns them.
- Alt+Up on a closed combobox opens the list at its last option. The pattern names Alt+Up only for an open list.

## What I could not settle

- What an installed browser does with a chord the element lets go.
- A real input method; none was run. **Reasoned:** a tree row is not editable, so no composition should start there.
- Whether Control+Enter left to the field then submits the form, engine by engine.
