# The comparisons

> **Ruled 1 January 2027:** all ten as recommended. They are in the kit since the same day, and [`accepted.mjs`](../probes/accepted.mjs) holds each one. Where the built rule differs from the one tried, [the phase's page](../README.md#what-was-accepted) says so. What follows is as it was shown.

Matters of taste, for Egildo to judge. Each picture shows the same content now and under each alternative, light above dark. The rules tried are beside it, in the `.css` of the same name, and [`compare.mjs`](../probes/compare.mjs) draws every picture again.

Each alternative was first tried by the reader who proposed it, then attacked by a checker who had not seen it before, in Chromium, Firefox and WebKit. What is shown is the rule after that attack. “Recommended” is the writer's opinion and no more.

## 1. A tree row in a narrow pane

![A tree row, now and with the code giving way first](./tree.png)

- **The task.** Find a paragraph by its name in the studio's structure pane.
- **What was hard.** At the pane's narrowest, 233 px, the chosen paragraph's name is 1 px wide, and the row reads “PARAGRAPH .name”. Ten names are cut there, and three at the width the pane opens at.
- **The change.** The code gives way before the name, down to four characters, and the name keeps room for two letters. In `tree.css`, no new token.
- **Measured.** At 233 px the chosen name has 45 px where it had 1. At the opening width two names are cut and not three. Widths from 560 to 180 px, both densities, text at 200%, both directions, three engines.
- **The harm.** A code is cut sooner: `#dettaglio` reads `#de…` at the opening width, and at the narrowest a code is two characters and dots.
- **Refused on the way:** the kind in small letters, without capitals. On the chosen row of a tree with the focus, and in every row in forced colours, the kind and the name are one colour, and “Paragraph Paola Esempio” reads as one phrase. Also a container query that hides the code: a tree that takes its width from its content then collapses, and the code leaves the accessible name.
- **Recommended: A.**

## 2. A count after a name

![A count after a name, now, further away, and grey](./count.png)

- **The task.** Read “Structure 26” as a name and a number.
- **What was hard.** In a heading and a tab the number stands a word space from the name, 2.7 px, and reads as part of it. On a button it has always stood 8 px away.
- **The change.** A: `space.1` more before the count in a heading, a tab and a legend, which makes it the button's 8 px. B: the same, and the count of a pane's heading in the second grey, `color.text.2`.
- **Measured.** The gap in nine places, both densities, 200%, names that run the other way, three engines. The grey is 4.96 to 1 in light and 6.73 in dark.
- **The harm.** A: a strip of four tabs grows from 418 to 438 px, and scrolls a little sooner on a phone. B: of two headings on one page, only the pane's has a grey count, and it amends the ruling that a count keeps the colour of what is around it.
- **Recommended: A.**

## 3. The arrow of a select

![The arrow of a select, now and as a chevron](./select.png)

- **The task.** None failed. The arrow was the heaviest mark in every form.
- **What was hard to like.** Chromium draws a solid black triangle, beside thin chevrons in the tree, the calendar, the disclosure and the sorted column.
- **The change.** The chevron the disclosure already draws, in `color.text.2`, through `select::picker-icon`. In `field.css`.
- **Measured.** The field keeps its height at both densities and at 200%. It is 2.6 px narrower in Chromium and 6 px in WebKit. Forced colours and paper draw it.
- **The harm.** The engines still differ: Firefox ignores the rule and keeps its own chevron, and WebKit already had one, which becomes a little heavier and sits about 1 px high. The attack found two faults, both mended in the rule shown: the chevron was squeezed into a tick beside a long option, and stayed dark on a select that is unavailable.
- **Recommended: A.**

## 4. The solid button held down

![The solid button held down, now, as under the pointer, and one step further](./held.png)

- **The task.** Press Save, and see that it was pressed.
- **What was hard.** A solid button held down takes the ink it has at rest. That was chosen, so that with a mouse the press would read as a step away from the pointer's ink. A finger has no pointer before it, and there nothing changes at all. Every other button goes one step further when it is held.
- **The change.** Both are a token, `ins.button.solid.active`. A: it points at the pointer's ink, `color.inkStrong`. B: at a third step of ink, a new colour role, `color.inkDeep`, on the next step of the palette's grey, 700 in light and 300 in dark, as `accentDeep` is to the accent.
- **Measured.** From rest to held under a finger, A is 1.68 to 1 in light and 1.35 in dark, B is 2.37 and 1.68. The label on B's ground is 7.13 in light and 8.86 in dark.
- **The harm.** A: with a mouse, nothing changes at the press. B: a colour role more, and with a mouse in dark the step is slight, 1.25 to 1.
- **Recommended: B,** since it is the rule the other buttons follow.

## 5. A question, and a group of fields, in plain HTML

![A fieldset now, with the box taken off a question, and with the house's line](./question.png)

- **The task.** Write a form from the documents alone. The stranger wrote `<fieldset><legend>` with radio buttons, as HTML asks.
- **What was hard.** The browser's grooved frame came out, with a legend larger than every label beside it, and the choices touching one another.
- **The change.** A: a fieldset that holds only radio buttons or checkboxes is a question, and is drawn as one more field, its legend in the label style and `space.3` between the choices. A fieldset that holds fields is a group, and has the house's line, `color.line`. B: both have the line. A new rule for `fieldset` without a class.
- **Measured.** The name of the group is in the accessibility tree of all three engines with the box and without it. No sideways scroll at 320 px, nor at 200%. Nested, unavailable and refused groups draw cleanly.
- **The harm.** Without the box a group of fields looked like a stray label over its first field, which is why A keeps the line there. Both take off the browser's 2 px at the sides. An app that liked the frame loses it. A fieldset inside a notice or a callout is left as it is.
- **Recommended: A.**

## 6. A long word on a phone

![A German page at 390 px, now and with long words breaking](./words.png)

- **The task.** Read a German page on a phone.
- **What was hard.** “Benachrichtigungen” as a title is cut at the window's edge, and a long name in a table pushes the last columns out of sight. In a dialog the stranger lost the two columns that mattered.
- **The change.** In a heading and in a row's name, a word of twelve letters or more may break, with a hyphen where the page says its language. Addresses, paths and code take no hyphen. In `base.css` and `table.css`.
- **Measured.** The page in the picture is 390 px wide where it was 468, in three engines. On every page of the kit one word more is split, `role="alertdialog"`, which is too long in any case.
- **The harm.** WebKit does not know the limit of twelve letters, and narrows a name column in a wide table from 247 to 138 px. An address written as plain words in a heading still takes a hyphen. The first form of the rule split “notebook” and “narrow”, which would have fitted on the next line, and was given up.
- **Recommended: A.**

## 7. The inspector at its narrowest

![Property rows at 233 px, at 304 px, and with the value below its name](./narrow.png)

- **The task.** Read and change a font size with the inspector drawn in as far as it goes.
- **What was hard.** At 233 px the field for the size has no room for its value: “11” is not there at all, and the amount loses its euro sign.
- **The change.** A: a pane that holds property rows is never narrower than 304 px (19rem). On a phone, where the pane is a sheet, the limit does not hold. B: the pane keeps its 233 px, and below 304 the value goes under its name, by a container query.
- **Measured.** The studio's rows read whole from 283 to 303 px, by density and engine. The dragging, the keys and the sheet on a phone work in three engines under both. B was mended after the attack and looked at again in Chromium alone.
- **The harm.** A: in a window of 1,000 px with both panes at their widest, the middle one goes from 233 to 178 px. A width an app has stored comes back a little different. If the rows go because nothing is chosen, the next arrow key on the splitter jumps 61 px and not 14. And `dev/properties`, at the normal density and with longer names, would need 341. B: a row is twice as tall, and the sheet has seven rules more.
- **Recommended: A.** It also keeps the tabs and the close button on one line.

## 8. A pane's head when the pane is scrolled

![A pane scrolled: its head gone, staying, and staying with a line](./head.png)

- **The task.** Close the pane, or change its tab, from halfway down.
- **What was hard.** The head goes with the rest, 1,094 px out of sight in the studio, with the name, the tabs and the button that closes.
- **The change.** A: the head stays, over the pane's own ground, and what the keyboard reaches is scrolled clear of it. B: the same with a line under it, `color.line`.
- **Measured.** Tab and Shift+Tab through the studio, the shell's page and a long pane, three engines: nothing that has the focus is under the head, and no ring is cut. The sheet on a phone, forced colours and the other direction hold.
- **The harm.** Under a head of two lines a link into the pane lands 24 px too high. Something of an app's own that sticks to the pane's top goes behind the head. Without the line, in the dark and in forced colours, words are cut with no edge to say where.
- **Recommended: A,** since a dialog's head stays in the same way and has no line. If you prefer B, the dialog should follow.

## 9. The ring under a warm brand

![A terracotta brand, with the focus ring in the accent and in the ink](./warm.png)

- **The task.** Tell the field that was refused from the one that has the focus.
- **What was hard.** Under a brand near red the focus ring is almost the colour of a refusal, and the two are drawn alike.
- **The change.** A line of advice in the guide, and nothing in the kit: `:root, :host { --ins-ring-color: var(--ins-color-text-1); }`. The example app, which is terracotta, would follow it.
- **Measured.** The ring is 16.8 to 1 against the page in light and 14.9 in dark. The calendar's chosen day and the tree's chosen row have a light ring of their own, and do not change.
- **The harm.** Round a solid button the ring is the button's own colour, two pixels away, and reads as a heavier button. Round the cross of a chip it can look like an icon.
- **Recommended: A,** as advice and not as the kit's own default.

## 10. While the font is on its way

No picture, since it is a movement. While Archivo loads, the page is written in another sans, and when it lands the lines move.

- **The change.** A stand-in: Arial drawn at 98 per cent, second in the list, which takes nearly the same room. The serif has one too, Georgia at 107 per cent. Two `@font-face` rules the build writes, and no file.
- **Measured.** In Chromium the example app moves 24 px now and none with it, and the type page at 390 px moves 312 px now and 5 with it. In WebKit the app goes from 24 px to between 1 and 3.
- **The harm.** Firefox skips the stand-in while it waits. Plain Arial, next in the list, helps there on some pages and not on others. In WebKit one page moves 14 px where it moved 2. An app with a font of its own gets nothing. Not tried on Windows or Linux.
- **Recommended: yes,** and it can wait.

## Refused

- **A focused table row in full accent.** The reader of tastes tried it again, [as pictured](./refused-table-row.png). The ruling against it stands: on the accent the checkbox and the focus ring vanish, and the status marks nearly do, at 1.2 to 1.7 to 1 where they owe 3.
- **Raising the two chevrons of an unsorted column** by an eighth of their size: visibly high in three engines.
- **`overflow-wrap: anywhere` on headings and row names:** it crushed the names in a wide table from 247 to 67 px.

## Not checked

- A real phone, a finger, a printer, Windows, and any screen reader.
- Installed Safari. WebKit here is the build that Playwright brings.
- The open list of a select in Chromium with the new chevron.
- The narrow inspector in forced colours and on paper.
- Languages other than English, Italian and German.
