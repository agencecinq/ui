---
"@agencecinq/utils": major
"@agencecinq/sheet": patch
"@agencecinq/slider": patch
"@agencecinq/snake": patch
"@agencecinq/windowsplitter": patch
---

- utils: name every export after one rule, `bind*` for a behavior bound until its `signal` aborts, a verb and its object for an action, `parse*` for a parser (see the README migration from 11.x).
- utils: rename `trackDrag()` to `bindDrag()`. It takes a `signal` in its options and returns `cancel()` only, the abort replacing `destroy()`. The `DragTracker` type becomes `Drag`.
- utils: rename the `Options` type to `DispatchEventOptions`.
- utils: remove `disableScroll()`, `enableScroll()` and `parseList()`, which no component uses.
- sheet, slider, snake, windowsplitter: bind the drag with `bindDrag()` and unbind it with an `AbortController`.
