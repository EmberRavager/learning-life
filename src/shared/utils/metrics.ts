
export interface RankingMetrics {
  hits: number;
  precision: number;
  recall: number;
  reciprocalRank: number;
  firstRelevantRank: number | null;
}

export function calculateRankingMetrics(
  order: number[],
  k: number,
  relevantIds: number[]
): RankingMetrics {
  const safeK = Math.max(1, Math.min(k, order.length));
  const top = order.slice(0, safeK);
  const relevant = new Set(relevantIds);
  const hits = top.filter((id) => relevant.has(id)).length;
  const firstIndex = top.findIndex((id) => relevant.has(id));
  const firstRelevantRank = firstIndex < 0 ? null : firstIndex + 1;

  return {
    hits,
    precision: hits / safeK,
    recall: relevantIds.length ? hits / relevantIds.length : 0,
    reciprocalRank: firstRelevantRank ? 1 / firstRelevantRank : 0,
    firstRelevantRank
  };
}
