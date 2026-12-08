import { describe, expect, it } from "vitest";

import { TAB_PATHS, swipeTarget, tabOf } from "./tab-swipe";

const W = 390;
describe("tab swipe", () => {
  it("orders tabs Discover, Feed, Plan, Friends, Profile", () => {
    expect(TAB_PATHS).toEqual(["/", "/feed", "/plan", "/friends", "/profile"]);
  });
  it("left swipe moves to the next tab, right swipe to the previous", () => {
    expect(swipeTarget("/", { x: 300, y: 400 }, { x: 150, y: 410 }, W)).toBe("/feed");
    expect(swipeTarget("/plan", { x: 100, y: 400 }, { x: 260, y: 400 }, W)).toBe("/feed");
  });
  it("ignores vertical scrolls, short drags, edge starts and the ends of the bar", () => {
    expect(swipeTarget("/", { x: 300, y: 400 }, { x: 200, y: 200 }, W)).toBeNull();
    expect(swipeTarget("/", { x: 300, y: 400 }, { x: 260, y: 400 }, W)).toBeNull();
    expect(swipeTarget("/", { x: 10, y: 400 }, { x: 200, y: 400 }, W)).toBeNull();
    expect(swipeTarget("/", { x: 100, y: 400 }, { x: 300, y: 400 }, W)).toBeNull();
    expect(swipeTarget("/profile", { x: 300, y: 400 }, { x: 100, y: 400 }, W)).toBeNull();
  });
  it("maps screens to tabs and leaves focused screens out", () => {
    expect(tabOf("/collections/x")).toBe("/");
    expect(tabOf("/discover")).toBe("/");
    expect(tabOf("/feed")).toBe("/feed");
    expect(tabOf("/visits/1")).toBe("/profile");
    expect(tabOf("/routes/r1/stops/0")).toBeNull();
  });
});
