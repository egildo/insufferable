# Skeleton

What stands where content will be while it loads: `<div class="skeleton" aria-hidden="true">`.

```html
<article class="card" aria-busy="true">
  <div class="skeleton circle" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true" style="inline-size: 70%"></div>
</article>
```

- **A quiet bar,** `ins.size.box` tall, as wide as the space it is given, in the line colour; `class="circle"` is a round one the size of an avatar. The app gives a bar the width of the line it stands for.
- **It is decoration.** It is hidden from assistive technology; the region that loads says so with `aria-busy="true"`, and the app takes that off, with the skeletons, when the content is there. The element keeps no state.
- **It pulses** once in `ins.motion.sweep` (1597 ms), the opacity down to half and back; where motion is reduced, it stands still.
- **Not built:** a shimmer that travels, which is a gradient animated per element and costs more than a pulse does.
