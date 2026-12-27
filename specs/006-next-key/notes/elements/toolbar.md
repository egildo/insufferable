# Toolbar

## The answer

Yes, and one rule is enough. The map's two conditions fix `aria-disabled`, but a focused button that becomes `disabled` then takes the whole toolbar out of Tab, which the shipped module does not do. The one rule needs `hidden` added to the observer's `attributeFilter`.

## What I saw

All observed with [the probe](../../probes/element-toolbar.mjs), which holds the patches, in Chromium 153, Firefox 155 and WebKit 26.6.

**The stop**, with Undo first. "Lost" means Tab passes the toolbar by.

| Case | Shipped | Two conditions | One rule | Stop only |
| --- | --- | --- | --- | --- |
| Undo becomes `aria-disabled` under focus | stop on Redo; no arrow back | stays; no arrow back | stays; arrows return | stays; no arrow back |
| Every button `aria-disabled` | lost | one reached; arrows dead | all reached | one reached; arrows dead |
| First `aria-disabled` at load | stop on Redo | stop on Redo | stop on Undo | stop on Undo |
| Focused one `disabled` | stop on Redo | **lost** | stop on Redo | stop on Redo |
| Focused one `hidden` | **lost** | **lost** | stop on Redo | stop on Redo |
| First `hidden` at load | **lost** | **lost** | stop on Redo | stop on Redo |

Your lead is reproduced: the stop is written on the hidden button. A focused button that becomes `disabled` or `hidden` drops the focus to the body in every variant.

"Stop only" serves if arrows keep passing over `aria-disabled`: the stop stays unless `disabled` or `hidden`, a new one is the first enabled, and only the walk asks `isEnabled`.

**A refusal.** On an `aria-disabled` toggle, by Enter and by click, `aria-pressed` stays and a capture listener at the document hears `--press`. A `disabled` one sends nothing, under either module.

**Escape in a narrow shell.** The error comes only with the focus inside the pane: from the dock button no `focusin` follows. With `focusin` moving only the `tabindex` there is no error, the pane closes, the button says `false` and has the focus. An app writing `aria-expanded`, two buttons naming one pane, and narrow then wide all work. Your cause fits (reasoned).

**`type`**, written only on a toggle or disclosure that has none:

| In a form | Shipped | Patched |
| --- | --- | --- |
| Bold with no `type`, then Save; Enter in the field | Save; **Firefox sends nothing** | Save |
| Plain Send with no `type`, after Bold | click sends; Firefox's Enter does not | both send |
| Toggle with `type="submit"` | sends | sends |

No button that sent before is silenced.

**Modified arrows.** Shipped, Alt, Control and Meta with Left, Right, Home and End are cancelled and move the focus, like a plain arrow. An early return in `#onKeydown` leaves them alone. WebKit then left the page on Control or Meta with Left, probably Back (reasoned). The guard's test is a browser probe; if `keys.ts`'s owner moves it into `nextIndex`, `test/keys.test.ts`.

**Also.** At 320 px it wraps to three rows. Right to left, Left goes to the next button. A range input inside keeps its arrows, Home and End, and is its own Tab stop; button arrows skip it.

## What surprised me

The two conditions make `disabled` worse: in the observer the button still matches `:focus`, so it keeps a stop it cannot use (reasoned).

In WebKit a dock click sometimes fails, patched or not. The cause is the shell's: with its custom states held in a field, as the recipe's shell patch does, twenty tries gave no failure. The probe holds that line while it tests Escape.

## What I could not settle

- Whether installed Safari has this WebKit failure.
- Whether installed browsers go Back by key after the early return.
- A button hidden by CSS or a hidden parent: the one rule reads only its own attribute.
- What a screen reader says on an `aria-disabled` button.

`toolbar.md` and `toolbar.ts`'s head comment say `aria-disabled` leaves the walk; both would change.
