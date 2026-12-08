import { describe, expect, it } from "vitest";
import { wipeDirection } from "@/components/amuse/paint";

describe("paint wipe direction", () => {
  it("follows tab order", () => {
    expect(wipeDirection("/", "/discover")).toBe(1);
    expect(wipeDirection("/profile", "/plan")).toBe(-1);
  });
});
