"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Search, Trash2 } from "lucide-react";
import type { InterviewNote, NoteOutcome } from "@/lib/types";

interface Props {
  notes: InterviewNote[];
  onAdd: (note: Omit<InterviewNote, "id">) => void;
  onDelete: (id: number) => void;
}

export default function NotesTab({ notes, onAdd, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [showForm, setShowForm] = useState(false);

  const [company, setCompany] = useState("");
  const [round, setRound] = useState("DSA");
  const [date, setDate] = useState("");
  const [outcome, setOutcome] = useState<NoteOutcome>("Cleared");
  const [body, setBody] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter(
      (n) =>
        !q ||
        n.company.toLowerCase().includes(q) ||
        n.notes.toLowerCase().includes(q) ||
        n.round.toLowerCase().includes(q)
    );
  }, [notes, search]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) return;
    onAdd({
      company: company.trim(),
      round,
      date: date || new Date().toISOString().slice(0, 10),
      outcome,
      notes: body.trim(),
    });
    setCompany("");
    setBody("");
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Interview Notes</h1>
          <p className="text-sm text-slate-500">
            {notes.length} entries ·{" "}
            {notes.filter((n) => n.outcome === "Cleared").length} cleared
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or topic..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Note
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={round}
            onChange={(e) => setRound(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>DSA</option>
            <option>Technical</option>
            <option>System Design</option>
            <option>HR</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={outcome}
            onChange={(e) => setOutcome(e.target.value as NoteOutcome)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Cleared</option>
            <option>Pending</option>
            <option>Rejected</option>
          </select>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Questions asked, edge cases, and takeaways..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-4"
          />
          <div className="flex justify-end gap-2 sm:col-span-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
            >
              Save Note
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
            No matching interview notes.
          </div>
        ) : (
          filtered.map((n) => {
            const isOpen = !!expandedIds[n.id];
            return (
              <div
                key={n.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div
                  onClick={() =>
                    setExpandedIds((prev) => ({ ...prev, [n.id]: !isOpen }))
                  }
                  className="flex cursor-pointer items-center justify-between px-5 py-4 hover:bg-slate-50/70"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{n.company}</div>
                    <div className="text-xs text-slate-500">
                      {n.round} Round · {n.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        n.outcome === "Cleared"
                          ? "bg-emerald-50 text-emerald-700"
                          : n.outcome === "Pending"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {n.outcome}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(n.id);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${n.company} note`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </div>
                {isOpen && (
                  <pre className="whitespace-pre-wrap border-t border-slate-100 bg-slate-50/70 px-5 py-4 font-sans text-sm leading-relaxed text-slate-700">
                    {n.notes || "No notes added."}
                  </pre>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
