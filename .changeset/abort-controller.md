---
"@agencecinq/accordion": patch
"@agencecinq/calendar": patch
"@agencecinq/dropzone": patch
"@agencecinq/dual-scroll": patch
"@agencecinq/pixelate": patch
"@agencecinq/spinbutton": patch
"@agencecinq/switch": patch
"@agencecinq/toast": patch
---

Remove the listeners with an `AbortController` in `destroy()`, as the other components do.

The toast also stops a close in progress from clearing its message after `destroy()`.
