import { EVENTS, focusByKey, parseBoolean } from "@agencecinq/utils";
import { Panel } from "./Panel.js";
import type { Detail, Options } from "./types.js";
import { getURLHash } from "./utils.js";

const DEFAULTS: Options = {
  multiselectable: false,
  hash: true,
};

/**
 * Accordion Web Component implementing the WAI-ARIA accordion pattern.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
 */
export class Accordion extends HTMLElement {
  panels: Panel[] = [];
  current = 0;
  options: Options = { ...DEFAULTS };

  /** Removes the listeners. */
  #controller: AbortController | null = null;

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
  }

  init(): void {
    this.options = {
      multiselectable: parseBoolean(
        this.getAttribute("data-multiselectable"),
      ),
      hash: parseBoolean(
        this.getAttribute("data-hash"),
        DEFAULTS.hash,
      ),
    };

    this.panels = [
      ...this.querySelectorAll<HTMLElement>("[data-panel]"),
    ]
      .filter((panel) => panel.closest("cinq-accordion") === this)
      .map((element, index) => {
        const panel = new Panel(element, index);
        panel.init();
        return panel;
      });

    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.addEventListener(EVENTS.ACCORDION_OPEN, this.#handlePanelOpen, {
      signal,
    });
    this.addEventListener("keydown", this.#handleKeydown, { signal });

    if (this.options.hash) {
      window.addEventListener("hashchange", this.#handleHashChange, { signal });
      this.#handleHashChange();
    }
  }

  closeAll(): void {
    this.panels.forEach((panel) => panel.close(false));
  }

  destroy(): void {
    this.#controller?.abort();
    this.#controller = null;

    this.panels.forEach((panel) => panel.destroy());
    this.panels = [];
  }

  #handlePanelOpen = (event: Event): void => {
    const { el, index } = (event as CustomEvent<Detail>).detail;

    if (el.closest("cinq-accordion") !== this) {
      return;
    }

    this.current = index;

    if (this.options.multiselectable) {
      return;
    }

    this.panels.forEach((panel, i) => {
      if (i !== index) {
        panel.close(false);
      }
    });
  };

  #handleHashChange = (): void => {
    const hash = getURLHash();
    if (!hash) {
      return;
    }

    this.panels.forEach((panel, index) => {
      if (panel.$body && panel.$body.id === hash) {
        this.current = index;

        this.panels.forEach((other, i) => {
          if (i !== index) {
            other.close(false);
          }
        });

        panel.openPanel(false);
      }
    });
  };

  #handleKeydown = (event: KeyboardEvent): void => {
    const target = event.target as Node;
    const $buttons = this.panels.flatMap(({ $button }) =>
      $button ? [$button] : [],
    );
    const index = $buttons.findIndex(($button) => $button.contains(target));

    if (index < 0) {
      return;
    }

    this.current = focusByKey(event, $buttons, index) ?? index;
  };
}

if (!customElements.get("cinq-accordion")) {
  customElements.define("cinq-accordion", Accordion);
}
