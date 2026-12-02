import { EVENTS } from "@agencecinq/utils";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import type { Tabs } from "./index.js";
import "./index.js";

const markup = `
  <cinq-tabs id="host" data-hash="false">
    <div role="tablist" aria-label="Classes">
      <button id="fighter" type="button" role="tab" aria-selected="true" aria-controls="fighter-panel">Fighter</button>
      <button id="cleric" type="button" role="tab" aria-selected="false" aria-controls="cleric-panel" tabindex="-1">Cleric</button>
      <button id="thief" type="button" role="tab" aria-selected="false" aria-controls="thief-panel" tabindex="-1" data-deletable>Thief</button>
    </div>
    <section id="fighter-panel" role="tabpanel" aria-labelledby="fighter" tabindex="0">THAC0 20</section>
    <section id="cleric-panel" role="tabpanel" aria-labelledby="cleric" tabindex="0">Turn undead</section>
    <section id="thief-panel" role="tabpanel" aria-labelledby="thief" tabindex="0">Backstab</section>
  </cinq-tabs>
`;

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const $element = document.getElementById(id);

  if (!$element) {
    throw new Error(`No element with id ${id}`);
  }

  return $element as T;
};

const mount = (html = markup): Tabs => {
  document.body.innerHTML = html;

  return $<Tabs>("host");
};

const press = async ($element: HTMLElement, key: string): Promise<void> => {
  $element.focus();
  await userEvent.keyboard(`{${key}}`);
};

const selected = (id: string): boolean =>
  $(id).getAttribute("aria-selected") === "true";

const wait = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

afterEach(() => {
  document.body.innerHTML = "";
  history.replaceState(null, "", location.pathname);
});

describe("keyboard", () => {
  it("moves to the next tab on ArrowRight and ArrowDown, wrapping", async () => {
    mount();

    await press($("fighter"), "ArrowRight");
    expect(document.activeElement).toBe($("cleric"));

    await press($("cleric"), "ArrowDown");
    expect(document.activeElement).toBe($("thief"));

    await press($("thief"), "ArrowRight");
    expect(document.activeElement).toBe($("fighter"));
  });

  it("moves to the previous tab on ArrowLeft and ArrowUp, wrapping", async () => {
    mount();

    await press($("fighter"), "ArrowLeft");
    expect(document.activeElement).toBe($("thief"));

    await press($("thief"), "ArrowUp");
    expect(document.activeElement).toBe($("cleric"));
  });

  it("swaps left and right in a right-to-left tablist", async () => {
    mount(markup.replace('<cinq-tabs id="host"', '<cinq-tabs id="host" dir="rtl"'));

    await press($("fighter"), "ArrowLeft");
    expect(document.activeElement).toBe($("cleric"));

    await press($("cleric"), "ArrowRight");
    expect(document.activeElement).toBe($("fighter"));
  });

  it("moves to the first and last tabs on Home and End", async () => {
    mount();

    await press($("fighter"), "End");
    expect(document.activeElement).toBe($("thief"));

    await press($("thief"), "Home");
    expect(document.activeElement).toBe($("fighter"));
  });

  it("only moves the focus on Home and End without data-delay", async () => {
    mount();

    await press($("fighter"), "End");
    await wait(50);

    expect(document.activeElement).toBe($("thief"));
    expect(selected("fighter")).toBe(true);
    expect(selected("thief")).toBe(false);
  });

  it("activates the tab focused with End after data-delay", async () => {
    mount(markup.replace('data-hash="false"', 'data-hash="false" data-delay="20"'));

    await press($("fighter"), "End");

    await expect.poll(() => selected("thief")).toBe(true);
    expect($("thief-panel").hidden).toBe(false);
  });

  it("leaves PageUp and PageDown to the browser", async () => {
    mount();

    await press($("cleric"), "PageDown");
    expect(document.activeElement).toBe($("cleric"));

    await press($("cleric"), "PageUp");
    expect(document.activeElement).toBe($("cleric"));
  });

  it("leaves the keys pressed with a modifier to the browser", () => {
    mount();
    $("fighter").focus();

    const event = new KeyboardEvent("keydown", {
      key: "ArrowRight",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });

    $("fighter").dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe($("fighter"));
  });

  it("cancels the default action of the arrow keys, so the page does not scroll", () => {
    mount();
    $("fighter").focus();

    const event = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    });

    $("fighter").dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it("only moves the focus with the arrow keys without data-delay", async () => {
    mount();

    await press($("fighter"), "ArrowRight");
    await wait(50);

    expect(selected("fighter")).toBe(true);
    expect(selected("cleric")).toBe(false);
    expect($("cleric-panel").hidden).toBe(true);
  });

  it("activates the focused tab after data-delay", async () => {
    // Long enough for the key press to come back first, even on a busy machine
    mount(markup.replace('data-hash="false"', 'data-hash="false" data-delay="400"'));

    await press($("fighter"), "ArrowRight");

    expect(selected("cleric")).toBe(false);

    await expect.poll(() => selected("cleric")).toBe(true);
    expect(selected("fighter")).toBe(false);
    expect($("cleric-panel").hidden).toBe(false);
    expect($("fighter-panel").hidden).toBe(true);
  });

  it("activates the focused tab on Enter", async () => {
    mount();

    await press($("fighter"), "ArrowRight");
    await userEvent.keyboard("{Enter}");

    expect(selected("cleric")).toBe(true);
    expect($("cleric-panel").hidden).toBe(false);
  });

  it("deletes a selected deletable tab and its panel on Delete", async () => {
    mount();

    await press($("thief"), "Enter");
    await userEvent.keyboard("{Delete}");

    expect(document.getElementById("thief")).toBeNull();
    expect(document.getElementById("thief-panel")).toBeNull();
    expect(selected("cleric")).toBe(true);
  });

  it("keeps a tab without data-deletable on Delete", async () => {
    mount();

    await press($("fighter"), "Delete");

    expect($("fighter")).toBeTruthy();
    expect(selected("fighter")).toBe(true);
  });

  it("removes the listener on destroy()", async () => {
    const $host = mount();

    $host.destroy();
    await press($("fighter"), "ArrowRight");

    expect(document.activeElement).toBe($("fighter"));
  });
});

describe("data-delay", () => {
  it("activates the tab the focus stops on, once", async () => {
    const $host = mount(
      markup.replace('data-hash="false"', 'data-hash="false" data-delay="300"'),
    );
    const activated: string[] = [];

    $host.addEventListener(EVENTS.TABS_ACTIVATE, ({ target }) => {
      activated.push((target as HTMLElement).id);
    });

    await press($("fighter"), "ArrowRight");
    await userEvent.keyboard("{ArrowRight}");

    await expect.poll(() => selected("thief")).toBe(true);
    await wait(350);
    expect(activated).toEqual(["thief"]);
  });

  it("drops the wait on destroy()", async () => {
    const $host = mount(
      markup.replace('data-hash="false"', 'data-hash="false" data-delay="100"'),
    );

    await press($("fighter"), "ArrowRight");
    $host.destroy();
    await wait(200);

    expect(selected("fighter")).toBe(true);
  });
});

describe("click", () => {
  it("activates the clicked tab, shows its panel and hides the others", async () => {
    mount();

    await userEvent.click($("cleric"));

    expect(selected("cleric")).toBe(true);
    expect(selected("fighter")).toBe(false);
    expect($("cleric").tabIndex).toBe(0);
    expect($("fighter").tabIndex).toBe(-1);
    expect($("cleric-panel").hidden).toBe(false);
    expect($("fighter-panel").hidden).toBe(true);
    expect(document.activeElement).toBe($("cleric"));
  });

  it("works on a tab added after init(), without destroy() and init()", async () => {
    mount();

    $("thief").insertAdjacentHTML(
      "afterend",
      '<button id="ranger" type="button" role="tab" aria-selected="false" aria-controls="ranger-panel" tabindex="-1">Ranger</button>',
    );
    $("thief-panel").insertAdjacentHTML(
      "afterend",
      '<section id="ranger-panel" role="tabpanel" aria-labelledby="ranger" tabindex="0" hidden>Favored enemy</section>',
    );
    await userEvent.click($("ranger"));

    expect(selected("ranger")).toBe(true);
    expect($("ranger-panel").hidden).toBe(false);

    await press($("ranger"), "ArrowRight");
    expect(document.activeElement).toBe($("fighter"));
  });
});

describe("init", () => {
  it("selects the tab with aria-selected, and hides the other panels", () => {
    mount(
      markup
        .replace('aria-selected="true"', 'aria-selected="false"')
        .replace('id="cleric" type="button" role="tab" aria-selected="false"', 'id="cleric" type="button" role="tab" aria-selected="true"'),
    );

    expect(selected("cleric")).toBe(true);
    expect($("cleric").tabIndex).toBe(0);
    expect($("fighter").tabIndex).toBe(-1);
    expect([$("fighter-panel").hidden, $("cleric-panel").hidden]).toEqual([true, false]);
  });

  it("selects the tab location.hash names with data-hash", () => {
    history.replaceState(null, "", "#thief");
    mount(markup.replace('data-hash="false"', "data-hash"));

    expect(selected("thief")).toBe(true);
    expect($("thief-panel").hidden).toBe(false);
  });

  it("ignores location.hash without data-hash", () => {
    history.replaceState(null, "", "#thief");
    mount();

    expect(selected("fighter")).toBe(true);
  });

  it("leaves the markup as it is on destroy()", async () => {
    const $host = mount();

    await userEvent.click($("cleric"));
    $host.destroy();

    expect(selected("cleric")).toBe(true);
    expect($("cleric").tabIndex).toBe(0);
    expect($("fighter-panel").hidden).toBe(true);
  });

  it("binds the listeners once after destroy() and init()", async () => {
    const $host = mount();
    let activations = 0;

    $host.addEventListener(EVENTS.TABS_ACTIVATE, () => {
      activations += 1;
    });
    $host.destroy();
    $host.init();
    await userEvent.click($("cleric"));

    expect(activations).toBe(1);
  });
});

describe("activate()", () => {
  it("activates a tab without moving the focus, and fires the events", () => {
    const $host = mount();
    const events: string[] = [];

    $host.addEventListener(EVENTS.TABS_BEFORE_ACTIVATE, ({ detail }) => {
      events.push(`before ${detail.index} ${detail.controls}`);
    });
    $host.addEventListener(EVENTS.TABS_ACTIVATE, ({ detail }) => {
      events.push(`activate ${detail.controls} ${selected("cleric")}`);
    });

    expect($host.activate($("cleric"))).toBe(true);
    expect(events).toEqual(["before 1 cleric-panel", "activate cleric-panel true"]);
    expect(document.activeElement).toBe(document.body);
  });

  it("leaves everything as it is when tabs:before-activate is canceled", () => {
    const $host = mount();

    $host.addEventListener(EVENTS.TABS_BEFORE_ACTIVATE, (event) => event.preventDefault());

    expect($host.activate($("cleric"))).toBe(false);
    expect(selected("fighter")).toBe(true);
    expect($("cleric-panel").hidden).toBe(true);
  });

  it("does nothing for the selected tab", () => {
    const $host = mount();
    let events = 0;

    $host.addEventListener(EVENTS.TABS_BEFORE_ACTIVATE, () => {
      events += 1;
    });

    expect($host.activate($("fighter"))).toBe(false);
    expect(events).toBe(0);
  });

  it("writes the id of the tab to location.hash with data-hash", () => {
    const $host = mount(markup.replace('data-hash="false"', "data-hash"));

    $host.activate($("thief"));

    expect(location.hash).toBe("#thief");
  });
});

describe("delete", () => {
  it("activates the next tab when the first one is deleted", async () => {
    mount(
      markup
        .replace('aria-selected="true" aria-controls="fighter-panel"', 'aria-selected="true" aria-controls="fighter-panel" data-deletable'),
    );

    await press($("fighter"), "Backspace");

    expect(document.getElementById("fighter")).toBeNull();
    expect(selected("cleric")).toBe(true);
    expect(document.activeElement).toBe($("cleric"));
  });

  it("fires tabs:delete before it removes the tab", async () => {
    const $host = mount();
    let connected = false;

    $host.addEventListener(EVENTS.TABS_DELETE, ({ detail }) => {
      connected = detail.element.isConnected && detail.controls === "thief-panel";
    });
    await press($("thief"), "Enter");
    await userEvent.keyboard("{Delete}");

    expect(connected).toBe(true);
  });
});
