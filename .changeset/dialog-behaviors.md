---
"@agencecinq/utils": minor
"@agencecinq/drawer": patch
"@agencecinq/modal": patch
"@agencecinq/sheet": patch
---

- utils: add `createRequest(target)`, the request of a component that runs one action at a time behind a before-event. A call made while a deferred request runs joins it.
- utils: add the `bindDialogDismiss($dialog, { signal, dismiss })` behavior. It routes Escape, the native light dismiss and, in a browser without `closedby`, the click outside a `closedby="any"` dialog through `dismiss`, and leaves a forced close to the browser.
- drawer, modal, sheet: request through `createRequest()` and dismiss through `bindDialogDismiss()`, unbound with an `AbortController`, instead of three copies of the same code.
