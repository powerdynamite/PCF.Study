import * as React from "react";
import { Caption1, FluentProvider, makeStyles, mergeClasses, Theme, tokens } from "@fluentui/react-components";
import { Count, tickEvery, Tone } from "./counter";

export interface CounterViewProps {
    /** Works out the count for a moment in time, so the view can redraw while the form is open. */
    compute: (nowMs: number) => Count;
    live: boolean;
    seconds: boolean;
    dueText?: string;
    /** Colours from the control's settings; theme colours are used when they are empty. */
    okColour?: string;
    soonColour?: string;
    masked: boolean;
    theme: Theme;
    getString: (key: string) => string;
}

const pulse = {
    "0%": { opacity: 1 },
    "50%": { opacity: 0.35 },
    "100%": { opacity: 1 },
};

const useStyles = makeStyles({
    root: {
        display: "inline-flex",
        flexDirection: "column",
        rowGap: "2px",
        paddingTop: tokens.spacingVerticalS,
        paddingBottom: tokens.spacingVerticalS,
        paddingLeft: tokens.spacingHorizontalL,
        paddingRight: tokens.spacingHorizontalL,
        borderRadius: tokens.borderRadiusMedium,
        position: "relative",
        overflow: "hidden",
        minWidth: "160px",
    },
    stripe: { position: "absolute", left: 0, top: 0, bottom: 0, width: "4px" },
    pulse: {
        animationName: pulse,
        animationDuration: "2s",
        animationIterationCount: "infinite",
        "@media (prefers-reduced-motion: reduce)": { animationName: "none" },
    },
    line: { fontSize: tokens.fontSizeBase400, lineHeight: tokens.lineHeightBase400, color: tokens.colorNeutralForeground1 },
    num: { fontSize: tokens.fontSizeBase600, lineHeight: tokens.lineHeightBase600, fontWeight: tokens.fontWeightSemibold, fontVariantNumeric: "tabular-nums" },
    due: { color: tokens.colorNeutralForeground2 },
    ok: { backgroundColor: tokens.colorBrandBackground2 },
    soon: { backgroundColor: tokens.colorPaletteDarkOrangeBackground1 },
    overdue: { backgroundColor: tokens.colorPaletteRedBackground1 },
    none: { backgroundColor: tokens.colorNeutralBackground3 },
});

const TONE_INK: Record<Tone, string> = {
    ok: tokens.colorBrandForeground1,
    soon: tokens.colorPaletteDarkOrangeForeground1,
    overdue: tokens.colorPaletteRedForeground1,
    none: tokens.colorNeutralForeground3,
};

function useReducedMotion(): boolean {
    const query = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : undefined;
    const [reduced, setReduced] = React.useState(!!query?.matches);
    React.useEffect(() => {
        if (!query) return;
        const on = () => setReduced(query.matches);
        query.addEventListener?.("change", on);
        return () => query.removeEventListener?.("change", on);
    }, []);
    return reduced;
}

export const CounterView: React.FC<CounterViewProps> = (p) => {
    const styles = useStyles();
    const s = p.getString;
    const reduced = useReducedMotion();
    const [now, setNow] = React.useState(Date.now());
    const every = tickEvery(p.live, p.seconds, reduced);

    React.useEffect(() => {
        setNow(Date.now());
        if (!every) return;
        const id = window.setInterval(() => setNow(Date.now()), every);
        return () => window.clearInterval(id);
    }, [every]);

    if (p.masked) {
        return (
            <FluentProvider theme={p.theme} style={{ background: "transparent" }}>
                <span className={styles.line}>***</span>
            </FluentProvider>
        );
    }

    const c = p.compute(now);
    // With reduced motion the view redraws once a minute, so seconds would sit still: leave them out.
    const parts = reduced && p.seconds ? c.parts.filter((x) => x[1] !== "second" && x[1] !== "seconds") : c.parts;
    const words = parts.map(([n, u]) => `${n} ${s(`Unit_${u}`)}`).join(" ");
    const sentence =
        c.state === "empty" ? s("Empty") : c.state === "due" ? s("Due_Today") : s(c.state === "left" ? "Left" : "Overdue").replace("{0}", words);

    const custom = c.tone === "ok" ? p.okColour : c.tone === "soon" || c.tone === "overdue" ? p.soonColour : undefined;
    const ink = TONE_INK[c.tone];
    const toneClass = styles[c.tone];

    const headline =
        c.state === "left" || c.state === "overdue" ? (
            <>
                {parts.map(([n, u], i) => (
                    <React.Fragment key={u}>
                        {i > 0 && " "}
                        <span className={styles.num} style={{ color: ink }}>
                            {n}
                        </span>{" "}
                        {s(`Unit_${u}`)}
                    </React.Fragment>
                ))}{" "}
                {s(c.state === "left" ? "Left_Word" : "Overdue_Word")}
            </>
        ) : (
            <span className={styles.num} style={{ color: ink }}>
                {sentence}
            </span>
        );

    return (
        <FluentProvider theme={p.theme} style={{ background: "transparent" }}>
            <div
                className={mergeClasses(styles.root, toneClass)}
                style={custom ? { backgroundColor: `${custom.slice(0, 7)}1f` } : undefined}
                role="timer"
                aria-label={p.dueText && c.state !== "empty" ? `${sentence}. ${p.dueText}` : sentence}
            >
                <span
                    className={mergeClasses(styles.stripe, c.tone === "overdue" && p.live && styles.pulse)}
                    style={{ backgroundColor: custom ?? ink }}
                    aria-hidden="true"
                />
                <span className={styles.line} aria-hidden="true">
                    {headline}
                </span>
                {p.dueText && c.state !== "empty" && (
                    <Caption1 className={styles.due} aria-hidden="true">
                        {p.dueText}
                    </Caption1>
                )}
            </div>
        </FluentProvider>
    );
};
