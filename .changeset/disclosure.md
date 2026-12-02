---
"@agencecinq/utils": minor
"@agencecinq/accordion": minor
"@agencecinq/disclosure-button": minor
"@agencecinq/disclosure-navigation": patch
---

- utils: add `setExpanded($button, expanded)`, which shows or hides the elements a disclosure button controls and sets its `aria-expanded`. It gives `hidden="until-found"` back on hide and moves the focus back to the button when it hides the focused element.
- utils: add the `bindUntilFound($button, { signal, reveal })` behavior, which opens a disclosure when find in page or a link to a fragment reveals its content in `hidden="until-found"`.
- accordion, disclosure-button: support `hidden="until-found"`. Find in page and links to a fragment open the panel or the region through their open event, and closing gives `until-found` back.
- accordion, disclosure-button: closing a region that holds the focus gives the focus back to its button.
- accordion: a resize no longer rewrites the `hidden` of closed panels.
- disclosure-navigation: show and hide the submenus with `setExpanded()` and `bindUntilFound()`.
