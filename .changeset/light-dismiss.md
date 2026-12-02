---
"@agencecinq/utils": minor
"@agencecinq/disclosure-navigation": patch
"@agencecinq/combobox": patch
---

Add `bindLightDismiss()` to utils: a press outside an element, or the focus moving to another element of the page, dismisses it, as an auto popover does for an element that stays in the flow of the page.

Disclosure navigation closes its open submenus on a click outside, also in Safari, which does not focus a clicked button: the click listener the README suggested for it can go. The focus leaving the window no longer closes them.

Combobox closes its list when the focus moves out, keeps it open when a drag starts in it and ends outside, and no longer stops the propagation of a click on its input. Its listeners go through an `AbortController`.
