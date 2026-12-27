# Let me have it back: a stranger's build

**The answer.** The recipe builds: a held Enter removed one piece, exchanged a figure once and never deleted, in all three engines. Three things lose work or contradict the text: the reset snippet stops at a chosen file, an address that says "saved" deletes a later draft, and in Playwright's WebKit one Tab from the line does not reach the way back.

[The page](./let-me-have-it-back-built.html) is a choir's Sunday programme on plain HTML; [the probe](./let-me-have-it-back-built.mjs) plays the server with post, redirect, get. Engines: Playwright's Chromium 153, Firefox 155, WebKit 26.6, alike unless said. Held Enter is repeated `keydown`, not a keyboard.

## What I saw

Differed from the recipe:

- **observed** The reset snippet, with a file input in the form, throws on restoring it. Every control after it stays reset. The recipe says only that the file cannot be put back.
- **observed** WebKit: one Tab from the removed line went to the next text field, past every button, so Tab then Enter restored nothing. The recipe says the way back is one Tab away.
- **observed** Reset, then "Put my answers back", with Take theirs between: the tempo stays at theirs, not the kept 66. The snippet holds the field that the exchange replaced.
- **observed** Take theirs, then Reset: the field returns to the old 60, while the notice still reads "Replaced: 60".
- **observed** After "Close for good", one more Enter opens the same code again. "Shown once" is not true of the markup.

Guesses:

- **observed** `id="saved"`: the recipe names the element but not how long the page carries it. I used `?saved`. A second note was stored, and returning to that address removed it. In Chromium and WebKit a reload also emptied the field.
- **reasoned** `draft:/notes` is one key per address, so two notes or two people on one browser share it.
- **observed** Save with the notice unanswered sends the old figure and writes over theirs.  **reasoned** The server cannot compare: nothing sent says which version she saw.
- **observed** "Keep mine" removes the whole `aria-describedby`. A field with a hint of its own would lose it.
- **reasoned** The answering page after "Put back": the recipe shows only the removed line. I focused the restored line, which says only the piece's name, so no words say what happened.
- **reasoned** Reset: no button is shown for `back`. Its wording, timing and focus are open.
- **reasoned** The page after a deletion, and its focus, are not described.
- **reasoned** "Make a key" opens a key already in the page. A real one comes from the server, and the recipe does not say how that answering page opens a modal dialog.

Two readings:

- **reasoned** "The list and the notebook need no script" can mean no script of yours, or any browser. Both rest on `commandfor`. **observed** With JavaScript off the question opened.
- **reasoned** "`autofocus` only in the page that answers the press": after a redirect that page has an address, and reloading or bookmarking it answers again.

As the recipe says:

- **observed** Held Enter: Take off removed one; Take theirs exchanged once; Keep mine sent nothing more; the question opened and closed without a post.
- **observed** Cancel has the focus. Escape does nothing to the code. Close asks, Go back returns, Escape on the question keeps the code, five Escapes left it open.
- **observed** The draft survived Escape and a reload, and was gone after saving.

## What surprised me

- **observed** Playwright's WebKit 26.6 reports `closedBy` support. **read** Browser compatibility data gives [Safari 27.3](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLDialogElement.json). This engine does not try the older Safari path.
- **observed** Firefox kept the second note in the field across a reload, by restoring the form, although the stored copy was gone.

## What I could not settle

- Whether installed Safari skips the buttons: it has a setting for Tab. One minute by hand.
- What a screen reader says of the focused line, and of a `role="alert"` already there at load.
- Safari before 27.3: needs that browser.
