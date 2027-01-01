# The documents

Where to read what. A document lives beside what it describes. This folder keeps the recipes, the essays, the plan for the next sessions and the logo.

## To answer a question about HTML

[The recipes](./recipes/README.md): one question to a page, the answer first, then markup that works as printed. They need nothing of insufferable. Which control asks this question, what a server answers when Save is pressed twice, where a message goes, what “select all” selects.

## To use it

- [README](../README.md): what it is, install, a first page.
- [Guide](../guide.md): how an app uses it, themes it and builds its own stylesheet, with the config key by key.
- [Manual](../manual.md): the method, for an app and for an element of its own.
- [The elements](#the-elements): a page for each.

## The elements

Each page says what the element is, when not to use it, and its markup. It stands beside the code, `src/components/<element>.md`, and `dev/<element>.html` shows it: in a clone, run `pnpm install` and `pnpm build`, serve the folder and open `dev/index.html`. The spinner is shown on the progress page, and the splitter on the shell page.

| For | The elements |
| --- | --- |
| Pressing | [button](../src/components/button.md), [toolbar](../src/components/toolbar.md), [menu](../src/components/menu.md) |
| Going somewhere | [link](../src/components/link.md), [breadcrumb](../src/components/breadcrumb.md), [pagination](../src/components/pagination.md), [tree](../src/components/tree.md) |
| Typing and choosing | [field](../src/components/field.md), [combobox](../src/components/combobox.md), [listbox](../src/components/listbox.md), [checkbox, radio, switch](../src/components/choice.md), [choice rows](../src/components/choices.md), [segmented control](../src/components/segmented.md), [slider](../src/components/slider.md), [calendar](../src/components/calendar.md), [property rows](../src/components/properties.md) |
| Opening and closing | [tabs](../src/components/tabs.md), [disclosure](../src/components/disclosure.md), [popover](../src/components/popover.md), [tooltip](../src/components/tooltip.md), [dialog](../src/components/dialog.md), [drawer](../src/components/drawer.md) |
| Showing many | [table](../src/components/table.md), [card](../src/components/card.md), [chips](../src/components/chips.md), [log](../src/components/log.md) |
| Saying what happened | [callout](../src/components/callout.md), [toast](../src/components/toast.md), [status](../src/components/status.md), [empty state](../src/components/empty.md) |
| Waiting and measuring | [progress](../src/components/progress.md), [spinner](../src/components/spinner.md), [skeleton](../src/components/skeleton.md), [meter](../src/components/meter.md) |
| Beside a name | [icon](../src/components/icon.md), [avatar](../src/components/avatar.md), [tag](../src/components/tag.md), [count](../src/components/count.md), [key](../src/components/kbd.md) |
| Laying out | [shell](../src/components/shell.md), [splitter](../src/components/splitter.md), [divider](../src/components/divider.md) |

## To change it

- [Specifications](../specs.md): the principles, the element contract and the tokens. The rules are here.
- [Decisions](../decisions.md): dated rulings, what was rejected, what was checked and what is open.
- [Plans](../specs/): one folder for each larger piece of work, numbered in order.
- [Changelog](../CHANGELOG.md): every release.

## To think about it

Essays argue; they rule nothing. An idea taken from one becomes a ruling in the decisions first.

- [The page that is already finished](./essays/the-page-that-is-already-finished.md), 26 December 2026: Jason Knight's way of building components, where it fails, and five proposals for insufferable.

## What comes next

[The next insufferable](./next/README.md) opens with an essay on semantic editing and the keyboard, then sets out five phases of work, from a map of common tasks to the refinement of Ultramarine.

## The logo

[`logo.svg`](./logo.svg), the name, one file for light and dark, and [`mark.svg`](./mark.svg), the mark alone.
