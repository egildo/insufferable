# What an element writes on a button, and what it promises about a name

## The answer

Both should change. Where an element writes `command` and finds no `type`, it should write `type="button"`: that revives markup already copied. An invented name should promise only that nothing else in its tree has it when it is written. An example with `type` is enough for new pages; an `id` on the element is harmful, because pasted twice it kills the second strip.

## What I saw

The [probe](../../probes/element-commands-and-ids.mjs) ran in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. Repairs were text patches on the built modules.

| Case (observed unless said) | Who acts |
| --- | --- |
| **Type.** As shipped, in a form, Bold, sort and tab do nothing. With the type written all three work and nothing is sent | Kit |
| Enter in a field: Firefox "clicks" the dead Bold and sends nothing. With the type it saves | Kit |
| Plain Save in the toolbar still sends; an explicit `type="submit"` stays | nobody |
| Before the script, and on buttons given no command (a chip's remove, a menu item), a typeless button still sends | writer |
| **Position.** A tab or node put in front: two ids used twice, both first panels named Quince | Kit |
| A number never used again fails on restored HTML. A name taken only if free works | Kit |
| **Two prefixes.** The second strip is dead. `this.localName` cures it; so does `ins-` with taken numbers skipped | Kit |
| Nothing in the kit or your two tools addresses a numbered `ins-` name (read, by search) | nobody |
| **Clone** after the original: the copy is dead, toolbar and table too. Before it: the original is dead | Kit |
| Strip cloned without its panels, once renamed, drives the original's panels | writer |
| `innerHTML` put back in place works. Saved beside a new strip, the saved one is dead | Kit |
| Pasted twice, no strip `id`: the second works but drives the first's panels | writer |
| Pasted twice, with a strip `id`: the second is dead | writer |

The [probe](../../probes/element-commands-and-ids.mjs) ran in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, with text patches on the built modules. A form with authored ids and types behaves the same shipped and repaired.

HTML says a typeless button with a command, inside a form, is no submit button, and its [activation](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns before sending the command (read). So writing the type takes nothing away (reasoned).

The repairs, smallest first:

1. After `aim` in `tabs.ts`, `toolbar.ts` and `table.ts`: `if (!button.hasAttribute('type')) button.type = 'button';`.
2. Tab and row ids: count up from the position while the name is taken.
3. The element's name: take a new one also when a generated one is taken. `aim` must then treat a generated `commandfor` as its own, so a page that points a tab at another strip by such a name is overridden (reasoned). A copied tab needs a new id too.

`set` is written eight times, `aim` three.

## What surprised me

- A press in the copy does not move the first strip. It reaches it, is refused as a stranger's button, and nothing says so.
- A page's own `command` on a typeless toolbar button is unheard today; writing the type revives it.
- `localName` is not needed for two prefixes, so your ruling in [decisions.md](../../../../decisions.md) that generated ids keep `ins-` can stand.

## What I could not settle

- Whether some page removes `command` to make a button submit again. The written type would stop it.
- `combobox` and `menu` build ids the same way; not run.
- The third repair was run with `localName`, not with `ins-` kept. A real pattern must not spell out `insufferable-`, which the prefix rename would miss (reasoned).
- Shadow roots, installed browsers and screen readers: not tried.
