import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_WISHES,
  nextLightMode,
  pickNextChristmasWish,
} from "../../lib/christmas-tree";

describe("christmas tree helpers", () => {
  it("cycles light modes in warm -> party -> calm -> warm order", () => {
    expect(nextLightMode("warm")).toBe("party");
    expect(nextLightMode("party")).toBe("calm");
    expect(nextLightMode("calm")).toBe("warm");
  });

  it("picks valid wishes and never repeats the previous wish index", () => {
    const first = pickNextChristmasWish(-1, () => 0);
    expect(first.index).toBe(0);
    expect(first.wish).toEqual(CHRISTMAS_WISHES[0]);

    for (let prev = 0; prev < CHRISTMAS_WISHES.length; prev++) {
      for (const roll of [0, 0.5, 0.999]) {
        const picked = pickNextChristmasWish(prev, () => roll);
        expect(picked.index).not.toBe(prev);
        expect(picked.index).toBeGreaterThanOrEqual(0);
        expect(picked.index).toBeLessThan(CHRISTMAS_WISHES.length);
        expect(picked.wish).toEqual(CHRISTMAS_WISHES[picked.index]);
      }
    }
  });
});
