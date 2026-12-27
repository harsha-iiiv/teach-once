import { describe, expect, it } from "vitest";
import { findRecoveredLabel, progressPercent } from "./recovery";

describe("findRecoveredLabel", () => {
  it("finds the renamed update row", () => {
    expect(
      findRecoveredLabel("Software Update", [
        "General",
        "System update",
        "About phone",
      ]),
    ).toBe("System update");
  });

  it("returns null when nothing matches", () => {
    expect(findRecoveredLabel("Software Update", ["General", "About"])).toBeNull();
  });
});

describe("progressPercent", () => {
  it("clamps progress to 100", () => {
    expect(progressPercent(5, 4)).toBe(100);
    expect(progressPercent(2, 4)).toBe(50);
  });
});
