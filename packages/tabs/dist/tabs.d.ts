/**
 * Tabs Web Component around a tablist and its tabpanels. The markup is the
 * source of truth: `aria-selected` on each tab holds the state, and each panel
 * is the element its `aria-controls` references. The component reads them on
 * each interaction, so tabs added or removed later need no `destroy()` and
 * `init()`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 */
export declare class Tabs extends HTMLElement {
    #private;
    $tabList: HTMLElement | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The tabs of the tablist, in order. */
    get $tabs(): HTMLElement[];
    /**
     * Shows the selected tab, the one `location.hash` names with `data-hash`, else
     * the one with `aria-selected="true"`, else the first, and binds the
     * listeners. Call `destroy()` first if already bound.
     */
    init(): void;
    /** Removes the listeners. The markup stays in its current state. */
    destroy(): void;
    /**
     * Activates `$tab`: fires `tabs:before-activate`, which a listener can
     * cancel, selects the tab and shows its panel, then fires `tabs:activate`.
     * The focus stays where it is.
     *
     * @returns Whether `$tab` activated, `false` when already selected or canceled.
     */
    activate($tab: HTMLElement): boolean;
}
//# sourceMappingURL=tabs.d.ts.map