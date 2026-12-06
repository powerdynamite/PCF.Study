import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { Appearance, CharacterCounter as CharacterCounterView, CharacterCounterProps } from "./CharacterCounter";
import { CounterStyle, resolveLimit } from "./counter";

const INPUT_TYPES: Record<string, CharacterCounterProps["inputType"]> = {
    "SingleLine.Email": "email",
    "SingleLine.URL": "url",
    "SingleLine.Phone": "tel",
};

export class CharacterCounter implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private value: string | null = null;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        const p = context.parameters;
        const field = p.fieldValue;
        this.value = field.raw ?? null;

        const multiline = field.type === "Multiple" || field.type === "SingleLine.TextArea";
        const lines = p.lines.raw && p.lines.raw > 0 ? Math.min(p.lines.raw, 40) : multiline ? 4 : 1;
        const columnMax = (field.attributes as ComponentFramework.PropertyHelper.FieldPropertyMetadata.StringMetadata | undefined)?.MaxLength;

        return React.createElement(CharacterCounterView, {
            value: this.value ?? "",
            limit: resolveLimit(p.maxLength.raw, columnMax),
            style: (p.counterStyle.raw as CounterStyle) || "used",
            warningPercent: p.warningPercent.raw,
            lines,
            appearance: (p.appearance.raw as Appearance) || "filled-darker",
            disabled: context.mode.isControlDisabled || field.security?.editable === false,
            masked: field.security?.readable === false,
            inputType: INPUT_TYPES[field.type] ?? "text",
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            getString: (key: string) => context.resources.getString(key),
            onChange: (v: string | null) => {
                this.value = v;
                this.notifyOutputChanged();
            },
        });
    }

    public getOutputs(): IOutputs {
        // null clears the field; the generated type only says string | undefined.
        return { fieldValue: this.value as string };
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree.
    }
}
