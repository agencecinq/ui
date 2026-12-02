import {
  EVENTS,
  bindUntilFound,
  dispatchEvent,
  parseBoolean,
  setExpanded,
} from "@agencecinq/utils";
import type { Detail } from "./types.js";
import { setActive, setInactive } from "./utils.js";

/**
 * Accordion panel controller.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
 */
export class Panel {
  el: HTMLElement;
  $body: HTMLElement | null = null;
  $button: HTMLButtonElement | null = null;
  $inner: HTMLElement | null = null;
  index: number;
  isDeselectable = false;
  isOpen = false;
  height = 0;
  transitionDuration = 0;

  #controller: AbortController | null = null;
  #rafId = 0;
  #timeoutId = 0;

  constructor(el: HTMLElement, index: number) {
    this.el = el;
    this.index = index;
  }

  init(): void {
    this.$button =
      this.el.querySelector<HTMLButtonElement>("[data-header]") ||
      this.el.querySelector<HTMLButtonElement>("button");

    if (!this.$button) {
      throw new Error("Accordion panel: header button not found");
    }

    this.$body =
      ((this.$button.ariaControlsElements ?? [])[0] as
        | HTMLElement
        | undefined) ?? null;

    if (!this.$body) {
      throw new Error("Accordion panel: aria-controls target not found");
    }

    this.$inner =
      this.$body.querySelector<HTMLElement>("[data-inner]") ||
      (this.$body.firstElementChild as HTMLElement | null);

    this.isDeselectable = parseBoolean(
      this.el.getAttribute("data-deselectable"),
    );
    this.isOpen = this.$button.getAttribute("aria-expanded") === "true";

    // A closed panel shows nothing, whatever the markup says
    if (!this.isOpen) {
      setExpanded(this.$button, false);
    }

    this.#resize();
    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$button.addEventListener("click", this.#handleClick, { signal });
    this.$button.addEventListener("focus", this.#handleFocus, { signal });
    this.$button.addEventListener("blur", this.#handleBlur, { signal });
    window.addEventListener("resize", this.#resize, { signal });

    // Find in page or fragment navigation reveals a body in `hidden="until-found"`.
    // The browser shows it even when a listener cancels the open event
    bindUntilFound(this.$button, {
      signal,
      reveal: () => this.openPanel() || this.openPanel(false),
    });
  }

  get open(): boolean {
    return this.$button?.getAttribute("aria-expanded") === "true";
  }

  openPanel(emit = true): boolean {
    if (!this.$button || !this.$body) return false;

    if (this.open) return false;

    if (
      emit &&
      !dispatchEvent(this.el, EVENTS.ACCORDION_OPEN, this.#detail)
    ) {
      return false;
    }

    setExpanded(this.$button, true);
    this.el.setAttribute("data-open", "true");

    this.#resize();

    this.$body.style.setProperty("max-height", "0");

    this.#clearAnimation();
    this.#rafId = requestAnimationFrame(() => {
      this.#rafId = 0;
      if (!this.$body) return;

      this.$body.style.setProperty("max-height", `${this.height}px`);

      this.#timeoutId = window.setTimeout(() => {
        this.#timeoutId = 0;
        this.$body?.style.removeProperty("max-height");
      }, this.transitionDuration);
    });

    setActive(this.el);
    this.isOpen = true;
    return true;
  }

  close(emit = true): boolean {
    if (!this.$button || !this.$body) return false;

    if (!this.open) return false;

    if (
      emit &&
      !dispatchEvent(this.el, EVENTS.ACCORDION_CLOSE, this.#detail)
    ) {
      return false;
    }

    // The body hides once its transition ends
    this.$button.ariaExpanded = "false";
    this.el.setAttribute("data-open", "false");

    this.#resize();
    this.$body.style.setProperty("max-height", `${this.height}px`);

    this.#clearAnimation();
    this.#rafId = requestAnimationFrame(() => {
      this.#rafId = 0;
      this.$body?.style.setProperty("max-height", "0");
    });

    this.#timeoutId = window.setTimeout(() => {
      this.#timeoutId = 0;

      if (this.$button) {
        setExpanded(this.$button, false);
      }
    }, this.transitionDuration);

    setInactive(this.el);
    this.isOpen = false;
    return true;
  }

  toggle(): boolean {
    if (!this.isDeselectable && this.open) return false;

    if (this.open) {
      return this.close();
    }

    return this.openPanel();
  }

  focus(): void {
    this.$button?.focus();
  }

  destroy(): void {
    this.#clearAnimation();

    this.#controller?.abort();
    this.#controller = null;

    if (this.$body) {
      this.$body.style.removeProperty("max-height");
      this.$body.style.removeProperty("overflow");
    }

    setInactive(this.el);
    this.$body = null;
    this.$button = null;
    this.$inner = null;
  }

  #clearAnimation(): void {
    if (this.#rafId) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = 0;
    }

    if (this.#timeoutId) {
      clearTimeout(this.#timeoutId);
      this.#timeoutId = 0;
    }
  }

  #handleClick = (): void => {
    this.toggle();
  };

  #handleFocus = (): void => {
    this.$button?.classList.add("focus");
  };

  #handleBlur = (): void => {
    this.$button?.classList.remove("focus");
  };

  #resize = (): void => {
    if (!this.$body) return;

    const duration = parseFloat(
      getComputedStyle(this.$body).transitionDuration,
    );

    this.transitionDuration = Number.isNaN(duration) ? 0 : duration * 1000;
    this.$body.style.setProperty("overflow", "hidden");

    // A hidden body has no height to measure: opening measures it
    if (this.$body.hidden) return;

    this.height = this.$inner?.offsetHeight || this.$body.scrollHeight || 0;

    if (this.open) {
      this.$body.style.removeProperty("max-height");
    }
  };

  get #detail(): Detail {
    return { el: this.el, index: this.index };
  }
}
