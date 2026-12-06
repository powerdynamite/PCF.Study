/** Pure counter logic, unit tested in tests/counter.test.ts. */

export type CounterStyle = "used" | "remaining";
export type CounterLevel = "normal" | "warning" | "error";

/**
 * Dataverse counts a column's length in UTF-16 code units (like .NET string.Length),
 * so String.length is the right measure: an emoji counts as 2, the same as the server.
 */
export function countChars(text: string): number {
    return text.length;
}

export function resolveLimit(property: number | null | undefined, columnMax: number | null | undefined): number | undefined {
    const valid = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
    if (valid(property) && valid(columnMax)) return Math.min(property, columnMax);
    if (valid(property)) return property;
    if (valid(columnMax)) return columnMax;
    return undefined;
}

export function counterLevel(length: number, limit: number | undefined, warningPercent: number | null | undefined): CounterLevel {
    if (limit === undefined) return "normal";
    if (length >= limit) return length > limit ? "error" : "warning";
    const pct = typeof warningPercent === "number" && warningPercent > 0 && warningPercent <= 100 ? warningPercent : 90;
    return length >= (limit * pct) / 100 ? "warning" : "normal";
}

/** Text under the box. `t(key)` returns the resx string; {0} and {1} are replaced. */
export function counterText(length: number, limit: number | undefined, style: CounterStyle, t: (key: string) => string): string {
    const fill = (s: string, a: number, b?: number) => s.replace("{0}", String(a)).replace("{1}", String(b ?? ""));
    if (limit === undefined) return String(length);
    if (length > limit) return fill(t("Counter_Over"), length - limit);
    if (style === "remaining") {
        const left = limit - length;
        if (left === 0) return t("Counter_AtLimit");
        if (left === 1) return t("Counter_RemainingOne");
        return fill(t("Counter_Remaining"), left);
    }
    return fill(t("Counter_Used"), length, limit);
}
