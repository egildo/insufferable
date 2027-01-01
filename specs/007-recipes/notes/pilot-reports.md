# What the agents of the pilot reported

As they wrote it, 1 January 2027. Line numbers and samples are those of that hour; [the handover](./pilot-handover.md) says what came of it.

## refused-by-the-server: the writer

**refused-by-the-server** (`docs/recipes/refused-by-the-server.md`, check `specs/007-recipes/probes/refused-by-the-server.mjs`). 30 lines hold in each of Chromium 153, Firefox 155 and WebKit 26.6. The form test passes all 8. Nothing was committed or built.

- **Kept:** server marks with `aria-invalid` and `aria-describedby`; radio group on a `radiogroup` fieldset; no `setCustomValidity` for a server's reason; the "Not saved" title.
- **New:** a list at the top that takes the focus by `autofocus`, even for one problem; a problem with no field; 422 and 303; what is kept (never a password or a file); Back and reload; a small list-writing function.
- **Why the list:** one rule covers one problem, several, and a problem with no field. GOV.UK does this; WAI lists the errors too but focuses the first wrong field. The page says both.
- **Differs from the old recipe:** it put `autofocus` on the field. The script is now 11 lines for fields only. It removes the reason under the field; the list keeps it, so the page says to word reasons so they stay true.
- **Seen, and new:** a form with no `action`, after a list link, sends `#name` along and loses `autofocus`. WebKit re-sends the refused POST when Back or Forward lands on it. With `no-store`, Back then Forward gives an error page in Chromium and Firefox. Without the `scroll-margin` line, a list link can leave the label off screen.
- **Seen to fail:** removing `autofocus` gave 9 FAILS lines. Removing the `pageshow` line failed in all three engines. The page was restored both times.
- **Not tried:** a screen reader, installed browsers and their resend question, Safari's Tab, the back/forward cache, a phone.
- **Length:** 1,143 words with code. This is over the 600 to 900 target and under the 1,200 limit. I did not split it.
- **Links added:** two to `what-a-form-does.md`. `errors-under-the-field` is not linked because it is not written.

About the brief:

- 600 to 900 words is too small for this page's scope (full returned page, kept values, Back and reload, status): it came to 1,143.
- The brief says to answer the server with page.route. For Back, Forward, reload and 303 I used a small Node server inside the check so that navigation was real; the brief should allow that.
- The brief does not say whether to link pages not yet written. The link test fails on them, so a writer can only leave them out.
- The model check does not show that focus checks need a short wait: an early WebKit run read the focus on the body 100 ms after load, and a 400 to 500 ms wait showed autofocus working.

Not settled:

- What a screen reader says when a named group takes the focus on load, and whether it reads the list.
- Whether installed browsers ask before a reload or Forward re-sends the form; Playwright did not ask.
- Back and Forward with the back/forward cache on, which Playwright switches off.
- That installed Safari passes over the list links with Tab unless Option is held; seen only in Playwright's WebKit.
- Whether the script page errors-under-the-field will want the same few lines, or take them over.

## refused-by-the-server: the checker

**Checked and mended:** `docs/recipes/refused-by-the-server.md` and `specs/007-recipes/probes/refused-by-the-server.mjs`. The page's check ends with no FAILS (112 `holds` over three engines), and `test/recipes.test.ts` passes 8 of 8. Nothing built or committed.

**False, now mended**
- "Back shows ... an empty password": with Chromium's back/forward cache on, the password was still filled in.
- The script at load removed the reason from a number field the browser could not read, and removed the mark from a checkbox with no `value`.
- "On an address with a `#` the browser skips `autofocus`": only when the `#` names an element on the page (`#nothing` still focused the list).
- "The red mark stays": nothing is red without a stylesheet.

**Missing or unclear, now mended**
- "A wrong name or password is one: say it about both" could not be understood next to "mark no field".
- The script stops with an error if a marked field has no `<id>-why`; the page now states that naming.
- The script did not say it skips checkboxes, radio buttons and menus, and it now also covers textareas.

**New check lines:** Option+Tab in WebKit, Back with and without the `pageshow` line, the kept-alive password, a link to a radio button, both `#` cases, and the script on a number, a textarea and a checkbox.

**Sources:** GOV.UK, WAI, MDN, htmx, Turbo and the HTML autofocus rule say what the page says, apart from the two wordings mended (GOV.UK "says not to keep" a password; the `#` rule).

**For the writer:** a Playwright "after Back" is not a real Back, so claims about what is kept or empty need the cache on. Run a script against each kind of field the page mentions, not only the sample's two.

Found false:

- 'Back shows the form ... with the typed answers and an empty password.' Chromium 153 launched with the back/forward cache on: Back restored the typed password 'plum'.
- 'This removes the mark and the reason under the field' (script): a type=number field with value="eight" lost its reason at load in all three engines.
- Script sample: a checked checkbox with aria-invalid and no value attribute was set to aria-invalid=false at load in all three engines.
- Script sample: input[aria-invalid] with no <id>-why element threw 'Cannot read properties of null' in all three engines.
- 'on an address with a # the browser skips autofocus': with #nothing the list still took the focus in all three engines; the HTML rule needs a target element.
- 'The red mark stays': the page is tried with no stylesheet, where nothing is red.

About the brief:

- The brief asks for 600 to 900 words and caps at 1,200; this page's scope needs about 1,190, so every mend had to cut something.
- The brief says to use page.route. A real server is needed for Back, reload and 303, and the shared probe() helper cannot pass launch options, so the check launches a second browser itself for the back/forward cache, outside the two-browser queue.
- The brief does not ask for Back with the cache on, and that is where the password claim was false.

Not settled:

- What a screen reader says when the named group takes the focus on load, and whether it reads the list.
- Whether installed browsers ask before a reload re-sends the form (MDN says they may).
- Back with the back/forward cache in installed or Playwright Firefox and WebKit: with the preference set, Playwright's Firefox still rebuilt the page.
- Whether installed Safari passes over the list links with Tab; seen only in Playwright's WebKit, where Option+Tab reaches them.
- Whether errors-under-the-field will take over the script's few lines.

## link-tab-or-radio: the writer

**Written**
- `docs/recipes/link-tab-or-radio.md`, 1,035 words with code.
- `specs/007-recipes/probes/link-tab-or-radio.mjs`.

**Kept from the old recipe:** the three questions, the promises table, List or Grid, and tabs that stand in for a field.

**New**
- The case of Details, History, Files and Notes.
- A label form with radio buttons.
- Links drawn as a strip, with three lines of CSS.
- Table rows for arrow keys and the address.
- The wrong version: links given the roles of tabs.

**Seen against the old recipe:** its table held again in all three engines, this time with no kit. The tab column uses a minimal tab list written in the check after the ARIA Authoring Practices, and the page says so.

**Check:** 81 lines hold across Chromium, Firefox and WebKit, none fail. With the bold weight removed from the printed CSS it failed in all three, and was then restored.

**Form test:** 7 of 8 pass and nothing is said about this page. Rule 8 still fails on `README.md` links to ground pages not yet written.

**Left out:** the tabs-with-an-address script, the phone menu, pagination, the breadcrumb and script-swapped pages.

**Not tried:** an installed browser, a screen reader, a phone, a middle click and a contrast theme. The strip gives the other links no clear border so that forced colours should not paint lines on them; I did not check that.

About the brief:

- The brief asks for 600 to 900 words with code. This page has two tables, a full HTML document, CSS and a wrong version, and came to 1,035 (under the 1,200 limit).
- Form rule 7 requires every element page linked under 'With insufferable' to link back. That stops a writer naming a second element, such as the segmented control, there.
- The brief tells recipes to link to the ground pages, but they may not exist while a writer works, and rule 8 then fails. This page links none.
- The model check uses blank(), while a page about places needs whole documents served by page.route. The check did that, with a server stand-in that changes each view's title and current mark.

Not settled:

- Nobody has listened to a screen reader on the links-as-tabs wrong version. The page says 'We expect' about what a person told 'tab' would try.
- Whether the strip looks right in a real contrast theme.
- Whether a later page, a-page-changed-by-script, should be linked from 'What a script adds'. For now it is one sentence with no link.

## link-tab-or-radio: the checker

**docs/recipes/link-tab-or-radio.md**, checked and mended. The check holds in all three engines (30 lines each) and `test/recipes.test.ts` passes 8 of 8.

**False, and mended**
- "With no stylesheet a browser draws that link like the others": Firefox drew it purple, as visited (screenshot). The old check could not see it, because scripts are not told about `:visited`. The page now says nothing marks it as current, and the check compares pixels.
- "Tabs need two passages, so the list gets written twice": two tabs can name one panel. Now: give each tab its own panel and it is written twice.
- The bold answer said an answer for the server "is a radio button". It is now a form field, such as a radio button.

**Missing or unclear, and mended**
- A tab list that keeps its tab after `#` needs `location.replace`. Setting `location.hash` adds a Back step each time (checked in all three).
- "The browser does not send that part" had no check. It now has one against a small server of its own.
- "View" meant both a separate page and a passage of one page. The table now says "a passage of this page".
- "Panel" and "roles" are now explained. The note on arrows now says the Practices recommend choosing on arrow only when the panel can show at once.
- Small wording: "the answered page's", "send nothing", "the page now calls these two tabs".

**Sources:** the APG tabs pattern, ARIA 1.2 on `aria-current` and RFC 3986 section 3.5 support what the page says. RFC 3986 says the fragment is separated before the request, not "not sent" in those words.

**Left out from the old recipe:** "a search makes a place" (a form with no `method`) and "`:target` is not 'you are here'". Either may deserve a page of its own.

**Not settled:** what a screen reader says, real contrast themes, the visited colour in installed browsers, and a link to a-page-changed-by-script, which does not exist yet.

**Tell the writer:** a claim that something "looks the same" needs a pixel check, not `getComputedStyle`. Also, write "need" only where there is no other way.

Length is 1,103 words (`wc`), over the 600 to 900 aim and under the 1,200 limit.

Found false:

- 'With no stylesheet a browser draws that link like the others.' Firefox 155 drew the current link purple (visited) in a screenshot of the printed page.
- 'Tabs need two passages, so the list gets written twice.' Two tabs may name one panel (src/components/tabs.md says so), so a second copy is not required.
- 'If the server must be told, it is a radio button.' Too narrow: the page's own table says 'a field in a form, such as a radio button'.

About the brief:

- The brief asks for 600 to 900 words with code; a page with two tables, a full document and a wrong version does not fit, and this one is 1,103.
- The model check's getComputedStyle approach cannot see visited styling, which is hidden from scripts; the brief should say to compare pixels for claims about how a link looks.
- 'One record with several views, in those words' clashes with the old recipe's use of 'view' for a passage of one page.
- Form rule 7 makes every element page linked under 'With insufferable' link back, so a second element cannot be named without editing a file the writer may not touch.

Not settled:

- Nobody has listened to a screen reader on the links-as-tabs wrong version.
- Whether the strip looks right in a real contrast theme.
- Whether installed Chrome and Safari colour the current link as visited (headless Chromium and WebKit did not).
- Whether 'What a script adds' should link a-page-changed-by-script once it exists.

## ground: the writer

All three ground pages are written with the brief's headings, to the letter. Each check runs clean in the three engines, each was seen to fail after one line of a sample was changed (then restored), and `node --test test/recipes.test.ts` passes 8 of 8.

**what-a-form-does.** Kept: Enter and "put the harmless one first", `type="button"`, the hidden/read-only/disabled table, the silent write, autocomplete on Back.
- New: the nested-form sample, `maxlength` not applied to a script's value, `form.submit()`, what each engine holds at script time after Back.
- Differs from the old text: a button after a nested form belongs to no form and sends nothing; reset gives an `output` its HTML content back instead of emptying it.
- Not tried: a page kept alive for Back. "No message" for a hidden required field is marked "We expect".

**focus-and-keys.** Kept: the held-Enter guard, Safari's unfocused button.
- New: held Space presses once, the lost click when words arrive (0 clicks against 1, all three), the single-letter shortcut heard only on the list.
- Not tried: a real held key (only the tool's repeat), installed Safari.

**names-and-announcements.** Kept: named by what it removes, hint beside the label, region first, when to interrupt.
- Taken from sources, not seen: WebKit's list without bullets, an alert present at load, what is spoken. The page says nobody listened.
- Not tried: a screen reader, WebKit's own tree, a real contrast theme.

Left out, as no heading takes them: undo after a script's write, and "one thing after the # in the address" (both in the old shared facts).

Files are in `the repository`: `docs/recipes/{what-a-form-does,focus-and-keys,names-and-announcements}.md` and `specs/007-recipes/probes/` with the same names, ending `.mjs`.

About the brief:

- The brief says accessibility-tree facts can be seen with the harness's ax(). ax() is Playwright's ariaSnapshot, worked out by the tool from the DOM, the same in all three engines. It cannot show WebKit dropping a bulletless list, and it shows no descriptions. I read descriptions from Chromium's own tree over CDP.
- Forced colours can be imitated in Chromium and Firefox but not in the WebKit build, so 'in the three engines' cannot hold for that line.
- A ground page has no 'With insufferable' part in the brief, and I took it that none is wanted. The form test still asks for the Tried, Not tried and check rows, which I gave as in the model.
- 'Between 600 and 900 words with the code' is tight for a ground page with eight headings and samples: what-a-form-does is 901 by wc.

Not settled:

- What a screen reader says for any of it, including whether the same words written twice into a status are heard again (the pages make no claim about it).
- Whether WebKit still drops list semantics, and whether a list inside <nav> is the exception, as src/components/chips.md says. The WebKit bug read confirms the dropping and role="list", not the nav exception, so the page leaves nav out.
- Back with the page kept alive by the browser, a real held key, and an installed Safari.

## ground: the checker

**Mended** (in `docs/recipes/` and `specs/007-recipes/probes/`). All three checks pass in the three engines and `node --test test/recipes.test.ts` is 8/8. Nothing was built or committed.

**False or misleading**
- The progress sample sat under "do not give one:" but is the version that does give a name.
- "The click is lost": a press near the button's bottom edge still landed in Chromium and Firefox. Now "can be lost".
- "A value your script writes is announced to no one": an `output` is a status. The answer now says it fires no event.
- The single-letter sample ignored P with Caps Lock or Shift.
- "Here that tree was looked at": names came from the tool's reading. I added a check of names in Chromium's own tree.
- "And opens no popover" was checked after the page had navigated, so it could not fail.

**Missing, now added**
- A disabled first submit button makes Enter send nothing (tried in three engines).
- A press that works should remove the old alert.

**Also reworded:** sentences a stranger reads twice ("ignores `aria-disabled` too", "keeps it... drops it", "does this on purpose", "the last rule", "also passes over"), and a few unexplained words.

**Not settled**
- Nothing was heard with a screen reader. WebKit's own tree was not read, so the check that the list keeps its role would pass without `role="list"`.
- The alert sample builds its message with `insertAdjacentHTML`. It is safe with the literal, but not if a reader puts server text into it.
- The messages in "Words that arrive" are in no live region.
- `what-a-form-does` is 940 words by `wc`, over the 600 to 900 guide and under the 1,200 limit.

**Tell writers**
- After "do not" and a colon, show the wrong thing in an `html wrong` block, or say what to do before the sample.
- A check of "nothing happens" must stop the navigation first, or it reads the next page.
- Try "the click is lost" at both edges of the button, and letter keys with Shift.

Found false:

- names-and-announcements: 'Words that only stand beside it do not give one:' was followed by the wrapping label, which does name the bar (Chromium tree: 'Printing' wrapped, empty beside).
- focus-and-keys: 'the click is lost'; a press 2px above the bottom edge landed in Chromium 153 and Firefox 155.
- focus-and-keys sample: event.key !== 'p' ignored Shift+P; the new check line fails on the old code in all three engines.
- what-a-form-does: 'a value your script writes is announced to no one'; an output element is a status in Chromium's tree.
- what-a-form-does check: 'no popover is open' ran on the page reached by the submit, so it could not fail.
- names-and-announcements: 'Here that tree was looked at'; names were Playwright's reading, not the browser's tree.

About the brief:

- 'Between 600 and 900 words with the code' is tight for a ground page with eight headings; what-a-form-does was already 901 before mending.

Not settled:

- What a screen reader says for any of it, including whether the same words written twice into a status are heard again.
- Whether WebKit drops list semantics in the tried build; the claim rests on WebKit bug 170179.
- Back with the page kept alive by the browser, a real held key, an installed Safari.

## the refused form, second check

Both pages are mended. Both checks hold in Chromium, Firefox and WebKit, and `node --test test/recipes.test.ts` passes 8 of 8. Nothing was committed or built.

**refused-by-the-server** (1129 words)
- The script read `aria-invalid="false"` as refused, and a reset left a refused answer unmarked. Both are fixed.
- The style line missed `textarea` and `select`: a textarea's label went off screen. Fixed.
- The `setCustomValidity` rule, the htmx sentence, the WAI sentence and the refusal nobody can mend are reworded.

**what-a-refused-form-keeps** (851 words)
- The kept upload now has "Remove the photo", a table of what arrives and which photo results, and the rules for a second refusal, two tabs, expired or foreign names and `required`.
- "Ask again" now has its code and names the file.

**Still open:** the photo table has never run on a server; the size-limit sentence is an expectation; htmx 4 is from its documentation only.

Files are under `the repository`:
- `docs/recipes/refused-by-the-server.md`
- `docs/recipes/what-a-refused-form-keeps.md`
- `specs/007-recipes/probes/refused-by-the-server.mjs`
- `specs/007-recipes/probes/what-a-refused-form-keeps.mjs`

Found false:

- The script marked a field the server had sent as aria-invalid="false" as refused (and stopped with an error if it had no -why element); seen in three engines
- "puts them back if the refused answer returns" was false after a reset button: the mark and reason stayed off
- The one line of style kept the label on screen only for input: a linked textarea's label was off screen (top -18) in three engines
- "htmx ignores it" is true of htmx 2 (npm latest 2.0.11) but not of htmx 4.0.2 (npm next), whose documentation says 4xx is swapped
- "Keep setCustomValidity for rules that never change" was the wrong test: a two-field match changes and is a proper use
- "a page cannot fill a file field": a page's script can assign files; HTML cannot
- "If you had chosen a photo": the server receives the file name, so it knows
- The kept upload gave no way to have no photo at all
- "A new file takes the place of the kept one" did not hold for a new file that is itself refused, and deleting on replacement would break a second tab

About the brief:

- Tell writers to try a script against a state attribute set to "false", as server templates write it, and against a reset button
- Tell writers that a promise the server makes needs every arrival listed, including a refused one, a second send and a second tab
- The brief asks for a check line for each sentence on what happens, but does not say how to mark server rules that no check can see
- A claim about a library should name its major version

Not settled:

- The photo table is server advice; no server keeping uploads was run
- That a request over the server's size limit loses every answer is written as 'We expect'
- htmx 4 showing a 422 is read from four.htmx.org, not run; what it does with autofocus after a swap is unknown
- refused-by-the-server is 1129 words, over the 1000 at which the brief suspects two pages, under the 1200 limit
- A screen reader, an installed browser and a phone remain untried

## link, tab or radio, second check

**`docs/recipes/link-tab-or-radio.md` is mended.** Its check passes in Chromium, Firefox and WebKit, `test/recipes.test.ts` is 8 of 8, and the page is 1,198 of 1,200 words.

**False**
- "It is a list again at the next visit." That holds only when the page is opened afresh. Back keeps the timeline in all three engines, and so does a reload in Firefox.

**Missing, now added**
- A second such list with the same `name` takes the choice from the first. The page now says to give it its own.
- The new table row now links to its code.

**Check**
- It now uses `serve` from `lib.mjs`, so sending, Back and reload run against a real server.
- It has new lines for a reload, Back and two lists. Breaking the style's selector made the reload and Back lines fail; the page was then restored.

**WebKit inside a `nav`**
- A list with no markers stays a list inside `nav` or `role="navigation"`. Outside them it becomes a group unless it has `role="list"`.
- So the strip is right without the role, and the timeline's `<ol role="list">` is right to have it. The code exempts no `ol`, although the comment above it says ordered lists are lists.
- Seen in [AccessibilityNodeObject.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp) on `main`, and in [bug 193382](https://bugs.webkit.org/show_bug.cgi?id=193382), resolved as fixed. [Scott O'Hara's update of January 2023](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html) agrees.

**For `names-and-announcements.md` (not changed)**, add after the sentence ending "on purpose":

> Inside a `nav` it [keeps it a list](https://bugs.webkit.org/show_bug.cgi?id=193382) without the role.

**Not settled:** what VoiceOver says, since nobody listened; and whether the shipped WebKit 26.6 matches `main`.

**Tell the writer:** "next visit" covers a fresh load, Back and reload, so try all three with any control that holds a choice.

Found false:

- 'It is a list again at the next visit': Back keeps the timeline in Chromium, Firefox and WebKit, and a reload keeps it in Firefox.

About the brief:

- The 1,200-word cap leaves this page 2 words of room, so a further fix will need a cut first.

Not settled:

- What VoiceOver announces for either list; nobody listened and WebKit's tree cannot be read by the tool.
- Whether shipped WebKit 26.6 matches the source read on main.

## The outsider with templates

**Sends:** `422` with the whole form page as its body. No redirect (`303` is only for a save). The list and the field reasons are built from the same problem list, and every echoed value is escaped.

**Keeps:** nothing is saved. The name, weight and date come back in `value`, and the chosen size comes back `checked`. The photo is lost, because a page cannot fill a file field; the page says "If you had chosen a photo, choose it again." Keeping the upload server-side and sending its name back is the other option the page allows, but it gives no markup for it.

**Focus:** on the error list at the top (`role="group" tabindex="-1" autofocus`, labelled by its heading), not on the first bad field.

**Seen first:** the tab title "Not saved: New batch", then, above the `h1`, "Not saved: 3 problems". The list gives the closed notebook first, with no link and no field marked, then the name and the weight, each a link to its field. Each field reason is repeated under its field in the same words. The size radios are not marked.

**Caveat:** the closed-notebook refusal will happen again on every press. The pages do not say whether to keep the Add button, hide the form, or point somewhere else. I kept the form as it was.

Had to guess:

- The weight unit (kg) and its limits (0.1 to 20). I took the decimal-numbers page's example; the task only says the weight is too much.
- All the wording for the closed notebook, the taken name and the weight, and the sample values (25, 'Quince, orchard row 3', 2026-12-30).
- That the photo is optional, and that I ask for it again instead of storing the upload.
- That the date is `type=date`. No page covers date fields beyond one line saying an unreadable value is dropped.
- That the size radios sit in a plain `fieldset` when not refused. The page says to add `role=radiogroup` and `aria-invalid` for radios, and I read that as only when refused. It gives no radio markup, so the ids (`size-small`, `size-why`) are mine.
- That Medium is a selected size and `required` goes on the first radio.
- That the form and its Add button stay usable when the notebook is closed for the year.
- That the fieldless problem goes first in the list. Only the sample shows this; no rule says it.
- Adding `doctype`, `lang`, `charset` and viewport, which the sample leaves out.
- Running the decimal page's limit script together with the refused page's script. No page shows the two together.

Stopped by:

- refused-by-the-server.md, “Ask again, or keep the upload and send its name back”: Two very different server designs with no advice on which to pick and no markup for the second (hidden field, how to show the kept file, how to replace it, required or not).
- refused-by-the-server.md, “For radio buttons, put both on a `<fieldset role="radiogroup">`, and link the first button.”: This is the only radio guidance, with no markup. The reason's id, its place, and the fact that `list()` needs the first button's id (`size-small`) rather than the name `size` all had to be worked out.
- refused-by-the-server.md, “A problem with no field** gets no link and marks no field.”: It covers how to list it, not what the page should then offer. A closed year cannot be fixed by the person, so do you keep the form, disable Add, or say where to go?
- decimal-numbers.md, “kg.setCustomValidity(n > 20 ? 'At most 20 kg.' : n < 0.1 ? 'At least 0.1 kg.' : '')”: Next to the other page's "Do not hold a server's reason with `setCustomValidity`", I had to stop and think. On the refused page this script marks the weight invalid at load and blocks the next send until it is changed. That is fine while the client and server limits are equal, and traps the person if the limit depends on server state. Its message also differs from the server's words.

Called wrong:

- Nothing I ran turned out false; the claims I exercised held in all three engines.
- Fragile: the refused page's script does `document.getElementById(`${field.id}-why`)` and reads `.textContent` without a check. One typed field with `aria-invalid` and no `-why` element throws, and every later field gets no behaviour. This is from reading the code; I did not run that case.
- Incomplete: the 'page that comes back' sample has no doctype, `lang` or viewport meta. Pasted as the whole response, as the text suggests, it would render in quirks mode and zoomed out on a phone.

Good enough to build from. The main question is answered in the first bold line and the sample worked as described. What I had to invent is at the edges: radio groups, keeping an upload, date fields, and what to do when a refusal cannot be fixed by the person. The weight script and the refusal script should be shown together once, with a sentence on what happens when the client and server limits differ.

## The outsider with React

**Record views: they are not tabs.** Details, History, Files and Notes are four pages with four addresses, shown as four links in a `nav`, with `aria-current="page"` on the current one. The links are only drawn like a strip.

Defence for the review:
- Someone will want to send a colleague the History, or open Files beside Notes.
- Back, reload, Ctrl/Cmd-click and the page title then work by themselves.
- `role="tab"` on links hides that they are links and promises arrow keys that nothing implements.
- Tell the PM: "looks like tabs, is navigation". In React these are router links, never your `<Tabs>`.

**History as list or timeline: radio buttons and one list.** It is one passage drawn two ways. Tabs would mean two panels holding the same events twice. It is not navigation, because I assumed nobody needs to send a link to "the timeline". If the PM says someone does, it becomes `?layout=timeline` and links.

The weak point in that defence: the page's own table defines a radio as the answer the server must be told, and here the server is told nothing. Only the "List or Grid" bullet supports the choice.

**What I built.** One file, so the four addresses are `?view=details|history|files|notes`. Each is a real full load, and a small script stands in for the server. The list/timeline switch is CSS `:has()` with no script.

**Not shown by this build:** anything about a client-side router (focus, title and announcement after an in-app navigation). The pages defer that, and it is the part a React design system most needs.

Had to guess:

- How to redraw one list from two radios. The page says to use radio buttons and one list, and gives no code, event or CSS. I used CSS :has() with no script.
- That radios with no form and no submit button are acceptable for a pure view switch. Every radio in the pages is a form field.
- That nobody needs to link to the timeline. The pages give no test for a view preference.
- That the choice need not be remembered. It resets to List every time you come back to History by link, which users will probably report. localStorage, a cookie and a query parameter are not discussed.
- Whether to set autocomplete="off". I left it off, so reload differs between engines. The advice is written for fields a script fills or a person types into, not for a view switch.
- That switching the drawing needs no live-region message.
- The radio group's words and placement ('Show as', a fieldset above the list, native radios rather than a segmented control).
- The whole timeline drawing: line, dots, newest first, <ol> with <time datetime>.
- How to fit four addresses into one HTML file (?view= and a script that removes the other passages), and that an unknown view falls back to Details instead of a 404.
- An h2 per view and the per-view title format. The sample Details page has no h2.
- role="list" on the nav list, taken from the names page although the link sample omits it.
- Everything about React: how this maps to router Link components, and what a client-side navigation owes.

Stopped by:

- link-tab-or-radio.md, “Use radio buttons and one list.”: This is the whole instruction for the harder of my two questions, with no markup and no word on what makes the list change. The README promises 'markup that works as printed'; there is none for this case.
- link-tab-or-radio.md, “| Must the server be told? | an answer | a field in a form, such as a radio button |”: For list or timeline the answer is no, so the table sends you on to 'headings' or 'Tabs'. The bullet below then says radios. The decision table has no row for a view switch that stays in the browser.
- link-tab-or-radio.md, “Swapping pages without loading them owes much more, which is a subject of its own.”: This is the React case, and there is no link and no list of what is owed. I cannot ship 'make them links' to a single-page app on this.
- link-tab-or-radio.md, “Choose tabs only when all four are on the page already and nobody needs to name one of them.”: A few sections later: 'It can also keep the chosen tab after the `#` in the address.' A PM will say tabs with a hash are nameable. The page does not say which rule wins, or when the hash is good enough.

Called wrong:

- link-tab-or-radio.md: the strip sample sets list-style: none on the <ul> with no role="list". names-and-announcements.md says that if the count matters you should write role="list", because WebKit may not announce the list. Either the sample should carry it or the page should say the count does not matter here. I did not test WebKit's tree, and the names page says they did not either.
- link-tab-or-radio.md: the radio column and table assume a radio lives in a sent form ('not until the form is sent', 'after sending: the form'). That misleads for the List/Grid case the same page recommends radios for.
- link-tab-or-radio.md: 'Tabs only if the passages are long and nobody needs two at once' and the record section's 'Choose tabs only when all four are on the page already and nobody needs to name one of them' give different conditions for the same choice. Merge them.
- Nothing I tried showed a printed claim to be out of date. The reload difference between engines reproduced as stated.

I would adopt the ruling for the record views as it stands and defend it with that table. The list/timeline ruling is right, I think, but the page half-supports it: it needs a table row, a dozen lines of markup and CSS, and a word on remembering the choice. For a React design system the missing piece is client-side routing, and without it these pages settle the argument but not the implementation.

## The fresh outsider

TASK 1: the page that comes back
Files are in scratch/pilot2/outsider/:
- server.mjs: templates and upload handling, no dependencies. Run `node server.mjs`, then open http://127.0.0.1:8123/batches/new. "Damson jam, 2 September" is already taken.
- form-refused.html: the 422 body as served. Its links and action are server paths, so use the server to click through it.

The page: status 422; title "Not saved: New batch"; an error list with autofocus; every answer written back; the name marked and tied to its reason; "phone.jpg is kept." with a hidden token, "Use another instead" and "Remove the photo".

What the server must do with the photo until the form is accepted or abandoned:
1. Check size (15 MB here) and file signature. Store it outside the web root under a random 128-bit name, and record the owner (session) and original filename. Set the request limit well above that (30 MB here).
2. Send only the token and filename back. Never a path.
3. On each resend take the first that fits: an accepted new file; a refused new file (keep the old one and say why); "remove" ticked (none); a token this session holds (use it); a token it does not hold (refuse, ask for the photo again); neither (none). An empty file part counts as no file.
4. Do not delete a replaced upload at once, as a second tab may still name it.
5. On accept, check all fields first, then move the file to permanent storage and delete the pending record. Nothing must be able to claim the same name between the check and the save (a unique constraint, in real life).
6. Abandoned: there is no signal. Sweep unclaimed files after 24 hours, hourly. Expect several copies per person, because each reload of the refused page uploads and stores the 8 MB again.
7. Give each form a one-time token. A repeat of an already accepted send must get the same 303, not "name taken" (my addition; see below).
8. If the session or CSRF check fails, say the photo was not kept.
My own additions that I did not build: strip EXIF location, convert HEIC, honour orientation, quota per session, delete pending files at sign-out.

TASK 2: History as list or timeline
history.html is what the pages prescribe: one ordered list, two radio buttons and a CSS :has() rule, with no script and nothing sent. It sits under the four-link strip for the batch.

If my manager asked to send colleagues a link to the timeline: the radio version cannot do it, since opening the address afresh shows the list. I would replace the radios with two links, /batches/12/history (List) and /batches/12/history?as=timeline (Timeline). The server renders the drawing, gives each its own title and puts aria-current="page" on the chosen link. This is built in history-list-linked.html and history-timeline-linked.html, and served under /linked/batches/12/history. I would also tell the manager that colleagues need to be able to sign in and see that batch, and that a #timeline address would not do, as the server never receives that part.

RUN RESULTS (Playwright Chromium 153, Firefox 155, WebKit 26.6, macOS; no stylesheet beyond what the pages print)
- Main path held in all three: 422, title, focus on the list, values intact (including a leading newline and HTML characters), the error link focuses the name, the saved photo is byte-identical, no sideways scroll at 375 px.
- Reload of the refused page resends the file; with a file on disk the photo stays.
- Double press during a slow upload, before my fix: saved, then the person was shown "name is already in the notebook". All three. With the one-time token: ends on "Added".
- Back after saving shows the old refused page (WebKit resends it). In the first round, pressing Add there got "name taken" and "photo is no longer here" in Chromium and Firefox, which is correct but odd to meet.
- 31 MB gets a 413 page (Chromium only). The sweep removed all unclaimed files when given a clock 25 hours ahead.
- Timeline: a reload keeps it only in Firefox; the linked version opens as a timeline from its address.
Not tried: a real phone, a real phone photo (mine is 8 MB of random bytes with a JPEG header), HEIC, a screen reader, installed browsers.

Had to guess:

- Double submit: neither page mentions it. With an 8 MB upload it is the most likely failure. I invented a one-time form token that repeats the 303.
- What marks and links a refused photo: the kept-photo sample has no id on the file input, and no page shows an invalid file field. I added id="photo", photo-why, and put the kept line's id first in aria-describedby.
- An untouched file field still arrives as an empty file part. The table says 'Neither' but not that the server has to recognise this.
- CSRF: no form on any page carries a token. I added one, then had to decide what it does to the photo. My first version dropped it silently.
- The request-size refusal: the page says to expect it before your code reads anything, but not what the person should see. I wrote a bare 413 page that tells them to go Back.
- Size limit values (15 MB per photo, 30 MB per request), accepted types, signature sniffing, HEIC, EXIF location, orientation: all mine.
- What a phone calls the file. iPhones often send 'image.jpg', so 'image.jpg is kept' says little. I did not add a thumbnail; no page mentions one or how to serve a pending upload safely.
- Whether the notes field, shelf and photo are required. Mine: name and jar required, photo optional.
- How to build the timeline as a place: no markup is given. I invented ?as=timeline, the inner nav of two links, the titles, a .timeline class in place of the :has() rule, and aria-current="true" on the outer History link while on the timeline.
- What a timeline should look like. The printed rule only removes bullets and adds a left border; it reads as an indented list. I kept it and added only <time datetime>.
- That sweeping by file age (24 hours from upload, not from last use) is acceptable.
- How the two pages fit together: the title, error list and reason come from one page and the kept photo from the other; the merge is mine.

Stopped by:

- what-a-refused-form-keeps.md, “A kept upload is a promise. The server stores the file under a name nobody can guess”: The upload lifecycle stops at refusal and expiry. It says nothing about accepting twice, a lost session, or 'claimed'. I had to design those, and my first attempt had a silent photo loss.
- what-a-refused-form-keeps.md, “| A `kept` name that you do not: too old, already saved, or somebody else's | None. Refuse the form and ask for the photo again |”: 'Already saved' is exactly what a second press or a resend after Back produces. Following the table, someone whose batch was saved is told to choose the photo again.
- what-a-refused-form-keeps.md, “<p><label>Use another instead <input name="photo" type="file" accept="image/*"></label></p>”: No id, so the error list from the refusal page (href="#field") cannot point at it, and the script there needs an id too.
- what-a-refused-form-keeps.md, “We expect a request over your server's size limit to be turned away before your code reads any answer.”: With phone photos this is a real case and there is no advice beyond raising the limit.
- link-tab-or-radio.md, “If somebody will want to send the timeline, it is a place after all: give it an address, and write links.”: This is the follow-up my manager would ask, answered in one sentence with no markup: nothing on the address, the current mark inside an already marked strip, or the styling once the radios are gone.

Called wrong:

- I found no sample or stated browser behaviour that was false in what I exercised. The items below are omissions that bite, not false statements.
- Omission in refused-by-the-server.md and what-a-refused-form-keeps.md: '303 to another page, so that a reload does not send again' covers reload but not a double press. In all three engines, two clicks during a slow server answer saved the batch and then showed 'name already in the notebook' for the person's own batch. A person would then rename it and create a duplicate.
- Omission: nothing says that each reload or back-resend of a refused page that carried a new file stores one more copy of it. It follows from the table, and with 8 MB photos it matters for storage and quota.
- Not a fault of the pages, recorded so nobody chases it: in Chromium my first reload test lost the photo only because the test tool's in-memory file was not resent. With a file on disk it was fine.

I would use these. In one pass I got a working refused form that keeps an 8 MB photo, and a History with two drawings, in three engines, with almost no script. The HTML and the photo table can be trusted as far as I pushed them. Do not ship from them alone: the upload advice lacks the double press (I reproduced a wrong 'name taken' in all three engines), a refused or linkable file field, CSRF or session loss, and what to show when the request is too large. The link-to-a-timeline answer is right but is only a sentence, so I had to write that page myself. Nothing here was tried on a real phone or with a screen reader, by the pages or by me. I changed nothing in the repository; the modified files git shows there were already so before I started.
