# Look before choosing, built by a stranger

## The answer

The links half builds from the recipe alone and does what it says on its own markup, with three gaps in the script. The tree half cannot be built from it: it sends the reader to the kit's [tree](../../../../src/components/tree.md), gives no markup, and states only part of the behaviour, so the tree here is hand-written and mostly guessed.

[The page](./look-before-choosing-built.html) is an article with the recipe's nav and script unchanged, then a form that files a note in a folder. [The probe](./look-before-choosing-built.mjs) ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, and every line held in all three.

## What I saw

Where what happened differs from the recipe, or goes past it:

- **observed** "Opens its branch" opens only the nearest one. With a branch inside a branch, the outer stays closed and the current line stays hidden.
- **observed** A link to another page has no fragment. On an address with no fragment, every such link gets `aria-current`. "Each line is a place to go" allows those links.
- **observed** "The script only marks the current line": the mark cannot be seen. Weight, colour, underline, background and outline are the same before and after. The recipe gives neither mark, here or in the tree, a style.
- **observed** `location.replace()` with a fragment adds no step to Back, as said, but it also scrolls the page to the target. An arrow that writes the address this way moves the person. `history.replaceState()` neither adds a step nor scrolls, and does not fire `hashchange`, so the script marks nothing.
- **observed** Tab, Enter, Space on a branch, arriving at `#jars` and Back behaved as described. In WebKit, Tab skipped the links and Alt+Tab reached them.

Where I had to guess:

- **The tree's document.** Roles, nesting, the single Tab stop, and how a row that holds rows is drawn.
- **The tree's keys.** How a branch opens. What Space does outside a typed name. What Home, End, Right, Left and a click do. I took the usual tree keys, and a click chooses.
- **Letters.** How long a pause ends a word, and whether the search starts on the current row or the next.
- **"The app cancels `--select`".** Nothing says what `--select` is: a command, an event, an attribute. My page only declines to move the selection.
- **"The app says why".** Where, and whether it is announced. I used a `role="status"` line.
- **The search field.** Whether it filters or jumps, and whether its result is looked at or chosen. Inside a form, Enter in it would send the form. I made Enter focus the first match and choose nothing.

Where two readings were possible:

- **"The app remembers the row by its own key and focuses it again."** Always, or only if focus was in the tree? Always would pull a person out of a text field, against "Don't move me". I chose the second, and it held (**observed**). Open branches and the selection must survive too, and go unmentioned.
- **"Today Space scrolls the page … and so does an arrow at either end."** A fault in the kit's tree to prevent, or behaviour to accept? I prevented it, and my page held still (**observed**). I did not run the kit's.
- **"The choice may follow the focus"** and **"Links first, then a tree where Enter chooses".** The recipe shows no markup or keys for a choice that follows, so only the second can be built.
- **"Each row writes the address."** A fragment, a path or a query? Only a fragment keeps the page: `location.replace()` with a path or query loads it again (**reasoned**).

## What surprised me

- **read** The linked [Authoring Practices section](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_selection_follows_focus) does warn against following where each move waits. Its examples are tabs and a single-select listbox. The "either way" for trees is in the [tree pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/), which the recipe does not link.
- **read** The same section lets Enter or Space choose when selection does not follow focus. The recipe says Enter, and leaves Space in a tree unsaid.

## What I could not settle

- **unknown** Whether the kit's tree matches my guesses. Its source would settle it.
- **unknown** Screen readers and installed Safari, as the recipe says. My tree was checked only by its accessibility snapshot.
