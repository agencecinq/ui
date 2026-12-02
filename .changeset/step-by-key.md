---
"@agencecinq/utils": minor
"@agencecinq/slider": patch
"@agencecinq/spinbutton": patch
"@agencecinq/windowsplitter": patch
---

Add `stepByKey()` to utils: the value an arrow, Page Up, Page Down, Home or End key sets on a range control, kept between the bounds.

The slider, the range slider, the spinbutton and the window splitter use it, and now leave the keys pressed with Alt, Ctrl or Meta to the browser. The spinbutton leaves Home and End to the input when it has no bound. The window splitter removes its listeners with an `AbortController`.
