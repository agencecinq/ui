const isVisible = (el: HTMLElement): boolean =>
  !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);

const FOCUSABLE = [
  'summary',
  'a[href]',
  'button:enabled',
  '[tabindex]:not([tabindex^="-"])',
  'input:not([type=hidden]):enabled',
  'select:enabled',
  'textarea:enabled',
  'object',
  'iframe',
  '[contenteditable]',
].join(',');

/** Visible, tabbable descendants of `container`, in document order. */
export const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  if (!container) return [];

  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => isVisible(el) && el.getAttribute('tabindex') !== '-1',
  );
};
