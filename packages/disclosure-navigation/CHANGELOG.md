# @agencecinq/disclosure-navigation

## 3.2.0

### Minor Changes

- 27567c9: With `data-hover`, a mouse opens a submenu when it enters the list item of its button, and no longer only the button: a top-level link followed by a button, as in the APG example with top-level links, opens its submenu on hover too. A button outside a list item still opens on its own hover.
  
  A submenu opened on hover stays open 300 ms after the mouse leaves its item and the submenu, so an imprecise pointer can come back to it, as the WAI fly-out menus tutorial advises. `data-hover-delay` sets another delay in milliseconds. Entering another item, Escape, a click outside or the focus moving out still close it at once.

## 3.1.5

### Patch Changes

- 41ff6c4: Add `bindLightDismiss()` to utils: a press outside an element, or the focus moving to another element of the page, dismisses it, as an auto popover does for an element that stays in the flow of the page.
  
  Disclosure navigation closes its open submenus on a click outside, also in Safari, which does not focus a clicked button: the click listener the README suggested for it can go. The focus leaving the window no longer closes them.
  
  Combobox closes its list when the focus moves out, keeps it open when a drag starts in it and ends outside, and no longer stops the propagation of a click on its input. Its listeners go through an `AbortController`.
- Updated dependencies [41ff6c4]
  - @agencecinq/utils@12.3.0

## 3.1.4

### Patch Changes

- 6db47ad: - utils: add `setExpanded($button, expanded)`, which shows or hides the elements a disclosure button controls and sets its `aria-expanded`. It gives `hidden="until-found"` back on hide and moves the focus back to the button when it hides the focused element.
  - utils: add the `bindUntilFound($button, { signal, reveal })` behavior, which opens a disclosure when find in page or a link to a fragment reveals its content in `hidden="until-found"`.
  - accordion, disclosure-button: support `hidden="until-found"`. Find in page and links to a fragment open the panel or the region through their open event, and closing gives `until-found` back.
  - accordion, disclosure-button: closing a region that holds the focus gives the focus back to its button.
  - accordion: a resize no longer rewrites the `hidden` of closed panels.
  - disclosure-navigation: show and hide the submenus with `setExpanded()` and `bindUntilFound()`.
- Updated dependencies [6db47ad]
- Updated dependencies [9524cc2]
  - @agencecinq/utils@12.2.0

## 3.1.3

### Patch Changes

- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 3.1.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 3.1.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 3.1.0

### Minor Changes

- e3a32bb: - Move the arrow, Home and End keys onto `focusByKey()` from `@agencecinq/utils`, the keyboard the accordion and the tabs now share. The keys behave as before.
  - `@agencecinq/utils` becomes a dependency, imported rather than bundled: a page built with a bundler gets it with the package, a page without one maps it in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 3.0.0

### Major Changes

- 41cde32: - Move the arrow keys through the visible items of a submenu in reading order, as Tab does, open nested submenus included: Enter on a nested button opens its submenu and ArrowDown moves into it, at every level, whatever the layout. Up and Down now move through the same items, and Home and End reach the first and last visible ones. See the README migration from 2.x.

## 2.0.0

### Major Changes

- bf121ad: - Keep ArrowDown at the level of a submenu: on an expanded button in a submenu, it moved into the nested submenu while ArrowUp went to the previous item, and now goes to the next item, whatever the layout of the nested submenu. Tab still moves into it, and Escape back to its button. ArrowDown on an expanded top-level button moves into its submenu, as in the APG example. See the README migration from 1.x.

## 1.0.0

### Major Changes

- 0a8a1cc: - Add `@agencecinq/disclosure-navigation`, the `<cinq-disclosure-navigation>` Web Component ported from `@19h47/disclosure-navigation` 5.0: buttons open their submenus, one branch at a time, nested ones included, with the APG keyboard support, `hidden="until-found"` and the platform's `beforetoggle` and `toggle` events, fired as popovers do. No dependency.
  - Open the submenus on hover with `data-hover`, for a mouse only. The first click after the hover keeps the submenu open, and Escape closes it wherever the focus is (WCAG 1.4.13).
  - Close the open submenus on Escape outside the navigation too, without canceling the key, so a submenu opened by a click in Safari, which does not focus the button, closes as well.
  - Replace `useArrowKeys = false` with `data-arrow-keys="false"` on the host. See the README migration from `@19h47/disclosure-navigation` and from several `<cinq-disclosure-button>`.
