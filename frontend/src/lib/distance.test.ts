import { describe, expect, it } from "vitest";
import { calculateDistanceKm, formatDistance } from "./distance";

describe("distance helpers", () => {
  it("returns zero for the same coordinates", () => {
    expect(calculateDistanceKm({ lat: -23.55, lng: -46.63 }, { lat: -23.55, lng: -46.63 })).toBe(0);
  });

  it("calculates a great-circle distance and formats it in Brazilian Portuguese", () => {
    expect(calculateDistanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.19, 1);
    expect(formatDistance(1.25)).toBe("1,3");
  });
});
