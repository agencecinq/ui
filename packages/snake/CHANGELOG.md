# @agencecinq/snake

## 1.2.3

### Patch Changes

- 5fb591d: - utils: name every export after one rule, `bind*` for a behavior bound until its `signal` aborts, a verb and its object for an action, `parse*` for a parser (see the README migration from 11.x).
  - utils: rename `trackDrag()` to `bindDrag()`. It takes a `signal` in its options and returns `cancel()` only, the abort replacing `destroy()`. The `DragTracker` type becomes `Drag`.
  - utils: rename the `Options` type to `DispatchEventOptions`.
  - utils: remove `disableScroll()`, `enableScroll()` and `parseList()`, which no component uses.
  - sheet, slider, snake, windowsplitter: bind the drag with `bindDrag()` and unbind it with an `AbortController`.
- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 1.2.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 1.2.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 1.2.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 1.1.0

### Minor Changes

- Read the swipe with `trackDrag()` from `@agencecinq/utils`: a press focuses the board, and a swipe of at least 24 px turns the snake toward its dominant axis. Requires `@agencecinq/utils` >= 9.1.1.
- Only the primary button swipes: a drag with the right button no longer turns the snake.
- Test the swipes in Chromium, Firefox and WebKit.

## 1.0.0

### Major Changes

- Initial public release of `<cinq-snake>`. Canvas Snake with a requestAnimationFrame loop, observed `cols` / `rows`, and consumer-owned score overlay.
