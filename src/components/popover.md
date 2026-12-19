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

- **Opened and closed by the platform:** `toggle-popover`, `show-popover` and `hide-popover` commands, light dismiss, Escape, and focus handed back to the button. An app that wants to know listens for `toggle`.
- **The surface** is the menu's, wider and padded (`ins.popover`): raised, a hairline, the raised shadow, at most `ins.size.measure.3` wide. What it holds is laid out in one column, spaced by its gap, its children with no margin of their own.
- **Placed by anchor positioning** under its button, at its start, flipping above when there is no room, as the menu is.
- **A panel that must be answered is a dialog,** and a list of actions a menu; the popover is for what a person may glance at and leave: a form of two fields, a colour, a definition.
- **An `aside` is left alone.** The shell makes its side panes popovers below a width and draws them itself.
- **Named** by its heading, `aria-labelledby`, or by `aria-label`. It has no role of its own: an app that opens it as a dialog says `role="dialog"`.
