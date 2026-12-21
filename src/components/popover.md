# Popover

The native `popover` attribute on a `<div>` or a `<section>`: a panel of any content, under the button that opens it. There is no custom element and no insufferable command.

```html
<button commandfor="share" command="toggle-popover">Share</button>
<div id="share" popover aria-labelledby="share-title">
  <h3 id="share-title">Share the recipe</h3>
  <label>Send to <input type="email" name="to"></label>
  <button class="solid">Send</button>
</div>
```

- **A panel that must be answered is a dialog,** and a list of actions a menu; the popover is for what a person may glance at and leave: a form of two fields, a colour, a definition.
- **Named** by its heading, `aria-labelledby`, or by `aria-label`. It has no role of its own: an app that opens it as a dialog says `role="dialog"`.

Its page is [`dev/popover.html`](../../dev/popover.html), which links back here.

## Writes

None. Whether it is open is the platform's.

## Reads

- **`popover`** on a `div` or a `section`, in either of the platform's states: `popover`, which light dismiss and Escape close, and `popover="manual"`, which stays until a command closes it.
- **An `aside` is left alone.** The shell makes its side panes popovers below a width and draws them itself.
- **No class.** It has one look.
- **`:popover-open`,** the platform's, under which it lays out what it holds in one column.
- **The tokens:** the group `ins.popover`, in `tokens/popover.tokens.json`, and nothing outside it.

## Sends

What the platform's popover sends: `beforetoggle` and `toggle`, with the `newState`. Neither bubbles; an app hears them at the root in the capture phase. It answers the platform's commands, `toggle-popover`, `show-popover` and `hide-popover`.

## Default

Closed, nothing shows. Open, the surface is the menu's, wider and padded: the raised ground, `color.raised`, in the text colour, `color.text.1`, an edge of `color.line` at `border.1` (1 px), corners of `radius.2` (13 px), padding of `space.3` (13 px) and the raised shadow, `shadow.raised`, at most `size.measure.3` (521 px) wide. What it holds is laid out in one column, spaced by `space.2` (8 px), its children with no margin of their own.

It is placed by anchor positioning under the button that opens it, at its start, `space.1` (5 px) apart, and flips above when there is no room below, as the menu does, and to the other side of the button when there is none toward the end of the line, so that near the window's edge it opens inward. The content of a popover is `space.3` (13 px) from its edge. Without anchor positioning it opens where the browser puts a popover.

## States

- **Open,** by the button's command; the platform's `:popover-open`.
- **Closed,** by the command again, by `hide-popover`, and, unless it is `popover="manual"`, by a click elsewhere, by Escape, or by another popover opening.

## Keyboard

The platform's. Escape closes it unless it is manual; Tab moves through what it holds.

## Focus

The platform's. The focus stays on the button that opened it until the reader moves on, and is handed back to the button when it closes.

## Right to left

Nothing of its own. Its placement is logical: under the button and at its start, so in right to left its right edge meets the button's.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `raised`, its text | 4.5 | 17.22 | 11.81 | gated |

The edge, `line` on `raised`, owes nothing: the shadow sets the panel off the page. The controls inside owe what they owe on their own pages.

## Without script

The same. The commands are attributes the platform reads, and light dismiss and Escape are its own.

## Not built

An arrow pointing at the button; a popover that opens on hover, which is the tooltip's.
