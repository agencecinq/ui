---
"@agencecinq/disclosure-navigation": minor
---

With `data-hover`, a mouse opens a submenu when it enters the list item of its button, and no longer only the button: a top-level link followed by a button, as in the APG example with top-level links, opens its submenu on hover too. A button outside a list item still opens on its own hover.

A submenu opened on hover stays open 300 ms after the mouse leaves its item and the submenu, so an imprecise pointer can come back to it, as the WAI fly-out menus tutorial advises. `data-hover-delay` sets another delay in milliseconds. Entering another item, Escape, a click outside or the focus moving out still close it at once.
