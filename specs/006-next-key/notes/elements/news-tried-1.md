# Tried: callout, status, toast on paper

## The answer

Toast on paper and the callout's document and page work as written. The status rule repairs the shape but breaks the lone word in WebKit: with a border that reaches the middle, the word inside the mark drops out of `innerText` and copied text. Writing the same rule inside `@media print, (forced-colors: active)` repairs the case and leaves the screen as today.

Probes: [the plans](../../probes/tried-news-1.mjs) (exits 1, on the two status failures), [the lone word](../../probes/tried-news-2.mjs) (fails on the planned rule), [the candidate](../../probes/tried-news-3.mjs) (passes). Playwright's Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

All **observed** unless marked.

The three `git apply` lines apply to a fresh copy of `cda1976`; it builds, 108 tests pass, and only the status and toast rules change the sheet.

**Status.**

- The case is real: "Synced" is given twice with a filled mark and once with an empty one, which has the same box. In forced colours the grey dot, `ok`, `new` and `off` are one picture today.
- With the rule, those three are told from `off`; `warn` and `danger` still differ (Chromium, Firefox). No mark on `dev/status.html` moves or changes size; `off` keeps 2 px. That page has the log line and the dock button.
- **It fails in WebKit.** `File <small class="status ok">Synced</small> end` gives "File Synced end" today and "File  end" with the rule, in `innerText` and in the selection. Playwright's tree still has the word. Chromium and Firefox keep it.
- **The mark is not always solid.** At some fractional zooms and densities one or two light device pixels remain in the middle (Chromium at zoom 1.33; Firefox also at 1.1). Today's hole is 9 to 20 pixels, so this is cosmetic.

**The candidate.**

```css
@media print, (forced-colors: active) {
  small.status:not(.off) { border-width: calc(var(--ins-status-inline-size, var(--ins-size-dot)) / 2) }
}
```

On screen every mark is today's picture and the word stays, in all three. In forced colours the three are told from `off`. In Chromium's PDF without backgrounds the middle of `ok` is inked (today not).

**Toast on paper.**

- On `dev/toast.html`, two toasts, one of them `role="alert"`, show on screen and are hidden for print. An app's own `@media print { .toasts { display: grid } }` wins.
- Chromium's PDF of 66 lines: the toast is on three sheets of three today, none with the rule.
- Neighbour: a `role="alert"` callout still prints.

**Callout.**

- Today an empty alert is 26 px high, and `role="status" class="warn"` draws no bar.
- A note inside a status is as high as alone; the empty status is 0 high.
- The patched page's **Print twelve labels** draws the warning and logs it; two presses leave one note.
- Chromium describes a field by the whole notice as "… Take theirs Keep mine", by the `<p>` as the sentence alone.
- A status mark before the words tells three callouts apart in forced colours, with or without the status rule.

## What surprised me

- **"Takes no room when empty" holds in block flow only.** In a flex column with a 16 px gap, the empty status doubles the distance between its neighbours to 32 px. Likewise a grid (reasoned).
- **The new sentence contradicts the kit.** `callout.md` would say a field names the `<p>`; `properties.md` line 23 says `aria-describedby` names the notice, and `dev/properties.html` and `dev/studio.html` do so (read). The callout plan leaves them to the properties plan, and that plan's edits do not mention the change (read).
- **Focus after Take theirs has no owner.** [The properties plan](../../elements/panes.md#properties) hands it to "the callout's plan". The callout plan and its patch say nothing about it (read).

## What I had to guess

The callout has no single failing case, so I tried the sentences under *Case and evidence*. I did not write the `CHANGELOG.md` lines or try `marks.patch` on `guide.md`.

## What I could not settle

- Whether installed Safari and VoiceOver lose the lone word as Playwright's WebKit loses it from text. Hearing the table in `dev/shell.html` would settle it. The candidate avoids the question.
- Firefox and Safari sheets; a real Windows theme.
- Not rerun: scrolling a callout into view, the field in a property row.
