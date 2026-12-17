import type {
  ApplicationEntry,
  ApplicationStatus,
  ContestEntry,
  DSAProblem,
  WorkspaceState,
} from "./types";

export interface CodeforcesRatingRow {
  contestId: number;
  contestName: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

export function computeDsaStats(problems: DSAProblem[]) {
  const solved = problems.filter((p) => p.status === "Solved");
  const easy = solved.filter((p) => p.difficulty === "Easy").length;
  const medium = solved.filter((p) => p.difficulty === "Medium").length;
  const hard = solved.filter((p) => p.difficulty === "Hard").length;
  const revisit = problems.filter((p) => p.status === "Revisit").length;

  return {
    total: problems.length,
    solvedCount: solved.length,
    easy,
    medium,
    hard,
    revisit,
  };
}

export function computeTopicCounts(problems: DSAProblem[], limit = 8) {
  const counts: Record<string, number> = {};
  for (const problem of problems) {
    counts[problem.topic] = (counts[problem.topic] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([topic, count]) => ({ topic, count }));
}

export function computeContestStats(contests: ContestEntry[]) {
  if (contests.length === 0) {
    return {
      total: 0,
      bestRank: null as number | null,
      latestRating: null as number | null,
      peakRating: null as number | null,
      totalDelta: 0,
    };
  }
  const sortedAsc = [...contests].sort((a, b) => a.date.localeCompare(b.date));
  return {
    total: contests.length,
    bestRank: Math.min(...contests.map((c) => c.rank)),
    latestRating: sortedAsc[sortedAsc.length - 1].newRating,
    peakRating: Math.max(...contests.map((c) => c.newRating)),
    totalDelta: contests.reduce((acc, c) => acc + c.ratingChange, 0),
  };
}

export const PIPELINE_STATUSES: ApplicationStatus[] = [
  "Applied",
  "OA",
  "Interview",
  "Offer",
  "Rejected",
];

export function computePipelineStats(applications: ApplicationEntry[]) {
  const counts: Record<ApplicationStatus, number> = {
    Applied: 0,
    OA: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };
  for (const app of applications) {
    counts[app.status] = (counts[app.status] ?? 0) + 1;
  }
  const total = applications.length;
  const responseRate =
    total > 0
      ? Math.round(
          ((counts.OA + counts.Interview + counts.Offer) / total) * 100
        )
      : 0;
  return { total, counts, responseRate };
}

export function mapCodeforcesContests(
  rows: CodeforcesRatingRow[],
  limit = 20
): ContestEntry[] {
  return rows.slice(-limit).map((row) => {
    const isoDate = new Date(row.ratingUpdateTimeSeconds * 1000)
      .toISOString()
      .slice(0, 10);
    return {
      id: row.contestId,
      name: row.contestName,
      platform: "Codeforces",
      date: isoDate,
      rank: row.rank,
      totalParticipants: 0,
      problemsSolved: 0,
      ratingChange: row.newRating - row.oldRating,
      newRating: row.newRating,
    };
  });
}

export function validateWorkspaceBackup(raw: unknown): raw is WorkspaceState {
  if (!raw || typeof raw !== "object") return false;
  const obj = raw as Record<string, unknown>;
  return (
    Array.isArray(obj.dsaProblems) &&
    Array.isArray(obj.contests) &&
    Array.isArray(obj.applications) &&
    Array.isArray(obj.interviewNotes)
  );
}
