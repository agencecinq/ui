export type DialogDismissOptions = {
    /** Removes the listeners when it aborts. */
    signal?: AbortSignal;
    /** Called for each dismiss the browser lets the component handle. */
    dismiss: () => void;
};
/**
 * Routes the dismisses of `$dialog` through `dismiss`: Escape and the native
 * light dismiss, which fire a cancelable `cancel`, and a click outside the
 * dialog box with `closedby="any"` in a browser that lacks `closedby`. A
 * `cancel` that is no longer cancelable, as when Escape repeats without user
 * activation, is the browser forcing the close: it is left to the browser.
 *
 * @param $dialog - The dialog whose dismisses are routed.
 * @param options - The signal that unbinds it, and the dismiss to call.
 *
 * @example
 * bindDialogDismiss(this.$dialog, {
 *   signal: this.#controller.signal,
 *   dismiss: () => this.close(),
 * });
 */
export declare const bindDialogDismiss: ($dialog: HTMLDialogElement, options: DialogDismissOptions) => void;
//# sourceMappingURL=bind-dialog-dismiss.d.ts.map