// Countdown arithmetic and wording. No React and no PCF types, so it can be unit tested.

export interface Day {
    y: number;
    m: number;
    d: number;
}

export type Tone = "ok" | "soon" | "overdue" | "none";

export interface Show {
    hours: boolean;
    minutes: boolean;
    seconds: boolean;
}

export interface Count {
    tone: Tone;
    /** "due" today, time "left", or "overdue". */
    state: "due" | "left" | "overdue" | "empty";
    /** Number and unit pairs, largest first, e.g. [[12, "days"], [4, "h"]]. */
    parts: [number, Unit][];
    /** Whole days left (negative when overdue), used for the colour threshold. */
    days: number;
}

export type Unit = "day" | "days" | "hour" | "hours" | "minute" | "minutes" | "second" | "seconds";

const DAY = 86400000;

const stamp = (x: Day) => Date.UTC(x.y, x.m, x.d);

/** Calendar days from today to the end day: 0 today, 1 tomorrow, -1 yesterday. */
export const daysBetween = (today: Day, end: Day): number => Math.round((stamp(end) - stamp(today)) / DAY);

/**
 * Date only columns count calendar days. Date and time columns count calendar days too, unless
 * hours, minutes or seconds are shown: then the exact time left is split into parts.
 */
export function count(opts: { endDay?: Day; today: Day; endMs?: number; nowMs: number; show: Show; alertDays: number }): Count {
    const { endDay, today, endMs, nowMs, show, alertDays } = opts;
    if (!endDay) return { tone: "none", state: "empty", parts: [], days: 0 };

    const exact = endMs !== undefined && (show.hours || show.minutes || show.seconds);
    if (!exact) {
        const days = daysBetween(today, endDay);
        const state = days === 0 ? "due" : days > 0 ? "left" : "overdue";
        return { tone: toneFor(days, state, alertDays), state, parts: days === 0 ? [] : [unit(Math.abs(days), "day")], days };
    }

    const ms = (endMs as number) - nowMs;
    const overdue = ms < 0;
    let rest = Math.floor(Math.abs(ms) / 1000);
    const d = Math.floor(rest / 86400);
    rest -= d * 86400;
    const h = Math.floor(rest / 3600);
    rest -= h * 3600;
    const m = Math.floor(rest / 60);
    const sec = rest - m * 60;

    const parts: [number, Unit][] = [unit(d, "day")];
    if (show.hours) parts.push(unit(h, "hour"));
    if (show.minutes) parts.push(unit(m, "minute"));
    if (show.seconds) parts.push(unit(sec, "second"));
    // Drop leading zeros ("0 days 4 hours" reads as "4 hours"), but keep at least one part.
    while (parts.length > 1 && parts[0][0] === 0) parts.shift();

    const days = overdue ? -Math.ceil(Math.abs(ms) / DAY) : Math.floor(ms / DAY);
    const state = overdue ? "overdue" : "left";
    return { tone: toneFor(days, state, alertDays), state, parts, days };
}

function toneFor(days: number, state: Count["state"], alertDays: number): Tone {
    if (state === "overdue") return "overdue";
    // The original turned to the warning colour when fewer than "Alert me days" were left.
    if (state === "due" || days < alertDays) return "soon";
    return "ok";
}

const unit = (n: number, one: "day" | "hour" | "minute" | "second"): [number, Unit] => [n, (n === 1 ? one : `${one}s`) as Unit];

/** "#0a7", "#00AA77" and "#00aa77cc" are colours; anything else is ignored. */
export const isHex = (s: string | null | undefined): s is string => !!s && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s.trim());

/** How often to redraw: every second when seconds show and motion is fine, else every minute, or never. */
export function tickEvery(live: boolean, seconds: boolean, reducedMotion: boolean): number | undefined {
    if (!live) return undefined;
    return seconds && !reducedMotion ? 1000 : 60000;
}
