import {
  EVENTS,
  dispatchEvent,
  focusByKey,
  parseBoolean,
  parseNumber,
} from "@agencecinq/utils";

/** The tabpanel a tab controls, the first element its `aria-controls` references. */
const panelOf = ($tab: HTMLElement): HTMLElement | undefined =>
  ($tab.ariaControlsElements ?? [])[0] as HTMLElement | undefined;

const isSelected = ($tab: HTMLElement): boolean => $tab.ariaSelected === "true";

/**
 * Tabs Web Component around a tablist and its tabpanels. The markup is the
 * source of truth: `aria-selected` on each tab holds the state, and each panel
 * is the element its `aria-controls` references. The component reads them on
 * each interaction, so tabs added or removed later need no `destroy()` and
 * `init()`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 */
export class Tabs extends HTMLElement {
  $tabList: HTMLElement | null = null;

  #controller: AbortController | null = null;
  /** The activation `data-delay` defers, while it waits. */
  #timer: ReturnType<typeof setTimeout> | undefined;

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
  }

  /** The tabs of the tablist, in order. */
  get $tabs(): HTMLElement[] {
    return [
      ...(this.$tabList?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []),
    ];
  }

  /** Whether activating a tab writes its id to `location.hash`. */
  get #hash(): boolean {
    return parseBoolean(this.getAttribute("data-hash"));
  }

  /** The delay before the tab the keys focus activates, `0` for manual activation. */
  get #delay(): number {
    return parseNumber(this.getAttribute("data-delay"), 0);
  }

  /**
   * Shows the selected tab, the one `location.hash` names with `data-hash`, else
   * the one with `aria-selected="true"`, else the first, and binds the
   * listeners. Call `destroy()` first if already bound.
   */
  init(): void {
    this.$tabList = this.querySelector<HTMLElement>('[role="tablist"]');

    if (!this.$tabList) {
      return;
    }

    const { $tabs } = this;
    const id = location.hash.slice(1);
    const $selected =
      (this.#hash && id ? $tabs.find(($tab) => $tab.id === id) : undefined) ??
      $tabs.find(isSelected) ??
      $tabs[0];

    if ($selected) {
      this.#select($selected);
    }

    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$tabList.addEventListener("click", this.#handleClick, { signal });
    this.$tabList.addEventListener("keydown", this.#handleKeydown, { signal });
  }

  /** Removes the listeners. The markup stays in its current state. */
  destroy(): void {
    this.#controller?.abort();
    this.#controller = null;
    clearTimeout(this.#timer);
  }

  /**
   * Activates `$tab`: fires `tabs:before-activate`, which a listener can
   * cancel, selects the tab and shows its panel, then fires `tabs:activate`.
   * The focus stays where it is.
   *
   * @returns Whether `$tab` activated, `false` when already selected or canceled.
   */
  activate($tab: HTMLElement): boolean {
    const { $tabs } = this;
    const index = $tabs.indexOf($tab);
    const $panel = panelOf($tab);
    const detail = { controls: $panel?.id ?? "", element: $tab };

    if (
      index === -1 ||
      isSelected($tab) ||
      !dispatchEvent($tab, EVENTS.TABS_BEFORE_ACTIVATE, { ...detail, index })
    ) {
      return false;
    }

    this.#select($tab);

    if (this.#hash) {
      location.hash = $tab.id;
    }

    dispatchEvent($tab, EVENTS.TABS_ACTIVATE, detail, { cancelable: false });

    return true;
  }

  /** Selects `$selected` and shows its panel, the other tabs and panels the other way. */
  #select($selected: HTMLElement): void {
    this.$tabs.forEach(($tab) => {
      const selected = $tab === $selected;
      const $panel = panelOf($tab);

      $tab.ariaSelected = selected.toString();
      $tab.tabIndex = selected ? 0 : -1;

      if ($panel) {
        $panel.hidden = !selected;
      }
    });
  }

  /** Removes a selected tab with `data-deletable` and its panel, then activates the previous tab. */
  #delete($tab: HTMLElement): void {
    const { $tabs } = this;
    const index = $tabs.indexOf($tab);
    const $panel = panelOf($tab);
    const $next = $tabs[index === 0 ? 1 : index - 1];

    dispatchEvent(
      $tab,
      EVENTS.TABS_DELETE,
      { controls: $panel?.id ?? "", element: $tab },
      { cancelable: false },
    );

    $tab.remove();
    $panel?.remove();

    if (!$next) {
      return;
    }

    // The tab stop goes with the deleted tab: the next one takes it, even if its
    // activation is canceled
    $next.tabIndex = 0;
    $next.focus();
    this.activate($next);
  }

  #handleClick = (event: MouseEvent): void => {
    const $tab = (event.target as Element).closest<HTMLElement>('[role="tab"]');

    if (!$tab || !this.$tabs.includes($tab)) {
      return;
    }

    // Safari does not focus a clicked button
    $tab.focus();
    this.activate($tab);
  };

  #handleKeydown = (event: KeyboardEvent): void => {
    const { $tabs } = this;
    const $target = event.target as HTMLElement;
    const index = $tabs.indexOf($target);

    if (index === -1) {
      return;
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      if (isSelected($target) && $target.hasAttribute("data-deletable")) {
        this.#delete($target);
      }

      return;
    }

    const destination = focusByKey(event, $tabs, index);
    const delay = this.#delay;

    if (destination === undefined || !delay) {
      return;
    }

    // Each key restarts the wait: the tab the focus stops on activates
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.activate($tabs[destination]), delay);
  };
}

if (!customElements.get("cinq-tabs")) {
  customElements.define("cinq-tabs", Tabs);
}
