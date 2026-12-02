import { afterEach, describe, expect, it } from "vitest";
import { setExpanded } from "./set-expanded.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

function mount(hidden = "hidden"): HTMLButtonElement {
  document.body.innerHTML = `
    <button id="button" type="button" aria-expanded="false" aria-controls="spells scrolls">Grimoire</button>
    <div id="spells" ${hidden}><a id="fireball" href="#fireball">Fireball</a></div>
    <div id="scrolls" ${hidden}>Scrolls</div>
  `;

  return $<HTMLButtonElement>("button");
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("setExpanded", () => {
  it("shows and hides every controlled element, and sets aria-expanded to match", () => {
    const $button = mount();

    setExpanded($button, true);

    expect($button.getAttribute("aria-expanded")).toBe("true");
    expect([$("spells").hidden, $("scrolls").hidden]).toEqual([false, false]);

    setExpanded($button, false);

    expect($button.getAttribute("aria-expanded")).toBe("false");
    expect([$("spells").hidden, $("scrolls").hidden]).toEqual([true, true]);
  });

  it('gives back hidden="until-found" on hide, even after showing twice', () => {
    const $button = mount('hidden="until-found"');

    setExpanded($button, true);
    setExpanded($button, true);
    setExpanded($button, false);

    expect($("spells").hidden).toBe("until-found");
  });

  it("leaves an element already hidden as it is", () => {
    const $button = mount('hidden="until-found"');

    setExpanded($button, false);

    expect($("spells").hidden).toBe("until-found");
  });

  it("moves the focus back to the button when it hides the focused element", () => {
    const $button = mount();

    setExpanded($button, true);
    $("fireball").focus();
    setExpanded($button, false);

    expect(document.activeElement).toBe($button);
  });

  it("leaves the focus where it is when it is elsewhere", () => {
    const $button = mount();

    document.body.insertAdjacentHTML("beforeend", '<input id="elsewhere" aria-label="Elsewhere" />');
    setExpanded($button, true);
    $("elsewhere").focus();
    setExpanded($button, false);

    expect(document.activeElement).toBe($("elsewhere"));
  });
});
