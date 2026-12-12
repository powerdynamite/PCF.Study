# Day Counter

> **Credits:** This control is a revamp of [Day Counter Control](https://github.com/astav2/PCF.Study/tree/master/Day%20Counter%20Control) by **Dineshkumar Sivakumar ([astav2](https://github.com/astav2))**. The idea of a countdown to a date on a form, with a colour that changes as the date gets close, is his. This version rebuilds it on Fluent UI v9 and adds the features below.

Shows how long is left until a date: **12 days left**, **Due today**, or **3 days overdue**, with the date underneath. It turns orange when the date is close and red when it has passed.

## Works with
- [x] Model-driven apps
- [ ] Canvas apps (not tested)

## What's new compared with the original

| | Original (v0.0.21) | Revamp (v1.0.1) |
|---|---|---|
| Look | Animated rings (react-countdown-circle-timer) | A plain badge: "12 days left", in theme colours, with a coloured stripe |
| Past dates | Only shown with animation off; otherwise the rings stopped at 0 | "3 days overdue", in red |
| Date Only columns | Counted to midnight UTC, so the day could be off by one | Counts calendar days in the user's Dataverse time zone: today is "Due today" |
| Date and Time columns | Hours, minutes and seconds rings | "1 day 4 hours 30 minutes left"; leading zero parts are left out |
| Colours | Hex colours only, applied to the rings and the text | Theme colours by default; your hex colours colour the stripe and background, and the text keeps the theme's readable colour |
| Motion | Rings always animated | Updates every second only when seconds show; with *reduce motion* turned on in the system, it updates once a minute, leaves seconds out, and the overdue stripe doesn't pulse |
| Screen readers | Numbers without context | One sentence: "1 day 4 hours left. Due 24 Dec 2026, 17:00" |
| Due date | Not shown | Shown under the count (can be turned off) |
| Empty date | "0 days" | "No date set" |
| Field security | Ignored | `***` when the user can't read the column |

## Upgrading from 0.0.21
The namespace (`dksk`), the control name and every property keep their names, types and values (Yes is still `0`), so importing this version upgrades forms that already use the control. *Show the due date* is new and on by default.

## Set up (model-driven form)
1. Select a **Date Only** or **Date and Time** column on the form.
2. **Components → + Component → Day Counter**.
3. Fill in:

| Property | Default | Description |
|---|---|---|
| Show hours / minutes / seconds | No | Date and Time columns only. With all three No, whole days are counted |
| Due soon when fewer than (days) | 7 | The counter turns orange when fewer days are left |
| Colour when there is time | theme blue | Optional hex colour, e.g. `#006DFF` |
| Colour when due soon or overdue | orange, then red | Optional hex colour, e.g. `#EC0051` |
| Update while the form is open | Yes | Keeps the count current |
| Show the due date | Yes | The date itself under the count |

4. Save and publish.

## Build
```
npm install
npm run build
npm test
```

## Licence
MIT, see the `license` file at the root of this repository. Original control © 2023 Dineshkumar Sivakumar (astav2).
