# Handed over: place-answer-or-view

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/place-answer-or-view.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

I repaired the recipe at recipes/place-answer-or-view.md. I reran both strangers' probes first, and every break and gap they reported was real. The recipe is longer: about 2,400 words without the code, up from 2,100, against a guide of 1,800. The recommendation has not changed.

**Recommendation.** Make it a page whenever somebody might send it. Send answers with radio buttons. Leave views on the page under headings, and use tabs only when the passages get in each other's way. The price is a page load, and a server or build that can write each page.

**Mended in the recipe's markup**
- **The lines that remember a tab.** They now keep a value such as "età" or "by date", refuse a disabled tab whether it is pressed or named in the address, and stay on the page under a `<base>`.
- **Back from a tab.** A focused tab took Alt+Left or Cmd+Left for a plain Left and chose another tab. The script's last lines leave those keys to the browser. Playwright's WebKit does go back on Cmd+Left: it stayed on the page without the lines and went back with them.
- **Markup that was missing.** List or Grid and the breadcrumb are now written out. The folded menu is now said to replace the first page's `nav`, not to stand beside it.

**Where it now says it ends**
- A search or a page number forgets the tab. If the order must survive that, it belongs in the form, and it was a place.
- Only one strip on a page can remember.
- Page links under search results must carry the words, which the server writes.
- Chevrons must be swapped by hand on a right-to-left page.
- An address pasted by hand is a step of its own for Back.
- Firefox 162 fails the shared focus test: the field loses the focus, then gets it back. The recipe also says that the HTML standard does not mention Back.

**Probes.** The break probe now runs each repaired case on the first version of the lines and on the repaired ones. It and the lead probe exit 0 in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The recipe's other browser probes were not rerun, because the specimen did not change. The strangers' notes still describe the recipe as they found it.

**Still unknown**
- Alt+Left or Cmd+Left on a tab in installed browsers.
- Installed Safari on Back after a link, and the next Tab in Firefox after Back.
- What screen readers say.
- The page-swapping script in installed browsers. The recipe describes it and links its 33 lines, but does not print them.

For the author:

- May tabs have an address? I recommend yes, as a memory only: `location.replace` plus a `hashchange` listener, written by the app and documented in tabs.md, not built into the element. Price: about a dozen lines for the app, one remembering strip to a page, and a memory that ends at the next search or page number. If you expect Back to return to the previous tab, each choice must be a step, and the keyboard then needs a repair.
- Should the kit leave Alt, Ctrl and Cmd with an arrow, Home or End to the browser? I recommend yes, in every element that walks with the arrows, unless a pattern asks for the modifier (Ctrl+Home in a grid, Alt+Down in a combobox). Price: one guard in each element and a test. Until then a page with tabs needs the recipe's last lines, or the keyboard's Back fails on a focused tab.
- Should the kit's link draw the current mark itself? I recommend yes: text colour, medium weight, no underline, written with `:where()` so that pagination and breadcrumb still win. Price: one rule and one test. Until then every page writes its own rule, and must remove any broad one.
- In the pagination, should an unreachable Previous stay or go? I recommend that it stays in a row of numbers, without `href` and with `role="link"` and `aria-disabled="true"`, and is left out everywhere else. Price: listeners meet one item they cannot use. A screen reader that passes over it in silence would change my mind.
- Should the demo's Recipes, Pantry and Notes stay tabs? I recommend using tabs there for views of one thing, such as jars by variety and by date, and links in a `nav` for the notebook's parts.
- Could you spend a few minutes in installed Safari and Firefox? First, open a long page, Tab to a link near its end, press Enter, go Back, press Tab: if the next link has the focus, real pages cost the keyboard nothing. Second, focus one of the kit's tabs and press Cmd+Left: I expect the page to stay and another tab to be chosen. The first is the check most able to change the recipe.

For the elements:

- Tabs, toolbar and menu, modified keys: Alt+Left or Meta+Left on a tab, Alt+Left in a toolbar and Alt+Down in a menu are cancelled and taken as the plain arrow. Observed in three engines (recipe-place-answer-or-view-break.mjs). In Playwright's WebKit, Meta+Left goes back from a link, but not from a tab. `nextIndex` in src/keys.ts is given only the key, and none of its three callers checks the modifiers. Tree and splitter have the same gap by reading their source; they were not run. Calendar and table already check modifiers.
- Tabs, inside a form: tabs with no `type`, as tabs.md shows them, submit the form before the module arrives and do nothing afterwards. The kit adds `command` and `commandfor`, so the button is no longer a submit button, and HTML stops at a button with a form owner and no `type`. Observed in three engines (recipe-place-answer-or-view-trial.mjs, and again by the stranger who built the page); HTML's steps read. Put `type="button"` in every example, and consider having the element write it. That would not cover the time before the script arrives.
- Tabs, a disabled tab: one with `aria-disabled` still sends `--select`, and the kit then refuses it. An app that acts on the command must test for it, and an app that writes `aria-selected` on a disabled tab opens it. Observed in the break probe. tabs.md should say both.
- Tabs, an address: tabs.md says nothing about addresses. Add the recipe's remembering lines, with their limits: one strip to a page, and forgotten by a search. With `location.hash` instead, three arrows added three Back steps, and Back left the keyboard on a tab no longer selected. Observed in recipe-place-answer-or-view-lead.mjs.
- Tabs, late script: every panel shows until the module arrives, then all but one go, along with whatever was being read. Observed with the module held for two seconds (recipe-place-answer-or-view-address.mjs).
- Tabs, pagination and segmented control, forced colours: under emulation the selected tab, the current page number and the checked segment look like their neighbours in Chromium and Firefox. WebKit kept the kit's colours, so it proves nothing. Observed in recipe-place-answer-or-view-marks.mjs; the builder saw the same for tabs and page numbers.
- Link: `aria-current` is not drawn in a plain `nav` or in steps. `a:any-link:where([aria-current=page])` left breadcrumb and pagination unchanged at rest, under the pointer and with the ring; the same rule without `:where` repainted the pagination. Observed in the marks probe. Still to decide and test: covering `step`, and ignoring `aria-current="false"`.
- Pagination, the previous link: the published one keeps its `href`, and click, Enter and modified click all follow it. Use `<a role="link" aria-disabled="true" aria-label="Previous page">` without `href`. Observed in three engines; ARIA in HTML says to remove the `href` and shows this form.
- Pagination, its documentation: say that page links must carry the rest of the query, since `?page=2` on `/pantry?q=quince` drops the words (observed in the break probe). Say also that the chevrons must be swapped on a right-to-left page: Previous stood on the right still showing `chevron-left` (observed), and icon.md says an icon mirrors nothing (read).
- Breadcrumb: the example's last link has `href="#"`, which jumps to the top and changes the address. It should be the page's own address. Read in breadcrumb.md; the behaviour comes from the map.
- Links drawn as tabs: the kit has no such drawing. Nobody has asked for one; defer.

For its neighbours:

- Read it, work down it, or write in it; Let me look around before I choose; What else can I do with this?; Keep this beside me: each uses an element that walks with the arrows. Toolbar and menu swallow Alt with an arrow (observed). Tree and splitter appear to do the same (read, not run).
- The map, reading.md, 'Should someone else see this from the address?' and 'How do I get back?': the statement that Back loses the keyboard's place holds only when the page is not kept alive. With the back-forward cache on, Chromium and Firefox returned focus to the followed link (recipe-place-answer-or-view-kept.mjs). Its 'What would change my mind' is now partly answered; installed Safari is still open.
- Put me back where I was: the same finding applies to any claim there about focus after Back. Playwright switches the cache off, so its default result says nothing about a kept page. In the shared browser test Firefox 162 fires `blur` then `focus` on return, so a script listening for either will hear it.
- All probes that observed Back in Playwright's Chromium or Firefox saw a page rebuilt from nothing. Form values and open folds seen after Back may differ when the page is kept.
- Show me all of it: its lines that reveal a linked panel use the panel's `id` as the address, while this recipe's remembering lines use `#order=date`. An app that wants both must join them in one listener. That combination was not tried.
- What else can I do with this?: its `popover` list of links and this recipe's folded menu are the same thing. That recipe owns the line that closes it after a link within the page; this one owns the CSS that unfolds it in a wide window.
- Which of these?: List or Grid is a radio group over one list, and its markup now stands in this recipe. With tabs there were two copies of the list, and a tick made in one was missing from the other (recipe-place-answer-or-view-list-or-grid.mjs).
- The essay, the-page-that-is-already-finished.md, 'A menu that folds': its rule leaves a narrow, centred, bordered box in a wide window. `#site-menu:not(:popover-open) { all: unset; display: block }` cures it in three engines.
- Tabularius writes `location.hash` for each panel, so every tab passed with an arrow should become a Back step; `location.replace` for the panel alone would avoid it. Practical-pig has no listener for a changed address, so one pasted in the same window should be ignored. Both were read in source and reproduced only in reduced pages; neither app was run. These two facts are no longer in the recipe.
- dev/demo.html: its `nav` named Notebook holds only buttons and no links, and shares its name with the tabs beside it (from the map).
- probes/links.mjs exits 1 for two links in orchestration.md, to decisions.md and tasks.md, which are not written yet. No link in this recipe is broken.
