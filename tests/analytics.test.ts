import { describe, expect, it } from "vitest";
import {
  computeContestStats,
  computeDsaStats,
  computePipelineStats,
  computeTopicCounts,
  mapCodeforcesContests,
  validateWorkspaceBackup,
} from "../lib/analytics";
import { INITIAL_WORKSPACE } from "../lib/seedData";

describe("InternTrack analytics and schema helpers", () => {
  it("computes DSA stats and sorted topic counts accurately", () => {
    const stats = computeDsaStats(INITIAL_WORKSPACE.dsaProblems);
    expect(stats.total).toBe(20);
    expect(stats.solvedCount).toBe(16);
    expect(stats.revisit).toBe(4);
    expect(stats.easy + stats.medium + stats.hard).toBe(stats.solvedCount);

    const topics = computeTopicCounts(INITIAL_WORKSPACE.dsaProblems, 3);
    expect(topics).toHaveLength(3);
    expect(topics[0].topic).toBe("DP");
    expect(topics[0].count).toBe(4);
  });

  it("computes contest progression stats", () => {
    const stats = computeContestStats(INITIAL_WORKSPACE.contests);
    expect(stats.total).toBe(8);
    expect(stats.bestRank).toBe(870);
    expect(stats.latestRating).toBe(1485);
    expect(stats.peakRating).toBe(1485);
    expect(stats.totalDelta).toBe(385);
  });

  it("computes application pipeline status breakdown and response rate", () => {
    const pipe = computePipelineStats(INITIAL_WORKSPACE.applications);
    expect(pipe.total).toBe(10);
    expect(pipe.counts.Offer).toBe(2);
    expect(pipe.counts.Interview).toBe(2);
    expect(pipe.counts.OA).toBe(2);
    expect(pipe.responseRate).toBe(60);
  });

  it("maps Codeforces rating API rows into ContestEntry records", () => {
    const mapped = mapCodeforcesContests([
      {
        contestId: 1950,
        contestName: "Codeforces Round 937 (Div. 4)",
        rank: 412,
        ratingUpdateTimeSeconds: 1711641600,
        oldRating: 1320,
        newRating: 1415,
      },
    ]);
    expect(mapped).toHaveLength(1);
    expect(mapped[0].platform).toBe("Codeforces");
    expect(mapped[0].ratingChange).toBe(95);
    expect(mapped[0].date).toBe("2024-03-28");
  });

  it("validates workspace backup payloads", () => {
    expect(validateWorkspaceBackup(INITIAL_WORKSPACE)).toBe(true);
    expect(validateWorkspaceBackup({ dsaProblems: [] })).toBe(false);
    expect(validateWorkspaceBackup(null)).toBe(false);
  });
});
