export type Difficulty = "Easy" | "Medium" | "Hard";
export type ProblemStatus = "Solved" | "Revisit";
export type Platform = "LeetCode" | "Codeforces" | "CodeChef" | "GeeksforGeeks";

export interface DSAProblem {
  id: number;
  title: string;
  platform: Platform | string;
  difficulty: Difficulty;
  topic: string;
  status: ProblemStatus;
  link?: string;
}

export interface ContestEntry {
  id: number;
  name: string;
  platform: "Codeforces" | "CodeChef" | "LeetCode" | string;
  date: string;
  rank: number;
  totalParticipants: number;
  problemsSolved: number;
  ratingChange: number;
  newRating: number;
}

export type ApplicationStatus =
  | "Applied"
  | "OA"
  | "Interview"
  | "Offer"
  | "Rejected";

export interface ApplicationEntry {
  id: number;
  company: string;
  role: string;
  dateApplied: string;
  status: ApplicationStatus;
  link?: string;
}

export type NoteOutcome = "Cleared" | "Pending" | "Rejected";

export interface InterviewNote {
  id: number;
  company: string;
  round: string;
  date: string;
  outcome: NoteOutcome;
  notes: string;
}

export interface WorkspaceState {
  version: number;
  codeforcesHandle: string;
  dsaProblems: DSAProblem[];
  contests: ContestEntry[];
  applications: ApplicationEntry[];
  interviewNotes: InterviewNote[];
}
