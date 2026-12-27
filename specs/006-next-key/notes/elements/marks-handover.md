# Handed over: marks

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`marks.md`](../../elements/marks.md), by an Opus lead, finished at 12:36, after correcting it from the trials.
- **Scouts** (Sonnet) reported on avatar, count, divider, tag.
- **Patches:** [`marks.patch`](../../elements/marks.patch).
- **Trial 1** (Sonnet): finished, [note](./marks-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./marks-tried-2.md).

The lead's own summary:

> All four plans for the marks stand; none was downgraded. The divider and the count each get a small rule in the stylesheet. The avatar and the tag change in their documents and pages only. The workers' main findings held when I checked them, and the plans, the patch, the sketches and the probe are corrected.
> 
> What changed since the last report:
> - **Divider:** a bare hr in a flex row or a toolbar no longer pushes what follows to the far end. The plan now names this cost and its replacement, `margin-inline-start: auto` on the next button. I searched the repositories of the author's apps that use the kit, and none relies on it.
> - **Count:** the new rule has a price the plan had missed. In a tab, a legend or a heading, a foreign name that ends in a full stop has the stop drawn rightly today, because of its count. With the rule the count is right and the stop is wrong, unless the name is in a `bdi`. The rule stays, because every foreign name gains by it and only those with a mark at the end lose.
> - **Avatar:** `dev/index.html` is added, where a group's label still repeated its three names.
> - **Tag:** the document now says that a tag goes neither in a solid button nor in a toggle, and gives the contrast in a button held down. The sentence about copied capitals is corrected: they are pasted from WebKit only.
> - **Changelog:** both stylesheet changes now have their line written out.
> - **A collision:** the news patch rewrites the same line of `guide.md` as the count patch, and `git apply` then refuses the whole count command. The plan says what to do. No other family's patch collides.
> 
> I applied the corrected patch, part by part with the plan's own commands, to a fresh copy of the kit. The build and all 108 tests passed there. The probe passed on the built sheet, and on today's sheet the same command fails, as it should. The engines were Playwright's Chromium 153, Firefox 155 and WebKit 26.6; the avatar part ran in Chromium only. Nothing shipped was touched. No screen reader, installed browser, real contrast theme or paper was tried.
> 
> Files, all under /Volumes/dev/Codeberg/insufferable/specs/006-next-key: elements/marks.md, elements/marks.patch, sketches/divider.html, sketches/count.html, probes/element-marks.mjs.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| divider | change | Clear the side margins and stretch the line on both axes; do not draw a divider that follows a visible one; remove the token group ins.divider.adjoined and the hr rule that the demo and the starter app each carry; correct the document. The price: a short hr starts at the start, and a bare hr in a row no longer pushes what follows to the far end. | nothing |
| avatar | change | Documents only: beside a written name the avatar is silent (aria-hidden on initials, empty alt on a picture); the group's label says what the group is, on dev/index.html too, and its last item names the people left out. | For hidden avatars and groups only: the shared rule for the hidden attribute, in elements/actions.md |
| tag | change | Documents only (in tag.css, the comment): correct the three sentences, add the checked row to the contrast table as not gated, say that a tag goes neither in a solid button nor in a toggle, and give its contrast in a button held down. | For a hidden tag only: the shared rule for the hidden attribute, in elements/actions.md |
| count | change | Add unicode-bidi: isolate to the count's rule, and a second selector for a data in a heading that is a child of a header; document the space before the number, the empty count, the icon button's label, and bdi around a foreign name that ends in a full stop or any name the page did not write. The price: such a full stop, held in place today by the count, needs the bdi. | No decision. If the news patch is applied first, its line in guide.md is edited by hand |

Left for the author:

- May the number in a heading of any `header` be drawn as a count, in the regular weight with tabular figures? I recommend yes: shell.md already writes one there, and it would match the tabs beside it. The price is that practical-pig's two pane headings change a little, and a year in a page's heading would be lighter too.
- Does VoiceOver spell a short tag, such as IFC, letter by letter? The capitals reach Chromium's tree, and a WebKit report says VoiceOver reads them. If you hear it spell, the way the tag draws its capitals should be reconsidered; until then only the documents change.

Handed to other families:

- For news: news.patch and the count part of marks.patch rewrite the same line of guide.md, the one that begins "Some are markup alone". Whichever goes second needs that line by hand; for the count, leave out --include=guide.md and add "or a pane's heading" to its list. I checked the other families' patches that touch the same files, and none collides.
- The `hidden` attribute is ignored by much of the kit, tag and avatar among them. Two plans propose different shared rules: actions.md wants an important declaration in the base layer, and news.md a separate layer, ins.hidden, with a plain one. One must be chosen. news.md also links to a file elements/shared.md that does not exist. If both are refused, marks.md gives the selectors tag.css and avatar.css would need.
- The tree draws the second grey (text.2) on the accent's tint in a selected row without focus, and the contrast gate does not hold that pair. The kit's own theme passes at 4.79 and 6.43, but the yellow brand in test/theme.test.ts gives 4.26 in dark. Adding the pair to src/color.ts makes two theme tests fail, so the theme generator would have to be able to move the grey or the tint.
- For overlays: menu.css clears the side margins of its hr, which the divider will now do itself. That declaration and its comment can go when the menu is next edited; leaving them does no harm.
- For overlays: a bare hr in a toolbar still draws nothing, and with the divider's change it no longer pushes the next button away either. Practical-pig draws an upright one with its own rule, which divider.md will now quote. A second app would be the reason to take it into the toolbar.
- In a menu, two dividers with only hidden items between them both stay drawn. The app hides the line with its group; menu.md could say so.
- For panes: a tree's type-ahead skips a tag only when the tag is a direct part of the row. If the tag and the name share a wrapper, typing the first letter of the name does not find it (scout's probe).
- For panes: before its script runs, a tree row draws its count before a foreign name. The count's rule repairs that too (worker's probe).
- WebKit's source suggests that a list drawn without markers and outside a nav is not announced as a list. That would touch every such list in the kit; it was read, not heard.
- A class in a basic element's stylesheet is taken for a variant by test/standard.test.ts, so a plan that writes .pane or another element's class in such a sheet will fail that test.
- The untracked folder /Volumes/dev/Codeberg/insufferable/undefined/, holding button screenshots from the morning of 27 December, is still at the root of the repository. It looks like the output of another agent's probe with an unset path. I did not make it and left it alone; it should not be committed.

## What was done with it

Nothing more: the Opus lead had corrected it from the trials.

## The last sweep, 27 December 2026

- No change to the plan. The count in a heading and the divider in a row are now among the choices the author is shown.
