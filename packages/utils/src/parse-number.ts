/**
 * Parses a raw attribute string into a finite number.
 *
 * @param value - Attribute value, or `null` / `undefined` when missing.
 * @param fallback - Returned when `value` is empty or not a finite number.
 *
 * @example
 * parseNumber('12', 0);   // 12
 * parseNumber('', 1);     // 1
 * parseNumber(null, 10);  // 10
 */
export const parseNumber = (
  value: string | null | undefined,
  fallback: number,
): number => {
  if (value == null || value === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
