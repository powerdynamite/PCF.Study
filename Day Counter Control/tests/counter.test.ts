import { test } from "node:test";
import assert from "node:assert/strict";
import { count, daysBetween, isHex, tickEvery } from "../DayCounterControl/counter.ts";

const today = { y: 2026, m: 11, d: 12 };
const none = { hours: false, minutes: false, seconds: false };
const nowMs = Date.UTC(2026, 11, 12, 10, 0, 0);

test("calendar days between today and the end day", () => {
    assert.equal(daysBetween(today, { y: 2026, m: 11, d: 24 }), 12);
    assert.equal(daysBetween(today, { y: 2027, m: 0, d: 1 }), 20);
    assert.equal(daysBetween(today, { y: 2026, m: 11, d: 9 }), -3);
    assert.equal(daysBetween(today, today), 0);
});

test("date only: days left, due today, overdue", () => {
    const left = count({ endDay: { y: 2026, m: 11, d: 24 }, today, nowMs, show: none, alertDays: 7 });
    assert.deepEqual([left.state, left.tone, left.parts], ["left", "ok", [[12, "days"]]]);
    const soon = count({ endDay: { y: 2026, m: 11, d: 13 }, today, nowMs, show: none, alertDays: 7 });
    assert.deepEqual([soon.state, soon.tone, soon.parts], ["left", "soon", [[1, "day"]]]);
    const due = count({ endDay: today, today, nowMs, show: none, alertDays: 7 });
    assert.deepEqual([due.state, due.tone, due.parts], ["due", "soon", []]);
    const late = count({ endDay: { y: 2026, m: 11, d: 9 }, today, nowMs, show: none, alertDays: 7 });
    assert.deepEqual([late.state, late.tone, late.parts, late.days], ["overdue", "overdue", [[3, "days"]], -3]);
    const empty = count({ today, nowMs, show: none, alertDays: 7 });
    assert.deepEqual([empty.state, empty.tone], ["empty", "none"]);
});

test("date and time: exact parts when hours, minutes or seconds show", () => {
    const show = { hours: true, minutes: true, seconds: false };
    const endMs = Date.UTC(2026, 11, 24, 14, 30, 59);
    const c = count({ endDay: { y: 2026, m: 11, d: 24 }, today, endMs, nowMs, show, alertDays: 7 });
    assert.deepEqual(c.parts, [[12, "days"], [4, "hours"], [30, "minutes"]]);
    assert.equal(c.tone, "ok");
    const close = count({ endDay: today, today, endMs: nowMs + 3600000 + 1000, nowMs, show: { ...show, seconds: true }, alertDays: 7 });
    assert.deepEqual(close.parts, [[1, "hour"], [0, "minutes"], [1, "second"]]);
    assert.equal(close.state, "left");
    const late = count({ endDay: today, today, endMs: nowMs - 90 * 60000, nowMs, show, alertDays: 7 });
    assert.deepEqual([late.state, late.parts, late.days], ["overdue", [[1, "hour"], [30, "minutes"]], -1]);
});

test("date and time with only days shown counts calendar days", () => {
    const c = count({ endDay: { y: 2026, m: 11, d: 13 }, today, endMs: Date.UTC(2026, 11, 13, 1), nowMs, show: none, alertDays: 0 });
    assert.deepEqual([c.state, c.parts, c.tone], ["left", [[1, "day"]], "ok"]);
});

test("colours and ticking", () => {
    assert.ok(isHex("#006DFF"));
    assert.ok(isHex("#0a7"));
    assert.ok(!isHex("red"));
    assert.ok(!isHex("#12345"));
    assert.ok(!isHex(null));
    assert.equal(tickEvery(true, true, false), 1000);
    assert.equal(tickEvery(true, true, true), 60000);
    assert.equal(tickEvery(true, false, false), 60000);
    assert.equal(tickEvery(false, true, false), undefined);
});
