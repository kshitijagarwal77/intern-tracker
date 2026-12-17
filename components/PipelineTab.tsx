"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { computePipelineStats, PIPELINE_STATUSES } from "@/lib/analytics";
import type { ApplicationEntry, ApplicationStatus } from "@/lib/types";

interface Props {
  applications: ApplicationEntry[];
  onAdd: (app: Omit<ApplicationEntry, "id">) => void;
  onMove: (id: number, status: ApplicationStatus) => void;
  onDelete: (id: number) => void;
}

const COLUMN_STYLES: Record<ApplicationStatus, string> = {
  Applied: "border-blue-200 bg-blue-50/60",
  OA: "border-amber-200 bg-amber-50/60",
  Interview: "border-violet-200 bg-violet-50/60",
  Offer: "border-emerald-200 bg-emerald-50/60",
  Rejected: "border-rose-200 bg-rose-50/60",
};

export default function PipelineTab({
  applications,
  onAdd,
  onMove,
  onDelete,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("SWE Intern");
  const [dateApplied, setDateApplied] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("Applied");
  const [link, setLink] = useState("");

  const stats = useMemo(() => computePipelineStats(applications), [applications]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) return;
    onAdd({
      company: company.trim(),
      role: role.trim() || "SWE Intern",
      dateApplied: dateApplied || new Date().toISOString().slice(0, 10),
      status,
      link: link.trim() || undefined,
    });
    setCompany("");
    setLink("");
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Company Pipeline</h1>
          <p className="text-sm text-slate-500">
            {stats.total} applications · {stats.counts.Offer} offers ·{" "}
            {stats.responseRate}% OA/interview conversion
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Application
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={dateApplied}
            onChange={(e) => setDateApplied(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {PIPELINE_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Application
          </button>
        </form>
      )}

      {/* Kanban Board */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {PIPELINE_STATUSES.map((colStatus) => {
          const cards = applications.filter((a) => a.status === colStatus);
          return (
            <div
              key={colStatus}
              className={`rounded-2xl border p-3 ${COLUMN_STYLES[colStatus]}`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {colStatus}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {cards.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">Empty</p>
                ) : (
                  cards.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            {app.company}
                          </div>
                          <div className="text-xs text-slate-500">{app.role}</div>
                        </div>
                        <button
                          onClick={() => onDelete(app.id)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${app.company}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {app.dateApplied && (
                        <div className="mt-1.5 text-[11px] text-slate-400">
                          {app.dateApplied}
                        </div>
                      )}
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {PIPELINE_STATUSES.filter((s) => s !== colStatus).map(
                          (nextStatus) => (
                            <button
                              key={nextStatus}
                              onClick={() => onMove(app.id, nextStatus)}
                              className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100"
                            >
                              → {nextStatus}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
