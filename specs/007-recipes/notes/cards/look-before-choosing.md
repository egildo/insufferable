# Card: look-before-choosing

A reader's card of [the recipe](../../../006-next-key/recipes/look-before-choosing.md), 1 January 2027. Line numbers are that file's.

**Question.** Should arrow keys select as they move, or only on Enter? Do I need a tree view or are nested lists of links enough?

**Answer.** If arriving at an item costs something to undo or wait for, arrows should only look and Enter choose; and nested links with details are enough until lines are many, deep or act on something else.

**Advice.** one page as it is, reworded. It is short, one decision with a plain and a widget answer; only the last section needs rewriting.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 11 | 26 | Nested links with a details branch and a script that opens the branch named in the address | no | no | recipe-look-before-choosing-repaired.mjs takes it from the .md and runs it without the kit stylesheet |
| 48 | 24 | insufferable-tree with a cancellable --select and a status line | works only with it | no | recipe-look-before-choosing-repaired.mjs takes it from the .md; loads the kit stylesheet and tree.js |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 46 | take the kit's tree, which owns the roles and the keys, rather than write one. | reword |
| 80 | The tree specimen has the lines. | reword |
| 84 | Tabularius lets them, because a file seen costs nothing. | drop |
| 84 | The kit's tree has no such setting: the app listens for the arrows itself, and calls navigate() | drop |
| 86 | It does cost something. That function writes the address, and three arrows written that way add three steps to Back | reword |
| 86 | WebKit's limit on such writes is real (observed) | reword |
| 90 | Specimens of the links and the tree. Probes of both blocks above | move to the evidence |
| 96 | A tool whose people read every line in turn, with instant answers and Back left alone, would change my mind. | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 3 | Selection may follow focus only where arriving costs nothing to undo or wait for; the APG warns against it where each move waits. | read, with a source |
| 40 | Nested lists of links with details need no widget: Tab looks, Enter follows, Space opens; the price is a Tab stop per line and no type-ahead. | stated bare |
| 46 | Radio buttons change their answer on arrow keys and send nothing until the form is submitted. | observed |
| 78 | A tree built by script is, before the script, a plain nested list with nothing selectable, and its aria- attributes mean nothing. | observed |
| 86 | Writing the address on each arrow adds Back steps; history.replaceState adds none, and WebKit limits how often it may be called. | observed |
| 92 | Playwright's WebKit skips links on Tab without Alt; installed Safari is unknown. | observed |

## Said elsewhere

- src/components/tree.md:22 arrows move focus and select nothing: agrees
- src/components/tree.md:23 type-ahead and keys: agrees
- src/components/tree.md:28 without script, nested lists and nothing sent: agrees
- src/components/tabs.md:67 tabs select on arrows (automatic activation): agrees with line 5

## Missing for a stranger

- A tree of one's own, or which roles and keys it must have (only 'the APG' at line 90)
- What tabularius and navigate() are
- The code for restoring focus after rows are redrawn is only in a specimen
- Why the WebKit limit matters: the number is only in the README (a hundred writes in ten seconds)

## No longer true of the kit

Nothing found.
