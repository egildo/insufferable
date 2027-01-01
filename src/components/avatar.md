# Avatar

A person or a thing, as a small round picture or as its initials, to stand beside a name or in place of it: `<img class="avatar">`, or `<span class="avatar" role="img" aria-label="Paola Esempio">PE</span>`.

**When not.** For a picture that is looked at for its own sake, such as a photograph of a dish, write an `<img>` without the class: an avatar crops it to a small circle. For a symbol that stands for an action or a kind, use an [icon](./icon.md).

```html
<p><span class="avatar" aria-hidden="true">PE</span> Paola Esempio</p>

<ul class="avatars" role="list" aria-label="Editors">
  <li><span class="avatar" role="img" aria-label="Paola Esempio">PE</span></li>
  <li><img class="avatar" alt="Giulio Rossi" src="giulio.jpg"></li>
  <li><span class="avatar" role="img" aria-label="Anna Verdi and Marta Bianchi">+2</span></li>
</ul>
```

- **A circle the height of a control** (`ins.avatar`). A picture fills it, cropped to the middle; initials sit centred in the label style, on the accent's tint.
- **Named once.** Alone, the picture by `alt` and the initials by `aria-label` on a `role="img"`: the person, not the letters. Beside the person's written name the avatar adds nothing, so it is silent: `alt=""` on the picture, `aria-hidden="true"` on the initials. A name there would be the person's second.
- **A group** is a list, `ul.avatars`: each avatar overlaps the one before by `space.2` (8 px) (`ins.avatar.stack`) and is set off by a ring (`ins.avatar.stacked`), in the page's colour. On a card or any other surface the app sets the ring's colour to that surface. The list's `aria-label` says what the group is, and each item names its own person. `role="list"` is for Safari, which may not take a list without bullets for a list. The count of the ones left out, `+2`, is an avatar too: its `aria-label` names them, or says "2 more" where the app does not know who they are.
- **One size.** A smaller or a larger avatar is a size the app asks for; the kit has one control height.

Checked at the default and the compact density: the initials' ink is centred on the circle within half a pixel upward and the picture fills it; a picture that fails to load shows the browser's own broken-image mark and its `alt` text clipped to the circle, a platform limit that CSS cannot replace with initials, so an app whose pictures may fail swaps in the initials itself.

Not built: sizes; the stack's ring in the colour of a surface other than the page, which is the app's to set.
