# Pagination

Pages of a list: `<nav aria-label="Pagination">` holding a `<ul class="pagination">`, an item for each page.

```html
<nav aria-label="Pagination">
  <ul class="pagination">
    <li><a href="?p=1" aria-label="Previous page" aria-disabled="true"><insufferable-icon name="chevron-left"></insufferable-icon></a></li>
    <li><a href="?p=1" aria-current="page">1</a></li>
    <li><a href="?p=2">2</a></li>
    <li><a href="?p=2" aria-label="Next page"><insufferable-icon name="chevron-right"></insufferable-icon></a></li>
  </ul>
</nav>
```

- **A link or a button** per page: a link where each page is an address, a button where the app swaps the page itself. Both are drawn alike (`ins.paginationItem`), square at `size.control` (34 px), a wash under the pointer. The numbers are tabular figures of the sans, so every digit has the same width and the row does not move as the current page changes. The row wraps at the page's edge, so a three-digit page keeps its room: checked at 320 px.
- **The current page** has `aria-current="page"` and takes the accent, with the text on it 7.9:1 in light and 8.4:1 in dark. It is the app that says which page is current: the element keeps no state, and which pages to show, ellipsis included, is the app's.
- **A page out of reach** is `aria-disabled="true"` and goes grey.
- **Right to left.** The previous and next icons are the app's to choose; the stylesheet does not turn them.

Not built: the choice of which pages to show and the ellipsis between them, which are the app's; previous and next icons that turn right to left.
