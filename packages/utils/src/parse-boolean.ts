/**
 * Parses a raw attribute string as a boolean.
 *
 * Absent attributes use `fallback`. Present values are `true` unless
 * explicitly `"false"` or `"0"`.
 *
 * @example
 * parseBoolean(null);          // false
 * parseBoolean(null, true);    // true
 * parseBoolean('false');       // false
 * parseBoolean('');            // true (attribute present)
 */
export const parseBoolean = (
  value: string | null | undefined,
  fallback = false,
): boolean => {
  if (value == null) return fallback;
  return value !== "false" && value !== "0";
};
