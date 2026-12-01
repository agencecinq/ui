import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { bindDialogDismiss } from "./bind-dialog-dismiss.js";

/**
 * Own file: whether an Escape is still cancelable depends on the page's user
 * activation history, so this runs on a fresh page.
 */
it("lets the browser force the close when Escape repeats and dismiss keeps the dialog open", async () => {
  document.body.innerHTML = `
    <button id="opener" type="button" commandfor="a" command="show-modal">Open</button>
    <dialog id="a"><button type="button">Inside</button></dialog>
  `;

  const $dialog = document.querySelector<HTMLDialogElement>("#a")!;
  const dismiss = vi.fn();

  bindDialogDismiss($dialog, { dismiss });

  document.querySelector<HTMLElement>("#opener")!.focus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("{Escape}");

  expect(dismiss).toHaveBeenCalledTimes(1);
  expect($dialog.open).toBe(true);

  // Without new user activation, a later Escape is no longer cancelable.
  for (let attempt = 0; attempt < 5 && $dialog.open; attempt += 1) {
    await userEvent.keyboard("{Escape}");
  }

  expect($dialog.open).toBe(false);
});
