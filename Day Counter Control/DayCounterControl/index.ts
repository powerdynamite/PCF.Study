import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { CounterView } from "./CounterView";
import { count, Day, isHex } from "./counter";

type Ctx = ComponentFramework.Context<IInputs>;

// The original's Yes/No settings store Yes as "0".
const yes = (raw: string | null | undefined) => raw === "0";

export class DayCounterControl implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    public init(): void {
        // Nothing to set up: the control only reads its column.
    }

    public updateView(context: Ctx): React.ReactElement {
        const p = context.parameters;
        const field = p.EndDate;
        const raw = field.raw;
        const behavior = field.attributes?.Behavior;
        const plain = behavior === 2 || behavior === 3; // Date Only / Time Zone Independent: show the stored clock as it is
        const dateOnly = field.type === "DateAndTime.DateOnly" || behavior === 2;
        const offsetAt = (d: Date) => context.userSettings.getTimeZoneOffsetMinutes(d);

        // The end as the user's wall clock, and as an instant to count down to.
        let wall: (Day & { h: number; min: number }) | undefined;
        let endMs: number | undefined;
        if (raw) {
            if (plain) {
                // PCF passes these with the stored clock in the UTC parts.
                wall = { y: raw.getUTCFullYear(), m: raw.getUTCMonth(), d: raw.getUTCDate(), h: raw.getUTCHours(), min: raw.getUTCMinutes() };
                const asUtc = Date.UTC(wall.y, wall.m, wall.d, wall.h, wall.min);
                endMs = asUtc - offsetAt(new Date(asUtc)) * 60000;
            } else {
                const t = new Date(raw.getTime() + offsetAt(raw) * 60000);
                wall = { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), h: t.getUTCHours(), min: t.getUTCMinutes() };
                endMs = raw.getTime();
            }
        }

        const show = { hours: !dateOnly && yes(p.showHours.raw), minutes: !dateOnly && yes(p.showMinutes.raw), seconds: !dateOnly && yes(p.showSeconds.raw) };
        const alertDays = p.AlertmeDays.raw ?? 10;
        const s = (k: string) => context.resources.getString(k);

        let dueText: string | undefined;
        if (wall && p.showDueDate?.raw !== "no") {
            const f = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", ...(dateOnly ? {} : { timeStyle: "short" }), timeZone: "UTC" });
            dueText = s("Due_On").replace("{0}", f.format(Date.UTC(wall.y, wall.m, wall.d, wall.h, wall.min)));
        }

        return React.createElement(CounterView, {
            compute: (nowMs: number) => {
                const t = new Date(nowMs + offsetAt(new Date(nowMs)) * 60000);
                const today: Day = { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
                return count({ endDay: wall, today, endMs: dateOnly ? undefined : endMs, nowMs, show, alertDays });
            },
            // runAnimation was optional in the original; empty means Yes there too.
            live: p.runAnimation?.raw !== "1",
            seconds: show.seconds,
            dueText,
            okColour: isHex(p.InitialColor.raw) ? p.InitialColor.raw.trim() : undefined,
            soonColour: isHex(p.WarningColor.raw) ? p.WarningColor.raw.trim() : undefined,
            masked: field.security?.readable === false,
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            getString: s,
        });
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree and the view stops its timer.
    }
}
