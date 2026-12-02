import { afterEach, describe, expect, it, vi } from "vitest";
import { bindUntilFound } from "./bind-until-found.js";
import { setExpanded } from "./set-expanded.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

let controller = new AbortController();

/** A disclosure in until-found, with a target the fragment navigation reaches. */
function mount(target: string): HTMLButtonElement {
  document.body.innerHTML = `
    <button id="button" type="button" aria-expanded="false" aria-controls="bestiary">Bestiary</button>
    <div id="bestiary" hidden="until-found"><p id="${target}">Owlbear</p></div>
  `;

  return $<HTMLButtonElement>("button");
}

afterEach(() => {
  controller.abort();
  controller = new AbortController();
  document.body.innerHTML = "";
  history.replaceState(null, "", location.pathname + location.search);
});

describe("bindUntilFound", () => {
  it("reveals through reveal() when fragment navigation reaches the content", async () => {
    const $button = mount("owlbear");
    const reveal = vi.fn(() => setExpanded($button, true));

    bindUntilFound($button, { signal: controller.signal, reveal });

    location.hash = "owlbear";

    await expect.poll(() => $("bestiary").hidden).toBe(false);
    expect(reveal).toHaveBeenCalledTimes(1);
    expect($button.getAttribute("aria-expanded")).toBe("true");

    setExpanded($button, false);

    expect($("bestiary").hidden).toBe("until-found");
  });

  it("sets aria-expanded to what the page shows when reveal() keeps it collapsed", async () => {
    const $button = mount("gelatinous-cube");
    const reveal = vi.fn();

    bindUntilFound($button, { signal: controller.signal, reveal });

    location.hash = "gelatinous-cube";

    await expect.poll(() => $("bestiary").hidden).toBe(false);
    expect(reveal).toHaveBeenCalledTimes(1);
    expect($button.getAttribute("aria-expanded")).toBe("true");
  });

  it("stops once the signal aborts", async () => {
    const $button = mount("mimic");
    const reveal = vi.fn();

    bindUntilFound($button, { signal: controller.signal, reveal });
    controller.abort();

    location.hash = "mimic";

    await expect.poll(() => $("bestiary").hidden).toBe(false);
    expect(reveal).not.toHaveBeenCalled();
    expect($button.getAttribute("aria-expanded")).toBe("false");
  });
});
