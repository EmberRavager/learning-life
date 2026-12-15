
import { describe, expect, it } from "vitest";
import { calculateRankingMetrics } from "../src/shared/utils/metrics";

describe("ranking metrics", () => {
  it("calculates precision, recall and reciprocal rank", () => {
    const result = calculateRankingMetrics([0, 1, 2, 3, 4], 3, [1, 3]);
    expect(result.hits).toBe(1);
    expect(result.precision).toBeCloseTo(1 / 3);
    expect(result.recall).toBeCloseTo(1 / 2);
    expect(result.reciprocalRank).toBeCloseTo(1 / 2);
  });

  it("returns zero reciprocal rank when no relevant item is retrieved", () => {
    const result = calculateRankingMetrics([0, 2, 4, 1, 3], 2, [1, 3]);
    expect(result.reciprocalRank).toBe(0);
    expect(result.recall).toBe(0);
  });
});
