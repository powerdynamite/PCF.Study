import * as React from "react";
import { Field, FluentProvider, Input, makeStyles, Textarea, Theme, tokens } from "@fluentui/react-components";
import { counterLevel, counterText, countChars, CounterStyle } from "./counter";

export type Appearance = "filled-darker" | "outline" | "filled-lighter";

export interface CharacterCounterProps {
    value: string;
    limit?: number;
    style: CounterStyle;
    warningPercent?: number | null;
    lines: number;
    appearance: Appearance;
    disabled: boolean;
    masked: boolean;
    inputType: "text" | "email" | "url" | "tel";
    theme: Theme;
    getString: (key: string) => string;
    onChange: (value: string | null) => void;
}

const useStyles = makeStyles({
    root: { width: "100%", backgroundColor: "transparent" },
    full: { width: "100%" },
    hint: { display: "flex", justifyContent: "flex-end", width: "100%", fontVariantNumeric: "tabular-nums" },
    normal: { color: tokens.colorNeutralForeground3 },
    warning: { color: tokens.colorPaletteDarkOrangeForeground1 },
    error: { color: tokens.colorPaletteRedForeground1, fontWeight: tokens.fontWeightSemibold },
});

export const CharacterCounter: React.FC<CharacterCounterProps> = (p) => {
    const styles = useStyles();
    const [text, setText] = React.useState(p.value);
    const editing = React.useRef(false);

    // Follow outside changes (scripts, refresh) unless the user is typing.
    React.useEffect(() => {
        if (!editing.current) setText(p.value);
    }, [p.value]);

    const length = countChars(text);
    const level = counterLevel(length, p.limit, p.warningPercent);
    const message = counterText(length, p.limit, p.style, p.getString);

    const commit = () => {
        editing.current = false;
        if (p.limit !== undefined && length > p.limit) return; // don't save text the column can't hold
        if (text !== p.value) p.onChange(text === "" ? null : text);
    };

    const common = {
        className: styles.full,
        appearance: p.appearance,
        value: p.masked ? "****" : text,
        placeholder: "---",
        disabled: p.disabled || p.masked,
        maxLength: p.limit, // blocks typing past the limit; existing longer text stays editable
        onFocus: () => (editing.current = true),
        onBlur: commit,
    };

    return (
        <FluentProvider theme={p.theme} className={styles.root}>
            <Field
                validationState={level === "error" ? "error" : "none"}
                hint={
                    p.masked ? undefined : (
                        <span className={styles.hint}>
                            <span className={styles[level]} aria-live={level === "normal" ? "off" : "polite"}>
                                {message}
                            </span>
                        </span>
                    )
                }
            >
                {p.lines > 1 ? (
                    <Textarea
                        {...common}
                        rows={p.lines}
                        resize="vertical"
                        onChange={(_, d) => {
                            editing.current = true;
                            setText(d.value);
                        }}
                    />
                ) : (
                    <Input
                        {...common}
                        type={p.inputType}
                        onChange={(_, d) => {
                            editing.current = true;
                            setText(d.value);
                        }}
                        onKeyDown={(e) => e.key === "Enter" && commit()}
                    />
                )}
            </Field>
        </FluentProvider>
    );
};
