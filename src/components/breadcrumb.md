# Breadcrumb

A trail of where the page sits, with a link to each page above it: `<nav aria-label="Breadcrumb">` holding an `<ol class="breadcrumb">`, as the WAI-ARIA Authoring Practices describe it (https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).

**When not.** For the site's menu, or the pages beside this one: that is a `<nav>` of [links](./link.md). For the way the person came: the browser's Back retraces that, while the trail says what this page lies under. The pages of a long list are [pagination](./pagination.md).

```html
<nav aria-label="Breadcrumb">
  <ol class="breadcrumb">
    <li><a href="/notebook">Notebook</a></li>
    <li><a href="/notebook/recipes">Recipes</a></li>
    <li><a href="/notebook/recipes/quince-paste" aria-current="page">Quince paste</a></li>
  </ol>
</nav>
```

- **The page itself is last,** `aria-current="page"`, in the text colour and a medium weight (`ins.breadcrumb.page`), with no underline. It is a link to its own address, or a `span`, and is drawn alike. The link loads the page again, and without whatever the address carried beyond it, such as a query: where that matters, write the `span`.
- **The trail draws only `page`.** A trail of things that are not pages marks its present step `aria-current="true"`: a link takes the kit's current-link look, and a `span` is the app's to draw.
- **The mark between two steps** is the tree's chevron (a glyph of the icon font, `ins.breadcrumb.separator`), drawn by the stylesheet with empty alternative text so nobody hears it, and mirrored right to left. It sits at the end of its step, so a trail that wraps never starts a line with one.
- **A long name wraps within itself,** at any letter when it has no space (a path, a long title), so a trail never runs past the page: checked at 320 px.
- **No script.**

Not built: a trail that folds its middle steps into a menu when it is too long.
