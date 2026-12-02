import { EVENTS } from "@agencecinq/utils";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./index.js";
import type { DisclosureButton } from "./disclosure-button.js";
import type { Detail } from "./types.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

function mount(hidden = "hidden", target = "range"): DisclosureButton {
  document.body.innerHTML = `
    <cinq-disclosure-button id="host">
      <button id="button" type="button" aria-expanded="false" aria-controls="details">
        Show spell details
      </button>
    </cinq-disclosure-button>
    <div id="details" ${hidden}>
      <p id="${target}">Range: 150 yards.</p>
      <a id="link" href="#fireball">Fireball</a>
    </div>
  `;

  return $<DisclosureButton>("host");
}

const expectExpanded = (expanded: boolean): void => {
  expect($("button").getAttribute("aria-expanded")).toBe(expanded.toString());
  expect($("details").hidden).toBe(!expanded);
};

afterEach(() => {
  document.body.innerHTML = "";
  history.replaceState(null, "", location.pathname + location.search);
});

describe("cinq-disclosure-button", () => {
  it("shows and hides the controlled element on click", async () => {
    mount();

    await userEvent.click($("button"));
    expectExpanded(true);

    await userEvent.click($("button"));
    expectExpanded(false);
  });

  it("keeps the state when a listener cancels the open event", async () => {
    const $host = mount();

    $host.addEventListener(EVENTS.DISCLOSURE_BUTTON_OPEN, (event) => event.preventDefault());

    await userEvent.click($("button"));
    expectExpanded(false);
  });

  it("gives the focus back to the button when it hides the focused content", async () => {
    const $host = mount();

    $host.open(false);
    $("link").focus();
    $host.close(false);

    expect(document.activeElement).toBe($("button"));
  });

  it("removes the listeners on destroy()", async () => {
    const $host = mount();

    $host.destroy();
    await userEvent.click($("button"));

    expectExpanded(false);
  });
});

describe('hidden="until-found"', () => {
  it("gives back until-found when it closes", async () => {
    mount('hidden="until-found"');

    await userEvent.click($("button"));
    expect($("details").hidden).toBe(false);

    await userEvent.click($("button"));
    expect($("details").hidden).toBe("until-found");
  });

  it("opens through its open event when fragment navigation reaches the content", async () => {
    const $host = mount('hidden="until-found"', "owlbear");
    const opened: boolean[] = [];

    $("button").addEventListener(EVENTS.DISCLOSURE_BUTTON_OPEN, (event) => {
      opened.push((event as CustomEvent<Detail>).detail.open);
    });

    location.hash = "owlbear";

    await expect.poll(() => $("details").hidden).toBe(false);
    expect(opened).toEqual([true]);
    expect($host.expanded).toBe(true);
  });
});
