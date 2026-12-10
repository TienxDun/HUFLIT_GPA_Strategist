import { describe, expect, it } from "vitest";
import {
  DEFAULT_SNOW_ENABLED,
  getMaxSnowBankHeight,
  getSnowFlakeCount,
  parseSnowPreference,
} from "../../lib/snow";

describe("snow helpers", () => {
  it("defaults to enabled and only disables on explicit false", () => {
    expect(DEFAULT_SNOW_ENABLED).toBe(true);
    expect(parseSnowPreference("true")).toBe(true);
    expect(parseSnowPreference(true)).toBe(true);
    expect(parseSnowPreference(null)).toBe(true);
    expect(parseSnowPreference(undefined)).toBe(true);
    expect(parseSnowPreference("invalid")).toBe(true);
    expect(parseSnowPreference("false")).toBe(false);
    expect(parseSnowPreference(false)).toBe(false);
  });

  it("scales snowflake count smoothly by viewport width within safe bounds", () => {
    expect(getSnowFlakeCount(0)).toBe(32);
    expect(getSnowFlakeCount(375)).toBe(32);
    expect(getSnowFlakeCount(768)).toBe(35);
    expect(getSnowFlakeCount(1440)).toBe(65);
    expect(getSnowFlakeCount(4000)).toBe(72);
  });

  it("returns appropriate bottom snow-bank max heights by viewport breakpoint", () => {
    expect(getMaxSnowBankHeight(375)).toBe(20);
    expect(getMaxSnowBankHeight(768)).toBe(30);
    expect(getMaxSnowBankHeight(1440)).toBe(46);
  });
});
