# Brief for the readers

You judge the look and the feel of insufferable, a lean design system of plain HTML, one stylesheet and a few web components, in `/Volumes/dev/Codeberg/insufferable`. Its house style is called Ultramarine: warm paper, ink for the main action, ultramarine for links, choice, focus and pressed controls, IBM Plex Serif for the two top headings, Archivo for everything else, Geist Mono for code. Read first [the phase's plan](../../docs/next/5-ultramarine.md), the sections “Ultramarine” and “Where the kit left its own advice” of [the decisions](../../decisions.md), and “Limits that stand” in [the evidence of Phase 4](../006-next-key/notes/phase-4-evidence.md). What is ruled there stays ruled, unless you can show on a real page that it hurts somebody at work.

## The rules

- **You change nothing in the repository.** You write one report, `specs/008-ultramarine-in-use/notes/<your name>.md`, and the scripts it rests on, `specs/008-ultramarine-in-use/probes/<your name>-*.mjs`. Everything else, pictures too, goes in your scratch folder. No build, no git command that writes, no installs. Other repositories under `/Volumes/dev` are read only. Stop only programs you started.
- **Browsers** run through [`browser.mjs`](../006-next-key/probes/browser.mjs): read its head. Always `SLOTS=4`. [`views.mjs`](./probes/views.mjs) takes the critical views, and `CSS=<file>` in front of it adds rules after the kit's sheet: that is how you try a cure. Keep each command to about a minute, by running independent parts at the same time, three at most.
- **Look at your pictures.** Open them and say what you see, at normal size first. Two faults of Phase 4 had passed every measurement and were found in a picture. Then measure what you saw.
- **Work, do not inspect.** Do the task from start to end as the person would, and write down where you hesitated, read something twice, or lost your place.

## What a finding is

At most ten, the ones that matter most first. For each:

- **The task,** and what was hard to see or do.
- **Evidence:** what you saw or measured, the page, the size, the scheme, the engine, the script that repeats it.
- **Whose it is:** a shared role or scale, one element's own token, a rule of the kit's sheet, the page's own CSS, or the recipe's words. Name the file and the line.
- **The change in one sentence, and the smallest rule** that makes it. Tried, with what it looked like, or say that you did not try it. Try taking a border or a colour away before adding one.
- **The case it could harm.** Another page or element that reads the same token or rule, and what happened there when you tried.

Say also **what is good and must not be lost,** in a few lines, and **what you did not check.** “Nothing to change here” is a good answer. Do not pad the list: a small true finding is worth more than three likely ones.

Plain English, short sentences, British spelling, no em dashes, one line per paragraph in Markdown.
