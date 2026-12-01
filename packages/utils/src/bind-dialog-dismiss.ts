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
export const bindDialogDismiss = (
  $dialog: HTMLDialogElement,
  options: DialogDismissOptions,
): void => {
  const { signal, dismiss } = options;

  const handleCancel = (event: Event): void => {
    if (!event.cancelable) {
      return;
    }

    event.preventDefault();
    dismiss();
  };

  /**
   * The dialog itself is the target of a click on its backdrop or its padding.
   * A dialog already closed by the pointer that ends with this click is left alone.
   */
  const handleClick = (event: MouseEvent): void => {
    const { target, clientX, clientY } = event;

    if (
      !$dialog.open ||
      target !== $dialog ||
      $dialog.getAttribute('closedby') !== 'any'
    ) {
      return;
    }

    const { top, right, bottom, left } = $dialog.getBoundingClientRect();
    const inside =
      clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;

    if (!inside) {
      dismiss();
    }
  };

  $dialog.addEventListener('cancel', handleCancel, { signal });

  // Safari before 27.3 lacks `closedby`: the click outside is handled here.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    $dialog.addEventListener('click', handleClick, { signal });
  }
};
