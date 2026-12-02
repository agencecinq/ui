import {
  EVENTS,
  bindDialogDismiss,
  bindDrag,
  createRequest,
  type Drag,
  type DragEndValues,
  type DragValues,
} from "@agencecinq/utils";

export type { BeforeCloseDetail, BeforeOpenDetail } from "./types.js";

/** Pull distance in px past which a release dismisses. */
const DISMISS_DISTANCE = 80;
/** Downward release speed in px/ms that dismisses regardless of distance. */
const DISMISS_VELOCITY = 0.5;
/** Upward pull distance in px on a trigger past which a release opens. */
const OPEN_DISTANCE = 40;
/** Upward release speed in px/ms on a trigger that opens regardless of distance. */
const OPEN_VELOCITY = 0.5;
/** Movement in px under which a press on a trigger still counts as a tap. */
const TAP_SLOP = 8;
/** Time in ms after a pull during which the command of its trailing click is ignored. */
const PULL_CLICK_WINDOW = 300;

export class Sheet extends HTMLElement {
  /** Element that last requested the sheet to open. */
  trigger: HTMLElement | null = null;
  $dialog: HTMLDialogElement | null = null;
  $handle: HTMLElement | null = null;

  /** Unbinds the commands, the dismisses and the pulls of the sheet. */
  #controller: AbortController | null = null;
  /** Pull on the handle to dismiss. */
  #drag: Drag | null = null;
  #ignoreCommandUntil = 0;
  #request = createRequest(document.documentElement);

  /** `<dialog popover>`: a non-modal sheet, toggled by its buttons. */
  get #popover(): boolean {
    return this.$dialog?.hasAttribute("popover") ?? false;
  }

  get #open(): boolean {
    if (!this.$dialog) {
      return false;
    }

    if (this.#popover) {
      return this.$dialog.matches(":popover-open");
    }

    return this.$dialog.open;
  }

  /** Pulls dismiss unless the dialog opts out with `closedby="none"`. */
  get dismissible(): boolean {
    return (
      this.$dialog !== null && this.$dialog.getAttribute("closedby") !== "none"
    );
  }

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
    this.$dialog = null;
    this.$handle = null;
  }

  /**
   * Bind dialog, handle and trigger listeners. Call {@link destroy} first if already bound.
   */
  init(): void {
    this.$dialog = this.querySelector("dialog");

    if (!this.$dialog) {
      throw new Error("Sheet: No <dialog> found");
    }

    if (!this.$dialog.id) {
      throw new Error("Sheet: dialog id attribute is required");
    }

    this.$handle = this.$dialog.querySelector<HTMLElement>(
      '[data-dom="drag-indicator"]',
    );

    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$dialog.addEventListener(
      "command",
      this.#handleCommand as EventListener,
      { signal },
    );
    this.$dialog.addEventListener(
      "toggle",
      this.#handleToggle as EventListener,
      { signal },
    );
    bindDialogDismiss(this.$dialog, { signal, dismiss: () => this.close() });

    if (this.$handle) {
      this.#drag = bindDrag(this.$handle, {
        signal,
        host: this,
        start: () => this.#open,
        move: this.#handleDragMove,
        end: this.#handleDragEnd,
      });
    }

    // Pull up on a button that opens the sheet.
    bindDrag(document, {
      signal,
      target: this.#pullTarget,
      start: this.#handlePullStart,
      end: this.#handlePullEnd,
    });
  }

  /** Detaches listeners and closes the dialog. Safe to call from outside while the host stays mounted. */
  destroy(): void {
    this.#controller?.abort();
    this.#controller = null;
    this.#drag = null;

    if (!this.$dialog) {
      return;
    }

    this.#commit(false);
  }

  /**
   * Opens the sheet. Dispatches cancelable `sheet:before-open`: listeners
   * cancel with `preventDefault()` or defer with `detail.waitUntil(promise)`.
   *
   * @returns Whether this call opened the sheet.
   */
  show(): Promise<boolean> {
    return this.#show(() => this.#commit(true));
  }

  /**
   * Closes the sheet. Dispatches cancelable `sheet:before-close`: listeners
   * cancel with `preventDefault()` or defer with `detail.waitUntil(promise)`.
   *
   * @param returnValue - Becomes the dialog's `returnValue` on a modal sheet, as with `dialog.close()`.
   * @returns Whether this call closed the sheet.
   */
  close(returnValue?: string): Promise<boolean> {
    if (!this.$dialog || !this.#open) {
      return Promise.resolve(false);
    }

    const detail = { sheet: this.$dialog.id, instance: this };

    return this.#request(EVENTS.SHEET_BEFORE_CLOSE, detail, () =>
      this.#commit(false, returnValue),
    );
  }

  /**
   * Invoker commands on the dialog: open and close requests go through the
   * before-events. A button with `data-replace` opens this sheet in place of
   * the one it sits in. The trailing click of a pull is ignored.
   */
  #handleCommand = (event: CommandEvent): void => {
    const { source, command, timeStamp } = event;
    const $source = source instanceof HTMLElement ? source : null;
    const action = this.#action(command);

    if (!action) {
      return;
    }

    event.preventDefault();

    if (timeStamp < this.#ignoreCommandUntil) {
      this.#ignoreCommandUntil = 0;
      return;
    }

    if (action === "close") {
      // The button's value becomes the dialog's returnValue, as natively.
      const returnValue = $source?.getAttribute("value") ?? undefined;

      this.close(returnValue);
      return;
    }

    const $current = $source?.hasAttribute("data-replace")
      ? $source.closest("cinq-sheet")
      : null;

    this.trigger = $source;

    if ($current instanceof Sheet && $current !== this) {
      this.#replace($current);
      return;
    }

    this.show();
  };

  /** Closed by any path, native ones included: drop the drag state. */
  #handleToggle = (event: ToggleEvent): void => {
    if (event.newState === "closed") {
      this.#drag?.cancel();
      this.#setDragOffset(0);
    }
  };

  /** The open or close a command asks for, among the commands of the dialog's mode. */
  #action(command: string): "show" | "close" | null {
    if (this.#popover) {
      switch (command) {
        case "show-popover":
          return "show";
        case "hide-popover":
          return "close";
        case "toggle-popover":
          return this.#open ? "close" : "show";
      }

      return null;
    }

    switch (command) {
      case "show-modal":
        return "show";
      case "request-close":
        return "close";
    }

    return null;
  }

  /**
   * Opens in place of `$current`. Like a navigation, this sheet accepts the
   * open first, so `$current` stays open when its `sheet:before-open` cancels.
   */
  #replace($current: Sheet): Promise<boolean> {
    return this.#show(async () => {
      const closed = await $current.close();

      return closed && this.#commit(true);
    });
  }

  #show(commit: () => boolean | Promise<boolean>): Promise<boolean> {
    if (!this.$dialog || this.#open) {
      return Promise.resolve(false);
    }

    const detail = {
      sheet: this.$dialog.id,
      instance: this,
      trigger: this.trigger,
    };

    return this.#request(EVENTS.SHEET_BEFORE_OPEN, detail, commit);
  }

  /** Opens or closes the dialog, unless it is already in that state. */
  #commit(open: boolean, returnValue?: string): boolean {
    const $dialog = this.$dialog;

    if (!$dialog || this.#open === open) {
      return false;
    }

    if (!open) {
      // Before the close, so the exit motion starts from the resting place.
      this.#drag?.cancel();
      this.#setDragOffset(0);
    }

    if (this.#popover && open) {
      // The source makes the trigger the invoker: its click toggles instead of light dismissing.
      const $source = this.trigger ?? undefined;

      $dialog.showPopover({ source: $source });
      return true;
    }

    if (this.#popover) {
      $dialog.hidePopover();
      return true;
    }

    if (open) {
      $dialog.showModal();
      return true;
    }

    $dialog.close(returnValue);
    return true;
  }

  /** The button that takes the pull: one that opens this closed sheet, or none. */
  #pullTarget = (event: PointerEvent): Element | null => {
    const { target } = event;

    if (this.#open || !(target instanceof Element)) {
      return null;
    }

    const $button = target.closest("button");

    if (
      !$button ||
      $button.commandForElement !== this.$dialog ||
      this.#action($button.command) !== "show"
    ) {
      return null;
    }

    return $button;
  };

  #handlePullStart = (): void => {
    this.#ignoreCommandUntil = 0;
  };

  /** A tap is left to the native command. A pull opens or does nothing. */
  #handlePullEnd = (event: PointerEvent, { dy, vy, canceled }: DragEndValues): void => {
    const { target, timeStamp } = event;

    if (canceled || Math.abs(dy) < TAP_SLOP) {
      return;
    }

    this.#ignoreCommandUntil = timeStamp + PULL_CLICK_WINDOW;

    if (dy > -OPEN_DISTANCE && vy > -OPEN_VELOCITY) {
      return;
    }

    this.trigger = target instanceof HTMLElement ? target : null;

    // After this pointerup: taken outside a freshly open dialog, it would light dismiss it.
    setTimeout(() => this.show());
  };

  /** Follows the pointer downward, damped upward. */
  #handleDragMove = (_event: PointerEvent, { dy }: DragValues): void => {
    this.#setDragOffset(dy > 0 ? dy : -Math.sqrt(-dy));
  };

  /** Far or fast enough down dismisses, through `sheet:before-close`. Otherwise it snaps back. */
  #handleDragEnd = (_event: PointerEvent, { dy, vy, canceled }: DragEndValues): void => {
    const shouldDismiss =
      !canceled &&
      this.dismissible &&
      (dy >= DISMISS_DISTANCE || vy >= DISMISS_VELOCITY);

    if (!shouldDismiss) {
      this.#setDragOffset(0);
      return;
    }

    void this.close().then((closed) => {
      if (!closed) {
        this.#setDragOffset(0);
      }
    });
  };

  #setDragOffset(offset: number): void {
    if (offset !== 0) {
      this.style.setProperty("--cinq-sheet-drag-offset", `${offset}px`);
      return;
    }

    this.style.removeProperty("--cinq-sheet-drag-offset");
  }
}

if (!customElements.get("cinq-sheet")) {
  customElements.define("cinq-sheet", Sheet);
}
