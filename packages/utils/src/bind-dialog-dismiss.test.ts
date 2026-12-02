import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { bindDialogDismiss } from "./bind-dialog-dismiss.js";

let controller = new AbortController();

/** Opens from a button, as a user does: the cancelable dismisses follow a user activation. */
async function open(): Promise<HTMLDialogElement> {
  document.body.innerHTML = `
    <button id="opener" type="button" commandfor="a" command="show-modal">Open</button>
    <dialog id="a" closedby="any" style="padding: 40px">
      <button type="button">Inside</button>
    </dialog>
  `;

  document.querySelector<HTMLElement>("#opener")!.focus();
  await userEvent.keyboard("{Enter}");

  return document.querySelector<HTMLDialogElement>("#a")!;
}

/** A real click at the page's top-left corner, on the backdrop of an open modal. */
const clickBackdrop = () =>
  userEvent.click(document.documentElement, { position: { x: 5, y: 5 }, force: true });

afterEach(() => {
  controller.abort();
  controller = new AbortController();
  document.body.innerHTML = "";
});

describe("bindDialogDismiss", () => {
  it("routes Escape through dismiss, which decides whether the dialog closes", async () => {
    const $dialog = await open();
    const dismiss = vi.fn();

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    await userEvent.keyboard("{Escape}");

    expect(dismiss).toHaveBeenCalledTimes(1);
    expect($dialog.open).toBe(true);
  });

  it("routes the native light dismiss of closedby=any through dismiss", async () => {
    const $dialog = await open();
    const dismiss = vi.fn(() => $dialog.close());

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    await clickBackdrop();

    expect(dismiss).toHaveBeenCalledTimes(1);
    expect($dialog.open).toBe(false);
  });

  it("leaves the dialog to the browser once the signal aborts", async () => {
    const $dialog = await open();
    const dismiss = vi.fn();

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });
    controller.abort();

    await userEvent.keyboard("{Escape}");

    expect(dismiss).not.toHaveBeenCalled();
    expect($dialog.open).toBe(false);
  });
});
