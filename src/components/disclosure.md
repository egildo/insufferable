# Disclosure

The native `<details>` and its `<summary>`. There is no custom element and no command.

```html
<details>
  <summary>What is a quince?</summary>
  A hard, fragrant fruit, eaten cooked.
</details>
```

- **The platform does the rest:** it opens and closes the details on a click, Enter or Space, works without script, and keeps one open in a group that shares a `name`.
- **Open is `[open]`,** the platform's own attribute, and the details' `open` part reads it.
- **An app that wants to know** listens for the platform's `toggle` event. It does not bubble; one listener at the root, in the capture phase, hears every one, as it hears commands. It fires after the change and cannot be cancelled: whether a details is open is the platform's state.
- **The selectors are the element names,** `details` and `details > summary`, as every native element is styled.
