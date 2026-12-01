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
export declare const parseBoolean: (value: string | null | undefined, fallback?: boolean) => boolean;
//# sourceMappingURL=parse-boolean.d.ts.map