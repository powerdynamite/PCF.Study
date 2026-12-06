import { test } from "node:test";
import assert from "node:assert/strict";
import { counterLevel, counterText, countChars, resolveLimit } from "../CharacterCounter/counter.ts";

const strings: Record<string, string> = {
    Counter_Used: "{0} / {1}",
    Counter_Remaining: "{0} characters left",
    Counter_RemainingOne: "1 character left",
    Counter_AtLimit: "Character limit reached",
    Counter_Over: "{0} characters over the limit",
};
const t = (k: string) => strings[k];

test("limit: smallest of property and column", () => {
    assert.equal(resolveLimit(50, 100), 50);
    assert.equal(resolveLimit(500, 100), 100);
    assert.equal(resolveLimit(null, 4000), 4000);
    assert.equal(resolveLimit(20, undefined), 20);
    assert.equal(resolveLimit(0, null), undefined);
    assert.equal(resolveLimit(-5, 10), 10);
});

test("counts like Dataverse (UTF-16 units)", () => {
    assert.equal(countChars("hello"), 5);
    assert.equal(countChars("👍"), 2);
    assert.equal(countChars(""), 0);
});

test("levels", () => {
    assert.equal(counterLevel(10, 100, undefined), "normal");
    assert.equal(counterLevel(90, 100, undefined), "warning");
    assert.equal(counterLevel(89, 100, undefined), "normal");
    assert.equal(counterLevel(50, 100, 50), "warning");
    assert.equal(counterLevel(99, 100, 100), "normal");
    assert.equal(counterLevel(100, 100, 100), "warning");
    assert.equal(counterLevel(101, 100, 90), "error");
    assert.equal(counterLevel(5000, undefined, 90), "normal");
});

test("text", () => {
    assert.equal(counterText(42, 100, "used", t), "42 / 100");
    assert.equal(counterText(42, 100, "remaining", t), "58 characters left");
    assert.equal(counterText(99, 100, "remaining", t), "1 character left");
    assert.equal(counterText(100, 100, "remaining", t), "Character limit reached");
    assert.equal(counterText(103, 100, "used", t), "3 characters over the limit");
    assert.equal(counterText(7, undefined, "used", t), "7");
});
