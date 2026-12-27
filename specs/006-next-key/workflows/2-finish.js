export const meta = {
  name: 'next-key-finish',
  description: 'Phase 2, the short ending: one Sonnet agent for each family checks and repairs what Opus handed over, two write the decisions and the order of work, one Opus agent makes the last sweep',
  phases: [
    { title: 'Plans', detail: 'check and repair in one go, with a record of what was received', model: 'claude-sonnet-5-6' },
    { title: 'Decisions', detail: 'what the author rules on, then the order of work', model: 'claude-sonnet-5-6' },
    { title: 'Sweep', detail: 'one reader of the whole phase, who repairs as they read', model: 'claude-opus-5-6' },
  ],
}

// This took over from 2-elements.js on 27 December, when the plans stood and the author asked for a shorter road.
// Where each family stood then: write (no plan yet), check (a plan to try or to correct), done (tried and corrected).
// notes/elements/<family>-handover.md records what the Opus lead left, and what was done with it.
const STATE = {"actions": "check", "answers": "done", "values": "check", "places": "done", "records": "check", "marks": "done", "panes": "check", "overlays": "check", "news": "check", "waiting": "check", "shared": "check"}
const FAMILIES = {
  actions: ['link', 'button', 'icon', 'kbd'],
  answers: ['field', 'choice', 'segmented', 'choices'],
  values: ['listbox', 'combobox', 'slider', 'calendar'],
  places: ['breadcrumb', 'pagination', 'disclosure', 'tabs'],
  records: ['table', 'card', 'empty', 'chips'],
  marks: ['divider', 'avatar', 'tag', 'count'],
  panes: ['shell', 'splitter', 'tree', 'properties'],
  overlays: ['toolbar', 'menu', 'popover', 'dialog', 'drawer', 'tooltip'],
  news: ['callout', 'status', 'toast', 'log'],
  waiting: ['progress', 'spinner', 'meter', 'skeleton'],
  shared: ['base and prose', 'words, ids and commands', 'keyboard and dates', 'the moment of upgrade across all modules', 'the standard and its tests, the frame, the starter', 'the gaps of the map that no file claims'],
}

const HERE = '/Volumes/dev/Codeberg/insufferable/specs/006-next-key'
const OPUS = 'claude-opus-5-6'
const SONNET = 'claude-sonnet-5-6'
const seat = (name) => `You work in /Volumes/dev/Codeberg/insufferable, on the study in specs/006-next-key, now in its second phase. Your seat: ${name}. Read specs/006-next-key/orchestration.md first and work by it. Be economical: open what your task names and what a doubt sends you to, and stop when the task is met.\n\n`
const REPLY = { type: 'object', properties: { answer: { type: 'string' }, files: { type: 'array', items: { type: 'string' } }, unsettled: { type: 'array', items: { type: 'string' } } }, required: ['answer', 'files', 'unsettled'] }
const PLANS = { type: 'object', properties: { summary: { type: 'string' }, plans: { type: 'array', items: { type: 'object', properties: { element: { type: 'string' }, disposition: { type: 'string', enum: ['keep', 'change', 'compose', 'app', 'defer', 'waiting'] }, why: { type: 'string' }, change: { type: 'string', description: 'the change in a sentence, or empty' }, files: { type: 'array', items: { type: 'string' } }, needs: { type: 'array', items: { type: 'string' }, description: 'decisions or other plans it waits on' }, tried: { type: 'string', description: 'what a trial showed, or "not tried" and why' } }, required: ['element', 'disposition', 'why', 'change', 'files', 'needs', 'tried'] } }, forTheAuthor: { type: 'array', items: { type: 'string' } }, shared: { type: 'array', items: { type: 'string' }, description: 'findings that touch another family, a recipe or a shared file' } }, required: ['summary', 'plans', 'forTheAuthor', 'shared'] }

phase('Plans')
const planned = await parallel(Object.entries(FAMILIES).map(([slug, elements]) => async () => {
  const plan = `${HERE}/elements/${slug}.md`
  const handover = `${HERE}/notes/elements/${slug}-handover.md`
  if (STATE[slug] === 'done') return { summary: `Tried and corrected by its Opus lead: read ${plan} and ${handover}.`, plans: [], forTheAuthor: [], shared: [] }
  if (STATE[slug] === 'write') await agent(`${seat('lead')}Your family is "${slug}": ${elements.join('; ')}. It has no finished plan. ${handover} says what the Opus agents left: their briefs, the scouts' notes and perhaps a draft. Start from that, and from what the other plans in ${HERE}/elements/ hand over to "${slug}". Open the code behind every fault you accept. Write ${plan}: a short opening, then a section for each in the form orchestration.md gives. A gap gets a native or composed answer first, then an owner. Prefer the smallest change at the layer that owns the fault, complete enough that a worker with no other context builds it without guessing and knows when to stop.`, { label: `write:${slug}`, phase: 'Plans', model: SONNET, schema: REPLY })
  return agent(`${seat('lead')}You receive ${plan} (${elements.join('; ')}), with its patches in ${HERE}/elements/ and its sketches. Read ${handover} first: it says what was handed over, and whether anyone has tried it. Check and repair in one go, and pass over whatever changes nothing.\n1. If ${HERE}/notes/elements/${slug}-tried-*.md exist, begin from what they found and do not repeat it. For every change nobody has tried: apply its patch, or its words, to a fresh copy of the kit in a folder you make with mktemp -d; find it in the file the browser loads; see the case fail without it and pass with it in the three engines, and the control hold. One probe file, ${HERE}/probes/tried-${slug}.mjs, with expect.\n2. Correct the plan and its patches. Downgrade a change that did not earn itself. Each section says in a line what was tried and what was not.\n3. Under "What was done with it" in ${handover}, leave the trace, a line for each element: kept as received, corrected (what, and why), or left open. The lines above that heading are the record of what you received: leave them as they are.\nReturn the report of the family as it stands.`, { label: `check:${slug}`, phase: 'Plans', model: SONNET, schema: PLANS })
}))
const report = Object.keys(FAMILIES).map((family, i) => ({ family, ...(planned[i] ?? { summary: 'NO REPORT: an agent failed; read the file' }) }))
const missing = report.filter((r) => !r.plans).map((r) => r.family)
if (missing.length) log(`No report: ${missing.join(', ')}`)

phase('Decisions')
const common = `The families of plans, in ${HERE}/elements/, as their leads report them: ${JSON.stringify(report)}\nNo report from: ${JSON.stringify(missing)}\n\n`
const decided = await agent(`${seat('integrator')}${common}Write two files.\n1. ${HERE}/decisions.md: the decisions for the author, in the order they should be taken, each in the form orchestration.md gives, with a recommendation and what would change it. Say first, in a paragraph, which two or three decide the rest. Where a family has no report here, read its plan. Draw on ${HERE}/map.md, "For the author" (twelve questions); the plans above; the five suggestions in docs/essays/the-page-that-is-already-finished.md, "Five ideas worth taking", each to adopt, amend, decline or investigate, with the reason; and the unsettled choices of the grid in decisions.md at the root, "A table that is worked". Join questions that are one question. Weigh each from three sides before you recommend: the person who reads the source of a page and must understand it; the person who builds a dense editor and a small notebook on this kit and upgrades both on the day it ships; the person at the keyboard, with a screen reader, at 400% zoom, in German or Arabic, on a phone. Where these pull apart, say so.\n2. ${HERE}/elements/README.md: every element with its disposition in one table, the rules several plans share written once, the gaps and their owners. Where two plans contradict each other, correct them.`, { label: 'decisions', phase: 'Decisions', model: SONNET, schema: REPLY })
const ordered = await agent(`${seat('integrator')}${common}The decisions are written: ${JSON.stringify(decided)}. Write two files.\n1. ${HERE}/tasks.md: the work for phase 3, to be built once ruled, in dependency order and in waves. For each task its plan, exact files, patch if there is one, the decision it waits on, and what may run beside it. Take the couplings from ${HERE}/elements/dependencies.md: no two tasks of a wave hold the same file or two ends of one dependency. Name the pilot tasks. Check the files of every wave with a small command, and do not trust your eye.\n2. ${HERE}/README.md: bring the front page up to date with phase 2, under 1,100 words in all: what was learned, what to rule on first, how to start phase 3, what nobody knows. Keep what is still true of phase 1.\nThen run node specs/006-next-key/probes/links.mjs and mend every broken link, in whichever file of the study it stands.`, { label: 'order of work', phase: 'Decisions', model: SONNET, schema: REPLY })

phase('Sweep')
const sweep = await agent(`${seat('reviewer')}Make the last sweep of phase 2. You read it as the author will: ${HERE}/README.md, decisions.md, tasks.md, elements/README.md, then the plans. You repair as you read; nobody comes after you. The handover files, ${HERE}/notes/elements/*-handover.md, show what Sonnet agents changed in the work of Opus leads, and what was left open: look hardest there, for a nuance lost or a conclusion made stronger. They stay in the study for good, with ${HERE}/notes/phase-1-handover.md and those it links to (search these, do not read them through): never delete or shorten them, and add to a family's file what you change in its plan. Whatever in them deserves to be known and stands nowhere else, carry to the page where the author or a worker will meet it. Then at a change that would break existing markup or contradict a principle in specs.md, at two tasks that would collide, at a decision that cannot be ruled on from its page, and at anything smaller that would do. Apply the three riskiest patches together to a fresh copy in a folder you make with mktemp -d, and run the kit's tests there. Exit conditions: docs/next/README.md (row 2) and docs/next/2-elements.md. Tidy: one name for each thing, no inflated prose, no contradiction between pieces, no stray file, every link whole (node specs/006-next-key/probes/links.mjs). Be economical: repair what misleads, and list the rest as open. Write ${HERE}/reviews/4-phase-2.md: the verdict, what you found by rank, what you did about each, what stays open.`, { label: 'sweep', phase: 'Sweep', model: OPUS, schema: REPLY })
return { missing, decided, ordered, sweep }
