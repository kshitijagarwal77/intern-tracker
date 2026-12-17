"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { computeDsaStats, computeTopicCounts } from "@/lib/analytics";
import type { Difficulty, DSAProblem, ProblemStatus } from "@/lib/types";

interface Props {
  problems: DSAProblem[];
  onAdd: (problem: Omit<DSAProblem, "id">) => void;
  onToggleStatus: (id: number) => void;
  onDelete: (id: number) => void;
}

const DIFF_COLORS: Record<Difficulty, string> = {
  Easy: "#16a34a",
  Medium: "#d97706",
  Hard: "#dc2626",
};

const TOPICS = [
  "Array",
  "String",
  "LinkedList",
  "Stack",
  "Queue",
  "Tree",
  "Graph",
  "DP",
  "Greedy",
  "Binary Search",
  "Backtracking",
  "Heap",
];

export default function DsaTrackerTab({
  problems,
  onAdd,
  onToggleStatus,
  onDelete,
}: Props) {
  const [diffFilter, setDiffFilter] = useState<"All" | Difficulty>("All");
  const [topicFilter, setTopicFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("LeetCode");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [topic, setTopic] = useState("Array");
  const [status, setStatus] = useState<ProblemStatus>("Solved");
  const [link, setLink] = useState("");

  const stats = useMemo(() => computeDsaStats(problems), [problems]);
  const topicData = useMemo(() => computeTopicCounts(problems, 8), [problems]);
  const donutData = useMemo(
    () => [
      { name: "Easy", value: stats.easy, color: DIFF_COLORS.Easy },
      { name: "Medium", value: stats.medium, color: DIFF_COLORS.Medium },
      { name: "Hard", value: stats.hard, color: DIFF_COLORS.Hard },
    ],
    [stats]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return problems.filter((p) => {
      if (diffFilter !== "All" && p.difficulty !== diffFilter) return false;
      if (topicFilter !== "All" && p.topic !== topicFilter) return false;
      if (q && !p.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [problems, diffFilter, topicFilter, searchTerm]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      platform,
      difficulty,
      topic,
      status,
      link: link.trim() || undefined,
    });
    setTitle("");
    setLink("");
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">DSA Tracker</h1>
          <p className="text-sm text-slate-500">
            {stats.solvedCount} solved · {stats.total} total · {stats.revisit} to revisit
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Problem
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Problem title (e.g., LRU Cache)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>LeetCode</option>
            <option>Codeforces</option>
            <option>CodeChef</option>
            <option>GeeksforGeeks</option>
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProblemStatus)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Solved</option>
            <option>Revisit</option>
          </select>
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Problem URL (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 lg:col-span-4"
          />
          <div className="flex items-center justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Total", val: stats.total, color: "text-slate-900" },
          { label: "Easy", val: stats.easy, color: "text-emerald-600" },
          { label: "Medium", val: stats.medium, color: "text-amber-600" },
          { label: "Hard", val: stats.hard, color: "text-rose-600" },
          { label: "Revisit", val: stats.revisit, color: "text-violet-600" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="text-xs font-medium text-slate-500">{card.label}</div>
            <div className={`mt-1 text-2xl font-bold ${card.color}`}>{card.val}</div>
          </div>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Solved by Difficulty
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Top Practiced Topics
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicData}>
                <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table + Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDiffFilter(d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  diffFilter === d
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter title..."
                className="rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="All">All Topics</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Problem</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No matching problems.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {p.link ? (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-blue-600 hover:underline"
                        >
                          {p.title}
                        </a>
                      ) : (
                        p.title
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.platform}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.difficulty === "Easy"
                            ? "bg-emerald-50 text-emerald-700"
                            : p.difficulty === "Medium"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.topic}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onToggleStatus(p.id)}
                        title="Click to toggle status"
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.status === "Solved"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-violet-50 text-violet-700"
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => onDelete(p.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
