# Five records that disagree

## The answer

For a yes or no and for one of several, a `select` or radio buttons whose first choice is "Leave as they are" keeps leave and change apart, with no script, and the way back is in the same control. For free text it fails at one step: a note never touched and a note emptied on purpose arrive as the same `note=`. A "Change the note" checkbox keeps them apart, at the price of more presses, and of script to disable the field.

## What I saw

Observed means [the probe](../../probes/recipe-all-of-these-disagree.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said. Each form was really sent, with the five ids.

The candidates: **select** and **radios** have "Leave as they are" first; **tick** has a "Change …" checkbox before each field; **mixed** is one `indeterminate` checkbox; **buttons** is one submit button per act.

| observed | select | radios | tick | mixed | buttons |
| --- | --- | --- | --- | --- | --- |
| Untouched, sent | three empty fields | three empty fields | no field | no field | pressing is the change |
| Keys, one field (Season) | 6 | 8 | 8 | n/a | 2 (Ripe) |
| Keys, three fields | 7 | 9 | 13 | n/a | not possible |
| Back to leave, by keys | yes | yes | yes, untick | no: cycles ticked, unticked | none once sent |
| Required note left alone | blocks | blocks (reasoned) | sent | n/a | n/a |
| Without script | holds | holds | see below | shows unticked, not mixed | holds |

Keys include Tab and Enter, not typed text. Pointer presses (reasoned): two per select, one per radio, checkbox or button.

- observed (control): mixed sends nothing; one Space sends `ripe=on`, a second nothing, as untouched.
- observed: emptied under tick arrives as `change=note&note=`; untouched arrives as nothing.
- observed: a required `select` whose leave option has `value=""` blocks the form. With `value="leave"` it is sent.
- observed: a `pattern` on the note passes while left alone and blocks a bad value until erased. Under tick, unticking also releases it, because a disabled field is not validated.
- observed: Reset returns select and radios to leave. Under tick, the script must also listen for `reset`; without that the fields stay enabled and `season=Spring` is sent.
- observed: ticking "Change the season" and choosing nothing sends `Spring`. Ticking "Change ripe" and doing nothing means "not ripe".
- observed: without script, tick sends `season=Spring&note=` untouched. A server that reads `change` still knows to ignore them. A season chosen without ticking is then dropped.
- observed: Enter submits from every field tried, except that Firefox does not submit from a `select`.
- observed: with buttons, Enter in a note field in the same form presses the first one, and "Mark 5 as ripe" is sent. Buttons cannot combine two changes, carry text, or be checked before sending.
- observed (accessibility tree only): each control has its role and name; the mixed box reads `checked=mixed`; disabled fields read `disabled`. "2 ripe, 3 not ripe" appears only because I wrote a paragraph. No control carries it.

### All and none, outside a table

Five checkboxes, two buttons as in BelType's testbench against one box above the group.

| observed, clicks | two buttons | box |
| --- | --- | --- |
| Everything, from none or some | 1 | 1 |
| Nothing, from some | 1 | 2 |
| Nothing, from all | 1 | 1 |
| All but one, from none or some | 2 | 2 |
| All but one, from all | 1 | 1 |
| Shows when some are ticked | nothing | `mixed` |
| After Reset | nothing to go wrong | still mixed with none ticked, if it was mixed |
| Given a `name` by mistake | never sent | `pick=on` when all; nothing when mixed |

The mixed mark never asks to be answered: the form is sent with it showing. A button lacking `type="button"` submits the form (both observed).

## The shortest markup that worked

```html
<label>Season <select name="season"><option value="">Leave as they are</option><option>Spring</option>…</select></label>

<fieldset><legend>Ripe</legend><label><input type="radio" name="ripe" value="" checked> Leave as they are</label><label><input type="radio" name="ripe" value="Yes"> Yes</label>…</fieldset>

<fieldset><legend><label><input type="checkbox" name="change" value="note"> Change the note</label></legend><label>Note <input name="note"></label></fieldset>
<!-- script: fieldset.disabled = !legendBox.checked, on change and after reset. A checkbox in the legend stays enabled. -->

<button name="ripe" value="Yes">Mark 5 as ripe</button>
```

## What surprised me

Tick was not shorter when most fields are left alone: 8 keys against 6. The two buttons were not worse than the box; they won "nothing from some".

## What I could not settle

- unknown: what a screen reader says, and whether it announces a fieldset that becomes enabled.
- unknown: real pointer counts in native select popups, and installed browsers.
- unknown: emptying a season ("no season") was not run. Reasoned: one more option.
