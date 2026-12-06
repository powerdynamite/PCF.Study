# Character Counter

> **Credits:** This control is a revamp of the [Character Counter](https://github.com/astav2/PCF.Study/tree/master/Charecter%20Counter) by **Dineshkumar Sivakumar ([astav2](https://github.com/astav2))**. The original idea and first version are Dineshkumar's. This version rebuilds it on Fluent UI v9, fixes its bugs and adds options. See [ORIGIN.md](ORIGIN.md).

A text box that shows how many characters are used, or left, as you type. It turns amber near the limit, red past it, and stops at the limit.

![Preview](docs/preview.png)

## Works with
- [x] Model-driven apps
- [x] Canvas apps
- [ ] Power Pages (not tested)

## What's new compared with the original

| | Original (v0.0.2) | Revamp (v2.0.0) |
|---|---|---|
| Look | Fluent UI v8 with custom styles | Fluent UI v9; follows the app's theme |
| Empty field | Crashed | Shows the `---` placeholder |
| Clearing the text | Never saved | Saved (the field is cleared) |
| Counter text | "42/ 100 remaining" (actually the count used) | "42 / 100", or "58 characters left": your choice |
| Limit | Column length, or 100 if unknown; not enforced | Column length or your own, smaller limit; typing stops at the limit |
| Warning colours | No | Amber from 90% (configurable), red past the limit |
| Multiple lines of text | No | ✅ Text area with a set number of lines |
| Email / URL / phone fields | Plain text box | Matching keyboard on phones |
| Saving | On every keystroke | When you leave the box or press Enter |
| Read-only and field security | Not handled | ✅ |
| Screen readers | No | The warning is announced as you near the limit |

## Install
1. Download `CharacterCounter_managed.zip` from the latest release.
2. In [make.powerapps.com](https://make.powerapps.com): **Solutions → Import solution**, then pick the zip.

## Set up

### Model-driven app
1. In the form designer, select a **single line of text** or **multiple lines of text** field.
2. **Components → + Component → Character Counter**.
3. Optionally set a **Character limit** smaller than the column's own, and the other options below.
4. Save and publish.

### Canvas app
1. **Insert → Get more components → Code → Character Counter**.
2. Set **Text field** and **Character limit** (canvas apps don't know the column length, so set it here).
3. Read the text with `CharacterCounter1.fieldValue`.

## Properties

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| Text field | Single line of text (text, text area, email, URL, phone), Multiple lines of text | Yes | | The field to edit |
| Character limit | Whole number | No | The column's maximum length | Your own limit. If it's bigger than the column's, the column's is used |
| Counter shows | Characters used / Characters left | No | Characters used | `42 / 100` or `58 characters left` |
| Warn at (%) | Whole number (1-100) | No | 90 | The counter turns amber at this share of the limit |
| Lines | Whole number | No | 1 for single line, 4 for multiple lines | Height of the box. More than 1 gives a resizable text area |
| Appearance | Filled darker / Outline / Filled lighter | No | Filled darker | Input style. *Filled darker* matches modern model-driven forms |

Characters are counted the same way Dataverse counts them, so the counter always agrees with the server. An emoji counts as 2.

If a record already holds more text than the limit (for example after the limit was lowered), the counter shows how many characters are over. The text isn't saved until it's short enough.

## Upgrading from the original
This is a **separate control** (namespace `PcfRevamp`). On each form, add **Character Counter** to the field, remove the old *Count* control, then save and publish.

## Build
```bash
npm install
npm run build      # build the control
npm start          # test harness at http://localhost:8181
npm test           # unit tests
```
To package a solution:
```bash
pac solution init --publisher-name PcfRevamp --publisher-prefix pcfr --outputDirectory solution
cd solution
pac solution add-reference --path ..
dotnet build -c Release
```

## Changelog
- **2.0.0**: Fluent UI v9 revamp: bug fixes, counter styles, warning colours, multiple lines of text, limit enforcement, accessibility.
- 0.0.2: original control by Dineshkumar Sivakumar.

## License
MIT. Original © 2023 astav2 (Dineshkumar Sivakumar). Revamp © 2026 PCF Revamp contributors. See [LICENSE](LICENSE).
