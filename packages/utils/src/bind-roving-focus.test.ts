import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { bindRovingFocus } from "./bind-roving-focus.js";

let controller = new AbortController();

/** A toolbar between two fields, which Tab reaches in every browser, unlike a button in WebKit. */
function mount(toolbar: string): { $toolbar: HTMLElement; $items: () => HTMLElement[] } {
  document.body.innerHTML = `
    <input id="before" aria-label="Before" />
    <div role="toolbar" aria-label="Spells">${toolbar}</div>
    <input id="after" aria-label="After" />
  `;

  const $toolbar = document.querySelector<HTMLElement>('[role="toolbar"]')!;
  const $items = () => [...$toolbar.querySelectorAll<HTMLElement>("[data-spell]")];

  return { $toolbar, $items };
}

const SPELLS = `
  <button type="button" data-spell>Magic Missile</button>
  <button type="button" data-spell>Fireball</button>
  <button type="button" data-spell>Sleep</button>
`;

const tabIndexes = ($items: HTMLElement[]) => $items.map(($item) => $item.tabIndex);

afterEach(() => {
  controller.abort();
  controller = new AbortController();
  document.body.innerHTML = "";
});

describe("bindRovingFocus", () => {
  it("makes the first item the tab stop", () => {
    const { $toolbar, $items } = mount(SPELLS);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    expect(tabIndexes($items())).toEqual([0, -1, -1]);
  });

  it("keeps the item the markup made the tab stop", () => {
    const { $toolbar, $items } = mount(`
      <button type="button" data-spell tabindex="-1">Magic Missile</button>
      <button type="button" data-spell tabindex="0">Fireball</button>
      <button type="button" data-spell tabindex="-1">Sleep</button>
    `);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    expect(tabIndexes($items())).toEqual([-1, 0, -1]);
  });

  it("moves the focus and the tab stop with the keys, so Tab comes back to the item focused last", async () => {
    const { $toolbar, $items } = mount(SPELLS);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    document.querySelector<HTMLElement>("#before")!.focus();
    await userEvent.keyboard("{Tab}");

    expect(document.activeElement).toBe($items()[0]);

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    expect(document.activeElement).toBe($items()[2]);
    expect(tabIndexes($items())).toEqual([-1, -1, 0]);

    await userEvent.keyboard("{Tab}");

    expect(document.activeElement).toBe(document.querySelector("#after"));

    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");

    expect(document.activeElement).toBe($items()[2]);
  });

  it("moves the tab stop to an item focused by a click", async () => {
    const { $toolbar, $items } = mount(SPELLS);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    await userEvent.click($items()[1]);

    expect(tabIndexes($items())).toEqual([-1, 0, -1]);
  });

  it("leaves the keys of an element that is not an item to it", async () => {
    const { $toolbar, $items } = mount(`
      ${SPELLS}
      <input type="text" aria-label="Target" value="Owlbear" />
    `);
    const $input = $toolbar.querySelector("input")!;

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    $input.focus();
    await userEvent.keyboard("{ArrowLeft}");

    expect(document.activeElement).toBe($input);
    expect(tabIndexes($items())).toEqual([0, -1, -1]);
  });

  it("reads the items on each key, so an item added later joins the group", async () => {
    const { $toolbar, $items } = mount(SPELLS);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });

    $toolbar.insertAdjacentHTML("beforeend", '<button type="button" data-spell>Web</button>');
    $items()[0].focus();
    await userEvent.keyboard("{End}");

    expect(document.activeElement).toBe($items()[3]);
    expect(tabIndexes($items())).toEqual([-1, -1, -1, 0]);
  });

  it("stops once the signal aborts and leaves the tabindex as it stands", async () => {
    const { $toolbar, $items } = mount(SPELLS);

    bindRovingFocus($toolbar, { signal: controller.signal, items: $items });
    controller.abort();

    $items()[0].focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(document.activeElement).toBe($items()[0]);
    expect(tabIndexes($items())).toEqual([0, -1, -1]);
  });
});
