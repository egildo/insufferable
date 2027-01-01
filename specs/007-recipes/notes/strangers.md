# Three strangers

Each had three tasks and started from the README, 1 January 2027.

## The author of a React design system

### 1. A Save button pressed twice

Found: full answer, after opening 9 documents. Answer at: specs/006-next-key/recipes/did-it-take.md:8 (the rule), :38 (script), :81 (server)

1. README.md - the front door; followed 'Everything, by what you came for'
1. docs/README.md - index; no task list, no recipes named
1. src/components/ (listed) - looked for the button
1. src/components/button.md - the busy state: the app's handler returns; nothing on the server
1. manual.md - the method; nothing on a second press (wrong turn)
1. docs/next/README.md - promised a map of tasks and recipes
1. docs/next/1-recipes.md - a plan for recipes, not the recipes (wrong turn)
1. specs/006-next-key/README.md - a study folder; says the recipes exist
1. specs/006-next-key/recipes/README.md - 'I pressed it. Are there two now?'
1. specs/006-next-key/recipes/did-it-take.md - full answer

What stopped them:

- README.md:56 offers 'Everything, by what you came for', but docs/README.md never names the recipes
- button.md:63 covers a busy button and links to no recipe
- docs/next/1-recipes.md is called recipes but is a work plan
- The recipes sit in a numbered study folder reached through 'Plans' or 'What comes next'

### 2. A header box that selects every row, where some rows may not be selected

Found: part of it, after opening 1 documents. Answer at: specs/006-next-key/recipes/all-of-these.md:78 (count), :109 (no box); src/components/table.md:92

1. src/components/table.md - which boxes count (line 92); no words for the count; no link to a recipe
1. specs/006-next-key/recipes/all-of-these.md - found through the index already seen in task 1; full on boxes, thin on unselectable rows in the count

What stopped them:

- The count says how many are chosen, not shown or set aside. It never says how many rows cannot be chosen
- all-of-these.md:109 says do not use a disabled box; table.md:123 describes a row whose box is disabled as normal. The reason given applies only to the recipe's filter
- table.md does not link to the recipe. From cold, the route would be as long as task 1's

### 3. Four views of one record: tabs or links

Found: full answer, after opening 0 documents. Answer at: specs/006-next-key/recipes/place-answer-or-view.md:5

1. specs/006-next-key/recipes/place-answer-or-view.md - three questions that decide it
1. src/components/tabs.md - checked what the element says

What stopped them:

- tabs.md:14 says a panel is for a view nobody links to, and :107 lists an address as not built; the recipe at :118 gives tabs an address by script
- tabs.md does not link to the recipe
- The answer was quick only because the index was already known from task 1

### Reading did-it-take.md (I pressed it. Did it take?)

Words before the answer: 148. Yes, from reading. The form and script at lines 16-73 use only the platform and fetch. aria-busy draws nothing without the kit, and there is no styling at all. It needs a server that returns JSON with words and key.

- Line 8, “Before adding a key, see whether the request can name the result instead of the step”: It ends '(reasoned)'. That label is explained only in the index, line 55, not on this page
- Line 50, “the kit draws a ring for this. Nothing else depends on it”: 'The kit' has not been introduced on this page
- Line 115, “`aria-busy` and `aria-disabled` [stop nothing]”: The link goes to working notes in ../notes/
- Line 133, “Practical-pig shows the third row used for the fourth.”: A name from another project, never explained, with a path to code I cannot see
- Line 188, “repeats the breaks a stranger found in the first version of this code”: A remark about the study, not about my button
- Line 194, “| Posts received, connection used before | 2 | 10 | 1 |”: A striking claim from Playwright engines; I could not check it, and line 203 says installed browsers are unknown

Wanted and missing:

- A short version for a plain Save, which needs no key: the code shown is all about Add
- How long a key is kept, and whether it is unique per user or for everyone
- Server code or a table schema, not only a table of answers
- Anything for a page whose framework owns the form, such as React

### Reading all-of-these.md (All of these, and only these)

Words before the answer: 252. Yes, from reading. Lines 16-105 are a plain table, form and script, and rows use the native hidden attribute. A page style that sets display on tr would defeat it. The count and filter are the page's own.

- Line 12, “I recommend the first, always with a count in words.”: Who is 'I'? The page has no author
- Line 109, “An order that cannot be chosen has no box.”: This was my question, and it arrives about 680 words in, as a note under the code
- Line 196, “when people start from everything or nothing, as in the testbench”: 'The testbench' is never explained
- Line 203, “as [the map defines it](../map/working.md#the-definition)”: The definition of which box counts is sent to the study's map
- Line 207, “[Trial, about the kit before](../probes/recipe-all-of-these-trial.mjs)”: Study history and a list of probe files

Wanted and missing:

- The same thing without a filter: header box, unselectable rows and count, in a dozen lines
- Count words that mention rows that cannot be chosen, such as '2 of 3 that can be'
- What the header box is called when some shown rows have no box: 'Select all orders shown' is then not true
- How a screen reader speaks the mixed box and the count (line 215 says unknown)

### Reading place-answer-or-view.md (A place, an answer or a view)

Words before the answer: 109. The rule and the first document (lines 5-79) stand alone, and so does List or Grid apart from the segmented look. The tabs (lines 91-114) and the address script (lines 120-135) need the kit's element and its command event.

- Line 22, “All observed, with the kit's tabs.”: The comparison that persuades me was seen with an element I will not use
- Line 148, “Write links in a `nav`. The kit has no drawing of those as tabs.”: I wanted links that look like tabs, and this is where it stops
- Line 228, “The map counted one loss, the keyboard sent to the top.”: Answers a claim from a study document I have not read
- Line 228, “Firefox 162 fails: the field loses the focus, then gets it back”: Line 260 says the engines were Firefox 155; the shared tests are a link into probes
- Line 234, “The rest took [33 lines](../probes/recipe-place-answer-or-view-script.mjs).”: The code a single-page app needs is not on the page, only in a probe file

Wanted and missing:

- Tabs written without the kit: roles, keys and hidden
- The script for a client-side router, shown on the page
- The case of one record with several views, each with its own URL, said in those words

### In the end

- Never seen elsewhere: Documentation for a button that also says what the server must answer to each repeat: new key, same key with the same fields, same key with other fields (did-it-take.md:81-98). As far as I know design systems; I did not check others for this.
- Others do better: They put the guidance on the component's own page, short answer and live example first (GOV.UK is one, from memory). Here button.md, table.md and tabs.md link to none of these recipes.
- Yes, I would send a colleague, straight to specs/006-next-key/recipes/README.md and not to the repository's front page. Start them on did-it-take.md, and warn them it is long and carries the study's notes with it.

## A developer of server templates

### 1. Server refuses a form: show what was wrong, keep what was typed, where focus goes

Found: full answer, after opening 9 documents. Answer at: specs/006-next-key/recipes/refused-and-corrected.md:141

1. README.md: start
1. docs/README.md: index 'by what you came for'; no task index there
1. src/components/ (listing): looked for something about forms
1. src/components/field.md: wrong stop, line 81 gives only 'the app writes it beside the field'
1. manual.md: 'the method'; no server refusal in what I read
1. guide.md: same, nothing on refusals
1. docs/next/README.md: 'What comes next' mentions recipes
1. docs/next/1-recipes.md: wrong, draft recipes; 'The server still validates' and no more
1. specs/006-next-key/README.md: linked from docs/next line 21; points to the recipes
1. specs/006-next-key/recipes/README.md: index; 'It said no' at line 23
1. specs/006-next-key/recipes/refused-and-corrected.md: the answer

What stopped them:

- README.md lines 50-58 and docs/README.md lines 5-10 never mention the recipes.
- The way in runs through docs filed as plans (docs/README.md lines 16 and 25-27). The study title 'What the next key means' does not sound like help with a form.
- field.md line 81 and 1-recipes.md line 117 look like the answer and are not.

### 2. Delete a row, with a way to take it back

Found: full answer, after opening 1 documents. Answer at: specs/006-next-key/recipes/let-me-have-it-back.md:31

1. specs/006-next-key/recipes/README.md: line 47, 'No, not the jelly' (already open from task 1)
1. specs/006-next-key/recipes/let-me-have-it-back.md: the answer

What stopped them:

- Reached quickly only because task 1 had already led me to the index. From README.md it is the same long route.
- The example is a list, not a table row. One page of code mixes removal, an overwritten figure, a draft note and deleting a notebook.

### 3. A list with a panel of filters beside it, that works on a phone

Found: part of it, after opening 1 documents. Answer at: specs/006-next-key/recipes/keep-this-beside-me.md:127

1. specs/006-next-key/recipes/README.md: line 11
1. specs/006-next-key/recipes/keep-this-beside-me.md: decision at lines 7-11, drawer at lines 127-143
1. src/components/drawer.md: to see what the drawer does on a narrow screen

What stopped them:

- The long example is a detail panel, not filters. Filters get a dialog with one checkbox.
- Nothing shows one set of filters that stands beside the list on a wide screen and folds away on a phone.
- drawer.md line 22 says a sheet is 'not built' and that the shell draws one, which means adopting the shell.

### Reading refused-and-corrected.md (It said no)

Words before the answer: 1330. Yes, from reading the code. The server markup (lines 143-147), the style (20-23) and the script (71-136) use only the platform; the one kit variable has a fallback (line 21). The linked specimen does load the kit's stylesheet. I first knew where the reason goes at line 13 (183 words); the server case, with kept value and autofocus, is at line 141 (1330 words). I would copy lines 143-147 and add the script only if needed.

- Line 60, “A segmented control starts with a choice.”: 'Segmented control' is not explained; its link goes into the study's map.
- Line 65, “Written at every `input`, it [empties a date being typed]”: The evidence is a probe script I cannot run.
- Line 167, “The kit turns the edge red”: I do not use the kit, so I do not know what I get without it.
- Line 186, “when a season empties the variety”: Refers to another recipe's example.
- Line 211, “Controls: no recheck on `input`; no rule at the click”: Test-design shorthand.
- Line 228, “The kit should not draw this yet.”: A remark about the project, as are 'the author's tools' and 'a module'.

Wanted and missing:

- The server case first: it is the normal case for a templated app, and comes after the browser-only one and a 60-line script.
- Several server errors at once: which gets autofocus, and whether to list them at the top. I did not find it.
- A form-wide error that belongs to no field. I did not find it.

### Reading let-me-have-it-back.md (Take it away)

Words before the answer: 402. Yes, from reading the code: lines 23-116 link no stylesheet or module of the kit. I would copy the list (31-38) with its two POST forms, and the focus rule at line 135. It needs no script. The action first shows at line 10 (108 words), the markup at line 35 (402 words).

- Line 21, “only a browser that knows `commandfor`”: No versions and no fallback given here for the dialogs.
- Line 156, “The BelType studio refuses an undo”: Unknown project.
- Line 210, “practical-pig's ends when its server stops.”: Unknown project; it returns at lines 212 and 239.
- Line 222, “a callout, the last child of its [property row]”: Kit words, never explained.
- Line 224, “Two of the kit's pages teach otherwise today.”: An internal bug note.
- Line 239, “select the figure under *importo*”: An Italian label on a page I will never open, in a manual test addressed to the project.

Wanted and missing:

- The same for a table row, where the form placement and the replacement line differ. I did not find it.
- What to do when there are many removed lines, beyond one sentence at line 121.
- The list example alone, apart from the sugar figure, the note and the notebook.

### Reading keep-this-beside-me.md

Words before the answer: 151. Partly. The first document (lines 18-110) stands alone. The filter drawer (129-141) needs the kit's stylesheet to be a drawer (line 143); without it, by inference, it is a plain centred modal dialog that still opens and closes. Copied alone, its button stays hidden for ever: `<p data-js hidden>` (line 133) is only unhidden by line 108 of the other script. I knew aside or dialog at line 11 (151 words); the filter markup is at line 129 (1134 words).

- Line 10, “a pane of the [shell](../../../src/components/shell.md)”: 'Shell' is a kit element, not explained here.
- Line 149, “The dock is the kit's toolbar”: 'Dock', 'toolbar', 'splitter' and 'shell' together; I skipped the section.
- Line 230, “where tabularius and practical-pig keep their state”: Unknown projects.
- Line 245, “The kit does this since the third wave of phase 3, as ruled on 27 December.”: Project history.
- Line 254, “an altered copy of the kit before”: History of the study, with probe links I cannot check.
- Line 305, “The kit pays fifteen lines.”: A cost to the project, not to me.

Wanted and missing:

- Filters as a server form (GET, checked state rendered back, result count). I did not find it here.
- One markup for filters beside the list when wide and folded when narrow.
- The CSS to pin a dialog to the edge without the kit.
- Anything tried on a real phone; line 299 says it was not.

### In the end

- Never seen elsewhere: The table at let-me-have-it-back.md lines 137-142: how many rows a held Enter removes or restores, by where the focus is put after deletion. I know of no design system that measures that (my recollection, not checked).
- Others do better: Putting the pattern first. GOV.UK, which refused-and-corrected.md line 177 cites, has short pages per pattern with an error summary for several errors and a visible example beside the code (from my own knowledge, not opened). Here the answer is reached from README only through plans and study notes, and sits among test results and project history.
- Yes, I would send a colleague, but straight to specs/006-next-key/recipes/README.md, because from README.md they would probably not find it. The refusal and undo pages are worth copying from; the filters case is only half answered.

## A lead of documentation and accessibility

### 1. When is a button that opens a list a menu, and when only a list of links? Reason, sources, what was tested.

Found: full answer, after opening 8 documents. Answer at: specs/006-next-key/recipes/what-else.md:3-16 (sources 15 and 184; tested 182, 294-311)

1. README.md: start
1. docs/README.md: 'Everything, by what you came for'
1. src/components/ (listing): looked for a menu page
1. src/components/menu.md: short rule at line 15; no test results
1. manual.md: table of things that open, lines 94-105; not the reason
1. docs/next/README.md: 'What comes next', a guess
1. docs/next/1-recipes.md: a plan of experiments, not an answer (wrong turn)
1. docs/next, specs/006-next-key and notes (listings)
1. specs/006-next-key/README.md: pointed to recipes
1. specs/006-next-key/recipes/README.md: line 31 names the recipe
1. specs/006-next-key/recipes/what-else.md: the answer

What stopped them:

- Neither README.md nor menu.md links the recipe. The best page is reached only through 'What comes next' and a study folder.
- menu.md:15 gives the rule with one reason, 'the arrows walk only buttons'. That is the kit's behaviour, not a reason about meaning. The better reason is at what-else.md:15.
- menu.md:3 says this is the APG menu button. what-else.md:311 says the kit does not tell the browser the button opens a menu, and that the APG asks for aria-haspopup. I would not cite menu.md.
- No screen reader was used (what-else.md:311). 'Tested' means Playwright engines only.

### 2. May I copy a code sample and a paragraph, and how would I cite the page?

Found: part of it, after opening 1 documents. Answer at: LICENSE:5-13

1. README.md:73-75: MIT
1. LICENSE: covers 'software and associated documentation files' (lines 5-13)
1. repository root (listing): no citation file
1. CHANGELOG.md: top section is 'Unreleased'
1. package.json: version 0.5.5; homepage on Codeberg, repository URL on GitHub
1. git tags, as a forge would show them: latest v0.5.5

What stopped them:

- Copying: yes, if the copyright and permission notice go with substantial portions.
- How to cite: I did not find it in the files I opened. No preferred title, author line, permalink or page date.
- The recipes describe unreleased work; package 0.5.5 is what a reader installs. The study says so (specs/006-next-key/README.md:3); menu.md and the recipe do not.
- Two forge addresses in package.json, so I cannot tell which is canonical (I infer Codeberg, from manual.md:3).

### 3. What do these people say they have not tested?

Found: full answer, after opening 0 documents. Answer at: specs/006-next-key/notes/phase-4-evidence.md:129-131 (short form README.md:62)

1. README.md:62
1. manual.md:347
1. specs/006-next-key/recipes/README.md:53-55
1. specs/006-next-key/recipes/what-else.md:306-311
1. specs/006-next-key/README.md: 'What nobody knows'
1. specs/006-next-key/notes/phase-4-evidence.md:119-131

What stopped them:

- Nothing is hidden: no screen reader, no installed Safari or Firefox, no phone or finger, no real contrast theme.
- The list is spread over several pages and they differ. Printer, input method and 'no real app' are only in the evidence file; 'nobody was watched working' is only in the study index.
- menu.md and the other front pages I opened for the menu carry no such warning.

### Reading what-else.md (task 1, chosen from the index alone)

Words before the answer: 46. The links-in-a-popover and details sample (lines 22-45): yes, by reading; plain HTML and a small script. Two faults: the link '#storing' (line 29) has its target only in the second block (line 114), and nothing places the popover, so I infer it opens mid-window. The menu sample (lines 55-153): no. It needs insufferable-menu, menu.js and the stylesheet. Without them there are no roles or arrows, and line 125 would let the aria-disabled item run. I infer from CHANGELOG 'On upgrading' that on published 0.5.5 some of the behaviour described is also different.

- Line 15, “does not offer what the role leads people to expect (read)”: '(read)', '(observed)' and '(reasoned)' are defined only in the index, README.md:55.
- Line 15, “Chromium's tree no longer gives their addresses”: 'Tree' means the accessibility tree and is not said. The only proof is a .mjs probe I would have to run.
- Line 49, “The commands need the kit's stylesheet and its”: The page turns from plain HTML to one product. No plain menu is written out.
- Line 159, “But Chromium's tree reports every row's button as expanded”: Rests on a probe script; I could not check it by reading.
- Line 192, “which I count as one component (reasoned)”: An unsigned 'I' gives its own reading of a WCAG condition. I cannot cite that.
- Line 243, “Practical-pig waits for `pointerup` and the right button instead.”: A project name that is never introduced. It comes again at line 245.
- Line 294, “The lead's probe”: 'Lead' is a role in their working method.
- Line 294, “are about the kit before phase 3”: A remark about the study; 'phase 3' is not explained here.
- Line 296, “With the line taken out”: It does not say which line of which script.
- Line 308, “writes down every event”: The link goes into working notes.
- Line 319, “Two things would change my mind.”: Whose mind? No author or date on the page.

Wanted and missing:

- A written-out menu, or popover of buttons, for a page without the kit (line 167 only describes it)
- aria-haspopup in the sample, or a plain instruction to add it
- Screen reader results
- Which released browsers and versions support command, commandfor and the source of beforetoggle
- Which kit version the sample needs
- Author, date and a stable address to cite

### Reading None for task 2; the nearest in the index is the section 'Copying the code' (recipes/README.md:104-111)

Words before the answer: 0.

- Line 104, “Copying the code”: It sounds like permission to copy. It is about paths, ids and script braces. No licence word and no link to LICENSE.

Wanted and missing:

- A line on licence and how to cite, in the index or on each page

### Reading No recipe for task 3; the index section 'What was observed, and in what' (recipes/README.md:53-55)

Words before the answer: 913. Nothing to copy. The definitions of Observed, Read and Reasoned hold on their own.

- Line 57, “Playwright switches off the store in which browsers keep the last page alive.”: It means the back/forward cache but does not name it.

Wanted and missing:

- One complete 'not tested' list in this place; it omits phone, finger, contrast theme and printer
- The date and revision of the observations beside the definition

### In the end

- Never seen elsewhere: A proof table that says, for each action, what should happen and what happens if the line responsible is taken out (what-else.md:296-304). I do not know another design system that documents this.
- Others do better: They keep the answer a reader can cite on the component's own page, with the released version and the support it has. Here the reasoning sits in a study folder, describes unreleased work and is mixed with working notes. (The comparison is from my general knowledge; I opened no other system.)
- Yes, I would send a colleague to specs/006-next-key/recipes/what-else.md for the menu-or-links question and its honest limits. I would not yet cite it as settled guidance or paste the menu sample: no screen reader was used, aria-haspopup is missing and the text is ahead of the published package. Copying is allowed under MIT, but I did not find how to cite a page.
