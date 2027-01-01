# The pages

Twenty-seven recipes, three ground pages, one on taking an element alone, one on how things were tried, and an index. All in `docs/recipes/`. “From” names the old recipe, in [the study](../006-next-key/recipes/README.md), and its [card](./notes/cards/). “Add” is what the strangers and the cards found missing.

## Getting about

All were written by 1 January 2027; the last column is what each was asked to add.

| Page | The question | From | Add |
| --- | --- | --- | --- |
| `link-tab-or-radio` | A link, a tab or a radio button? | place-answer-or-view, the first half | Done, in the pilot |
| `tabs-folds-or-headings` | Tabs, folds, or plain headings? And a link into a closed one | all-or-one-part | What older browsers do with a shared `name` |
| `sidebar-drawer-or-dialog` | Beside the page, or over it? | keep-this-beside-me, the aside | The CSS that pins a dialog to an edge |
| `filters-beside-a-list` | Filters that stand beside a list and fold away on a phone | keep-this-beside-me and place-answer-or-view, in part | Nearly all of it: one markup, a form sent with GET, the count of results |
| `menu-or-links` | A menu, or a list of links? | what-else, the table and the near misses | `aria-haspopup`; what a menu must do, as a list to check against |
| `tree-or-nested-links` | Do the arrows look, or choose? | look-before-choosing | The roles and keys of a tree |
| `a-page-changed-by-script` | The address, the title, Back and the focus when nothing loads | place-answer-or-view, the second half | The script for a small router, on the page, and what a framework's router must be asked for. Writing after the `#`: `location.replace` adds no step for Back, `location.hash` adds one each time |

## Asking

| Page | The question | From | Add |
| --- | --- | --- | --- |
| `radio-select-checkbox-or-switch` | Which control asks this? | which-of-these, the table | A switch with no stylesheet |
| `one-answer-changes-the-next` | A list that depends on another answer | which-of-these, the script | What the server checks |
| `decimal-numbers` | A comma or a point in a figure | one-and-a-half | [Done: the model](../../docs/recipes/decimal-numbers.md) |
| `picking-a-day` | A date field, or a list of days? | the-day, without the calendar | A day taken meanwhile |
| `suggestions` | Suggest, and still take a new word | one-you-never-stocked, the plain half | What a native `datalist` does when a word is chosen |
| `help-beside-a-field` | A hint, a fold, a popover or a tooltip? | explain-while-i-type | A tooltip, in code |
| `read-only-or-disabled` | A value that cannot be changed, and why | whose-value, the first half | |
| `inherited-values` | A value inherited until somebody changes it | whose-value, the second half | The server's side |
| `errors-under-the-field` | The browser refuses | refused-and-corrected, the script | How its script and the server's few lines live on one page |
| `refused-by-the-server` | The server refuses | refused-and-corrected, the server's part | Done, in the pilot |
| `what-a-refused-form-keeps` | What comes back filled in, and what never does | New: split from the page above | Done, in the pilot |
| `sent-twice` | A form sent twice, or nobody knows | did-it-take | The plain Save that needs no key; how a key is made and how long it is kept |

## Lists and tables

| Page | The question | From | Add |
| --- | --- | --- | --- |
| `select-all` | What does “select all” select? | all-of-these | Rows that cannot be chosen, in the count; the version with no filter first |
| `table-or-grid` | Who owns the arrow keys? | read-work-or-write, the first half | The keys of a grid, as a list to check against |
| `reordering-rows` | Move a row without dragging it | read-work-or-write, the move | The server's side |
| `late-empty-or-failed` | An old answer, no answer, an empty one | what-i-asked-for | The four kinds of nothing, from [empty](../../src/components/empty.md) |
| `delete-or-undo` | Ask first, or offer a way back? | let-me-have-it-back | The same for a row of a table |
| `focus-after-removal` | Where the focus goes when its place is gone | put-me-back | |

## Telling

| Page | The question | From | Add |
| --- | --- | --- | --- |
| `where-a-message-goes` | A line, an alert, a toast or a log? | tell-me-what-happened | |
| `changed-by-somebody-else` | Two people, one record | tell-me-what-happened and let-me-have-it-back, the conflict | The whole script on one page |

## The ground

The first three are done, in the pilot. What the recipes link to instead of saying it again. From the old index's shared facts and [what is said more than once](./notes/repeated.md).

| Page | What it holds |
| --- | --- |
| `what-a-form-does` | Enter and the first button, `type`, forms in forms, hidden, read-only and disabled, what a script changes in silence, reset, Back |
| `focus-and-keys` | Who takes the focus and who loses it, held keys, the button WebKit does not focus, keys that belong to the browser, `disabled` or `aria-disabled` or absent |
| `names-and-announcements` | Name it once, a drawing is not an announcement, the live region that must be there first, when to interrupt, lists that stop being lists, never colour alone |
| `one-element-alone` | Taking one of our elements without our stylesheet: what works, and the few lines of CSS each needs. Tabs, menu, tree, combobox, table |
| `how-it-was-tried` | The engines and dates, everything that was not tried, in one list, how to run the checks, how to copy and how to cite |

## Left behind

The calendar, the shell when it narrows, the menus of a row and at the pointer, the late list of the combobox and its chips speak of our elements. Whatever their pages lack moves there. The rest stays in the study.
