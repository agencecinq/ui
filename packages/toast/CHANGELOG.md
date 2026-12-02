# @agencecinq/toast

## 1.1.4

### Patch Changes

- aaad183: Remove the listeners with an `AbortController` in `destroy()`, as the other components do.
  
  The toast also stops a close in progress from clearing its message after `destroy()`.
- Updated dependencies [41ff6c4]
  - @agencecinq/utils@12.3.0

## 1.1.3

### Patch Changes

- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 1.1.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 1.1.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 1.1.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 1.0.0

### Major Changes

- Add `@agencecinq/toast` (`<cinq-toast>`) for live-region notifications. Consumer
  sets `role="alert"` or `role="status"`. Opt-in auto-dismiss via `data-duration`
  and `--toast-progress`. Pause / resume is consumer-owned (`pause()` /
  `resume()`). Events: `toast:open` / `toast:close` via `@agencecinq/utils`.
