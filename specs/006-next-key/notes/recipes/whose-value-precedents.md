# Whose value is it: what tools that live with the question say

## The answer

The tools name a source in words (the BelType store inspector, practical-pig, DevTools, VS Code) or colour the name and give the source on demand (Webflow). Where a tool can take a declaration off, it is a separate act (*reset*, *remove*, a checkbox), and none of the sources read makes emptying a field mean it. The BelType store inspector says where an inherited value comes from, but **neither the pane nor the store under it can take an own value off** and fall back.

## Vocabulary

All *read*.

| Fact | Store inspector | Amendments pane | practical-pig | tabularius | Public tools |
| --- | --- | --- | --- | --- | --- |
| written here | nothing | accent bold name, *reset* shows | nothing; a field | “this tabula”, “sets”, “adds” | DevTools: the element's rules; Webflow: blue; VS Code: a bar |
| inherited | “from doc” | greyed computed value | “From the type X” | “inherited”, “(root)/…”, “core” | “Inherited from …”; amber |
| overriding | “overrides doc” | none | “not in force: its own is” (on the loser) | “overruled” (on the loser) | crossed out (loser); “Modified in” (other scopes) |
| shared | none | “dresses n blocks” (rules) | “shared by 12”, “held by 12” | none | none read |
| computed | “computed” | greyed, same as inherited | “quantities”, unit cell | none | DevTools: the Computed tab |
| not set | chip “null” | none | “not set”, “unknown”, “not read: T” | “default” | VS Code: “default” |
| cannot be written | read-only field, tooltip | read-only extent | `output`; “Shown, not written: …” | whole view | “Managed by your organization” |
| taking it off | **none** | *reset*; “Remove p from …”; “Delete” | **none** | none | “Reset Setting”; “Reset”; checkbox |

One word, two facts: “held by 12” counts the things of a type, while `v.held` is drawn as “shared by 12” (a third “held” is this study's read-only field). “Computed” is a `calculate` bind in the inspector and the cascade's result in DevTools. One fact, several words: a losing value is “not in force”, “overruled” or crossed out.

## What I saw

**Store inspector** (`studio-app` at `e744bef`, `src/components/store-inspector.js`; *read*).

- Lines 307–308: “computed”, else “from X” when inherited, “overrides X” when shadowing, else nothing. “doc” is the parent item's name. A longer sentence sits in a `title` on the same `span`, which is not focusable.
- Drawing (`studio.css` 171–173): inherited is quiet text with a dashed edge (a checkbox gets no edge); computed is a filled, edgeless, read-only field; overriding has only its words.
- The words are **only near the field**. The `label` names the key; the origin `span` has no `id` and there is no `aria-describedby` (lines 174–243).
- Editing an inherited value writes an own one (“overrides X”). Typing the inherited value itself does nothing: the store returns early, so as not to “turn an inherited value into an override” (`prosemirror-stores/src/graph.js` 297–298).
- No removal: no control in the row, and the graph has `set` but no delete (same file, from line 248). Escape and “Take it” only discard typing.
- Emptied field: refused in red, the empty box stays, on the studio's schema (`values.js` 79). On structured marks it is refused when a text field shows the value (`plugin.js`, in `fieldsTransaction`), and otherwise appears to be written as empty (*reasoned*).
- Null: a chip saying “null”, no input, tooltip “A null value cannot be edited”.

**Amendments pane** (`src/amendments-pane.js`; `studio.css` 305–321).

- *reset* unmarks the row and returns focus (line 50). While a rule is edited, *Save* replaces its declarations, so a reset one is dropped; the last one removes the rule (`prosemirror-veneer/src/model.js` 182–189).
- Outside editing, a property that an existing rule already declares rests greyed like any other (lines 183–193). So greyed does not mean “not written”.

**practical-pig** (`app/pick.html` at `aa04623`).

| Phrase | Case | Where |
| --- | --- | --- |
| “From the type X”, “held by 12” | sets the thing takes from its type | heading over several groups (1871–1872, 1927) |
| “Material from the type X” | material taken from the type | heading (1879) |
| “Its own: its type is made of …, which is not in force.” | own material wins | line under the group (1883) |
| “its type's” | classification | row (1887) |
| “shared by 12” | one value, many holders | row (1860) |
| “not written here: two sets of this name have it” | ambiguous address | row (1857) |
| “not in force: its own is” | the type's value, shadowed | row (1869) |
| “not set”, “unknown”, “not read: T” | in the file with no value; logical unknown; unreadable | row (1861) |
| “Shown, not written: …” | a reference line that cannot be written | line under the group (1895) |

For the heading: a source shared by consecutive sets is said once, and the file keeps row words for facts that differ row by row, including classifications, where own and inherited mix in one group. Against: the heading is an `hgroup` outside the `fieldset`s, so no field's name or description carries it, and a later set of the same type relies on a heading further up (*reasoned*). Here inherited also means unwritable, so the heading does both jobs.

Emptying a text field and pressing Enter writes an empty string; the property stays (`pick.html` 1949, `change.mjs` 69–79, *reasoned*).

**tabularius** (`7aeba7b`): yes. A cascade table shows each layer's “default”, “sets”, “adds” or “overruled” (`src/inspect/app.js` 1240). But `src/pins.ts` 15 admits that a child writing exactly its parent's value reads as inherited.

**Public pages**, all *read*.

- DevTools: [“Inherited from …”](https://developer.chrome.com/docs/devtools/css/reference#inherited); [overridden is crossed out](https://developer.chrome.com/docs/devtools/css/issues#overridden); [its checkbox](https://developer.chrome.com/docs/devtools/css/reference) crosses a declaration out and keeps it ([Firefox](https://source.firefox.dev/docs/devtools-user/page_inspector/how_to/examine_and_edit_css/index.html) toggles likewise). The likeness with the kit's mark misleads if the saved document lacks the line while the row still shows the typed value (*reasoned*).
- VS Code: [`@modified`](https://code.visualstudio.com/docs/configure/settings#_modified-settings) includes a value set in JSON even if default; [*Reset Setting*](https://code.visualstudio.com/docs/configure/settings#_reset-settings); [“Modified in”](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/preferences/browser/settingsEditorSettingIndicators.ts). In [its source](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/preferences/browser/settingsEditor2.ts), choosing the default in user scope *removes* the setting; workspace, layout and language scopes keep it.
- Webflow: [blue is set here, amber inherited, and clicking amber shows from where](https://university.webflow.com/videos/style-labels-in-the-designer); Alt-click resets. `WebFetch` was my only witness.
- Fixed values: [NSW Government](https://designsystem.nsw.gov.au/docs/content/methods/inactive-fields.html) says plain text; [Carbon](https://carbondesignsystem.com/patterns/read-only-states-pattern/) keeps read-only for controls that can otherwise be edited. Neither page cites user research.

## What surprised me

- The studio does state a source. The map's “it does not say where the resting value comes from” is right for the amendments pane only.
- Two tools deliberately do not keep “the same, said here too”: the store's graph, and VS Code's editor in user scope. The map's row “Say it here too” is a choice these two refuse.
- Webflow lets colour carry the source at rest, with the name one click away.

## What I could not settle

- What DevTools does with an emptied value: a run would settle it.
- How any of this sounds in a screen reader: none was run.
- What the amendments pane does with an emptied length (it would send the bare unit, line 228): the page's gate decides, and I did not run it.
- Whether VS Code's shipped release matches `main`.
