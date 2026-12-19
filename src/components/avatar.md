# Avatar

A person or a thing, as a picture or as its initials: `<img class="avatar">`, or `<span class="avatar" role="img" aria-label="Paola Esempio">PE</span>`.

```html
<ul class="avatars" aria-label="Editors: Paola Esempio and Giulio Rossi">
  <li><span class="avatar" role="img" aria-label="Paola Esempio">PE</span></li>
  <li><img class="avatar" alt="Giulio Rossi" src="giulio.jpg"></li>
</ul>
```

- **A circle the height of a control** (`ins.avatar`). A picture fills it, cropped to the middle; initials sit centred in the label style, on the accent's tint.
- **Named once.** The picture by `alt`, the initials by `aria-label` on a `role="img"`, so a screen reader says the person, not the letters.
- **A group** is a list, `ul.avatars`: each avatar overlaps the one before by `space.2` (8 px) (`ins.avatar.stack`) and is set off by a ring (`ins.avatar.stacked`), in the page's colour. On a card or any other surface the app sets the ring's colour to that surface. A count of the ones left out, `+2`, is an avatar with `aria-hidden`, and the list's `aria-label` names them all.
- **One size.** A smaller or a larger avatar is a size the app asks for; the kit has one control height.

Not built: sizes; the stack's ring in the colour of a surface other than the page, which is the app's to set.
