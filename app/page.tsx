"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Code2,
  Download,
  FileText,
  RotateCcw,
  Trophy,
  Upload,
} from "lucide-react";
import ContestsTab from "@/components/ContestsTab";
import DsaTrackerTab from "@/components/DsaTrackerTab";
import NotesTab from "@/components/NotesTab";
import PipelineTab from "@/components/PipelineTab";
import { validateWorkspaceBackup } from "@/lib/analytics";
import { INITIAL_WORKSPACE } from "@/lib/seedData";
import { loadWorkspace, saveWorkspace } from "@/lib/storage";
import type {
  ApplicationStatus,
  ContestEntry,
  WorkspaceState,
} from "@/lib/types";

type ActiveTab = "dsa" | "contests" | "pipeline" | "notes";

export default function HomePage() {
  const [tab, setTab] = useState<ActiveTab>("dsa");
  const [workspace, setWorkspace] = useState<WorkspaceState>(INITIAL_WORKSPACE);
  const [hydrated, setHydrated] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveWorkspace(workspace);
    }
  }, [workspace, hydrated]);

  function nextId(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interntrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportJson(file: File | undefined | null) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!validateWorkspaceBackup(parsed)) {
        setBanner("Invalid InternTrack JSON backup schema.");
        return;
      }
      setWorkspace(parsed);
      setBanner("Workspace restored from JSON backup.");
    } catch {
      setBanner("Could not parse JSON backup file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-sm">
              IT
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                InternTrack
              </span>
              <span className="ml-2 hidden rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">
                Next.js · TypeScript · Recharts
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: "dsa", label: "DSA Tracker", icon: Code2 },
                { id: "contests", label: "Contests", icon: Trophy },
                { id: "pipeline", label: "Pipeline", icon: Briefcase },
                { id: "notes", label: "Notes", icon: FileText },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  tab === id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>

          {/* Persistence & Data Controls */}
          <div className="flex items-center gap-1.5">
            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => handleImportJson(e.target.files?.[0])}
            />
            <button
              onClick={handleExportJson}
              title="Export workspace JSON"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              onClick={() => importRef.current?.click()}
              title="Import workspace JSON"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <button
              onClick={() => {
                setWorkspace(INITIAL_WORKSPACE);
                setBanner("Reset to sample prep dataset.");
              }}
              title="Reset sample data"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {banner && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
            <span>{banner}</span>
            <button
              onClick={() => setBanner(null)}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {tab === "dsa" && (
          <DsaTrackerTab
            problems={workspace.dsaProblems}
            onAdd={(item) =>
              setWorkspace((prev) => ({
                ...prev,
                dsaProblems: [{ id: nextId(), ...item }, ...prev.dsaProblems],
              }))
            }
            onToggleStatus={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                dsaProblems: prev.dsaProblems.map((p) =>
                  p.id === id
                    ? { ...p, status: p.status === "Solved" ? "Revisit" : "Solved" }
                    : p
                ),
              }))
            }
            onDelete={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
              }))
            }
          />
        )}

        {tab === "contests" && (
          <ContestsTab
            contests={workspace.contests}
            codeforcesHandle={workspace.codeforcesHandle}
            onAdd={(entry) =>
              setWorkspace((prev) => ({
                ...prev,
                contests: [{ id: nextId(), ...entry }, ...prev.contests],
              }))
            }
            onDelete={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                contests: prev.contests.filter((c) => c.id !== id),
              }))
            }
            onSyncCodeforces={(handle, synced: ContestEntry[]) =>
              setWorkspace((prev) => ({
                ...prev,
                codeforcesHandle: handle,
                contests: [
                  ...synced,
                  ...prev.contests.filter((c) => c.platform !== "Codeforces"),
                ],
              }))
            }
          />
        )}

        {tab === "pipeline" && (
          <PipelineTab
            applications={workspace.applications}
            onAdd={(app) =>
              setWorkspace((prev) => ({
                ...prev,
                applications: [{ id: nextId(), ...app }, ...prev.applications],
              }))
            }
            onMove={(id, status: ApplicationStatus) =>
              setWorkspace((prev) => ({
                ...prev,
                applications: prev.applications.map((a) =>
                  a.id === id ? { ...a, status } : a
                ),
              }))
            }
            onDelete={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                applications: prev.applications.filter((a) => a.id !== id),
              }))
            }
          />
        )}

        {tab === "notes" && (
          <NotesTab
            notes={workspace.interviewNotes}
            onAdd={(note) =>
              setWorkspace((prev) => ({
                ...prev,
                interviewNotes: [
                  { id: nextId(), ...note },
                  ...prev.interviewNotes,
                ],
              }))
            }
            onDelete={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                interviewNotes: prev.interviewNotes.filter((n) => n.id !== id),
              }))
            }
          />
        )}
      </main>
    </div>
  );
}
