# Pagination

Pages of a long list, so that a person can go to one part of it at a time: `<nav aria-label="Pagination">` holding a `<ul class="pagination">`, an item for each page.

**When not.** For a few views of one record, such as Details and History, that somebody may want to send to another: those are [links](./link.md), with the current one marked. For the pages above this one, use a [breadcrumb](./breadcrumb.md). For the steps of a task, write the app's own [buttons](./button.md), such as Back and Next.

In plain HTML, with what was tried: [link, tab or radio button](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/link-tab-or-radio.md), [filters beside a list](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/filters-beside-a-list.md) and [select all](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/select-all.md).

```html
<nav aria-label="Pagination">
  <ul class="pagination">
    <li><a role="link" aria-disabled="true" aria-label="Previous page"><insufferable-icon name="chevron-left"></insufferable-icon></a></li>
    <li><a href="?p=1" aria-current="page">1</a></li>
    <li><a href="?p=2">2</a></li>
    <li><a href="?p=2" aria-label="Next page"><insufferable-icon name="chevron-right"></insufferable-icon></a></li>
  </ul>
</nav>
```

- **A link or a button** per page: a link where each page is an address, a button where the app swaps the page itself. Both are drawn alike (`ins.pagination.item`), square at `size.control` (34 px), a wash under the pointer. The numbers are tabular figures of the sans, so every digit has the same width and the row does not move as the current page changes. The row wraps at the page's edge, so a three-digit page keeps its room: checked at 320 px.
- **The current page** has `aria-current="page"` and takes the accent, with the text on it 7.9:1 in light and 8.4:1 in dark, and keeps it under the pointer. In forced colours it is underlined. It is the app that says which page is current: the element keeps no state, and which pages to show, ellipsis included, is the app's.
- **A page out of reach** is `aria-disabled="true"` and goes grey, which stops nothing by itself. A link loses its `href` too, and takes `role="link"` so that it keeps its name: with an `href` it is still followed. A button keeps `aria-disabled` and the app ignores its press: `disabled` on the button just pressed would drop the focus.
- **The address of a page keeps the rest of the question:** in the results for quince, `?q=quince&p=2`.
- **Right to left.** The previous and next icons are the app's to choose, and the stylesheet does not turn them: swap the two, `chevron-right` for the previous page and `chevron-left` for the next.

Not built: the choice of which pages to show and the ellipsis between them, which are the app's; previous and next icons that turn right to left.
