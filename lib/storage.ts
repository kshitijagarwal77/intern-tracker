import { validateWorkspaceBackup } from "./analytics";
import { INITIAL_WORKSPACE } from "./seedData";
import type { WorkspaceState } from "./types";

const STORAGE_KEY = "interntrack.workspace.v2";

export function loadWorkspace(): WorkspaceState {
  if (typeof window === "undefined") {
    return INITIAL_WORKSPACE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE;
    const parsed: unknown = JSON.parse(raw);
    if (!validateWorkspaceBackup(parsed)) {
      return INITIAL_WORKSPACE;
    }
    return {
      version: 2,
      codeforcesHandle:
        typeof parsed.codeforcesHandle === "string"
          ? parsed.codeforcesHandle
          : "",
      dsaProblems: parsed.dsaProblems,
      contests: parsed.contests,
      applications: parsed.applications,
      interviewNotes: parsed.interviewNotes,
    };
  } catch {
    return INITIAL_WORKSPACE;
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browsing contexts
  }
}
