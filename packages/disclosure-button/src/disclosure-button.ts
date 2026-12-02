import { EVENTS, bindUntilFound, dispatchEvent, setExpanded } from "@agencecinq/utils";
import type { Detail } from "./types.js";

const { DISCLOSURE_BUTTON_OPEN, DISCLOSURE_BUTTON_CLOSE } = EVENTS;

/**
 * Disclosure button Web Component wrapping a slotted trigger.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 * @see https://w3c.github.io/aria/#dom-ariamixin-ariacontrolselements
 */
export class DisclosureButton extends HTMLElement {
  $button: HTMLButtonElement | null = null;
  elements: HTMLElement[] = [];
  #controller: AbortController | null = null;

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
    this.$button = null;
    this.elements = [];
  }

  init(): void {
    this.$button = this.querySelector<HTMLButtonElement>("button");

    if (!this.$button) {
      throw new Error("DisclosureButton: button element not found");
    }

    this.elements = (this.$button.ariaControlsElements ?? []) as HTMLElement[];
    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$button.addEventListener("click", this.#handleClick, { signal });

    // Find in page or fragment navigation reveals an element in `hidden="until-found"`
    bindUntilFound(this.$button, { signal, reveal: () => this.open() });
  }

  get expanded(): boolean {
    return this.$button?.getAttribute("aria-expanded") === "true";
  }

  get #visibleElements(): HTMLElement[] {
    return this.elements.filter((element) => !element.hidden);
  }

  toggle(): boolean {
    if (!this.$button) {
      return false;
    }

    if (this.#visibleElements.length > 0) {
      if (
        !dispatchEvent(
          this.$button,
          DISCLOSURE_BUTTON_CLOSE,
          this.#detail(false),
        )
      ) {
        return false;
      }

      this.close(false);
      return true;
    }

    if (
      !dispatchEvent(
        this.$button,
        DISCLOSURE_BUTTON_OPEN,
        this.#detail(true),
      )
    ) {
      return false;
    }

    this.open(false);
    return true;
  }

  /** Hides every controlled element. Dispatches a close event by default. */
  close(emit = true): void {
    if (!this.$button) {
      return;
    }

    if (emit && this.#visibleElements.length > 0) {
      if (
        !dispatchEvent(
          this.$button,
          DISCLOSURE_BUTTON_CLOSE,
          this.#detail(false),
        )
      ) {
        return;
      }
    }

    setExpanded(this.$button, false);
  }

  open(emit = true): void {
    if (!this.$button) {
      return;
    }

    if (emit && this.#visibleElements.length !== this.elements.length) {
      if (
        !dispatchEvent(
          this.$button,
          DISCLOSURE_BUTTON_OPEN,
          this.#detail(true),
        )
      ) {
        return;
      }
    }

    setExpanded(this.$button, true);
  }

  update(): void {
    if (!this.$button) return;

    this.$button.setAttribute(
      "aria-expanded",
      this.#visibleElements.length > 0 ? "true" : "false",
    );
  }

  destroy(): void {
    this.#controller?.abort();
    this.#controller = null;
  }

  #handleClick = (): void => {
    this.toggle();
  };

  #detail(open: boolean): Detail {
    return {
      ids: this.elements.map((element) => element.id),
      elements: this.elements,
      $button: this.$button!,
      open,
    };
  }
}

if (!customElements.get("cinq-disclosure-button")) {
  customElements.define("cinq-disclosure-button", DisclosureButton);
}
