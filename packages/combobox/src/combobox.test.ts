import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import type { Combobox } from "./index.js";
import "./index.js";

const MONSTERS = ["Beholder", "Owlbear", "Mind flayer"];

const markup = `
  <label for="monster">Monster</label>
  <cinq-combobox id="host">
    <input
      id="monster"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="false"
      aria-controls="monster-listbox"
      autocomplete="off"
    />
    <ul id="monster-listbox" role="listbox" aria-label="Monsters" hidden></ul>
  </cinq-combobox>
  <p id="page">Dungeon map</p>
  <button id="outside" type="button">Roll initiative</button>
`;

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

const mount = (): Combobox => {
  document.body.innerHTML = markup;

  const $host = $<Combobox>("host");

  $host.search = (value) =>
    MONSTERS.filter((monster) =>
      monster.toLowerCase().includes(value.toLowerCase()),
    );

  return $host;
};

const expanded = (): boolean =>
  $("monster").getAttribute("aria-expanded") === "true" &&
  !$("monster-listbox").hidden;

/** Opens the listbox by typing, and waits for the search. */
const open = async (): Promise<void> => {
  await userEvent.click($("monster"));
  await userEvent.keyboard("o");
  await expect.poll(expanded).toBe(true);
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("listbox", () => {
  it("lists the options that match the input", async () => {
    mount();
    await open();

    const options = [...$("monster-listbox").querySelectorAll('[role="option"]')];

    expect(options.map(($option) => $option.textContent)).toEqual([
      "Beholder",
      "Owlbear",
    ]);
  });

  it("selects the option clicked in the listbox", async () => {
    mount();
    await open();
    await userEvent.click($("monster-listbox").querySelector('[role="option"]:nth-child(2)')!);

    expect($<HTMLInputElement>("monster").value).toBe("Owlbear");
    expect(expanded()).toBe(false);
  });
});

describe("light dismiss", () => {
  it("closes the listbox on a click outside", async () => {
    mount();
    await open();
    await userEvent.click($("page"));

    expect(expanded()).toBe(false);
  });

  it("toggles the listbox on a click in the input, which is no click outside", async () => {
    mount();
    await open();
    await userEvent.click($("monster"));

    expect(expanded()).toBe(false);

    await userEvent.click($("monster"));
    await expect.poll(expanded).toBe(true);
  });

  it("closes the listbox when the focus moves out", async () => {
    mount();
    await open();

    $("outside").focus();

    expect(expanded()).toBe(false);
  });

  it("removes the listeners on destroy()", async () => {
    const $host = mount();

    await open();
    $host.destroy();
    await userEvent.click($("page"));

    expect(expanded()).toBe(true);
  });
});
