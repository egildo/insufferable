# A working copy that several leads shared

On 27 December the leads of four families used one scratch copy of the kit, `scratchpad/kit`, each believing it was theirs. The repository and its `dist/` were never touched.

| When | What happened to the copy | What it puts in doubt |
| --- | --- | --- |
| 10:53 | *waiting* made it, and edited `progress.css` and `meter.css` | |
| 11:00 | *records* deleted it and made it again, then built its own table, cards, empty and chips | anything *actions* or *waiting* measured there afterwards |
| 11:04 | *waiting* ran `probes/element-waiting-lead.mjs` against the stylesheet built there | that run may have measured the build of *records* |
| 11:12 | *news* unpacked the base over it | any patch or check *records* made from it afterwards; its edits to documents and `dev/` were lost |

*Actions*, *answers* and *values* had moved to folders of their own by then, by what their commands show.

**For whoever tries or reviews the plans of *records* and *waiting*:** take no “tried” on trust. Apply the plan's own words to a fresh copy, find the change in the file the browser loads, and see the case fail without it. A patch that is empty, or that does not match its plan, comes from this. The build that *records* lost is in `scratchpad/kit-dist-saved`, while the scratch folder lasts.
