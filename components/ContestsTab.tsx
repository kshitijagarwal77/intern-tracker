"use client";

import React, { useMemo, useState } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  computeContestStats,
  mapCodeforcesContests,
  type CodeforcesRatingRow,
} from "@/lib/analytics";
import type { ContestEntry } from "@/lib/types";

interface Props {
  contests: ContestEntry[];
  codeforcesHandle: string;
  onAdd: (contest: Omit<ContestEntry, "id">) => void;
  onDelete: (id: number) => void;
  onSyncCodeforces: (handle: string, synced: ContestEntry[]) => void;
}

export default function ContestsTab({
  contests,
  codeforcesHandle,
  onAdd,
  onDelete,
  onSyncCodeforces,
}: Props) {
  const [handleInput, setHandleInput] = useState(codeforcesHandle);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("Codeforces");
  const [date, setDate] = useState("");
  const [rank, setRank] = useState("");
  const [solved, setSolved] = useState("");
  const [delta, setDelta] = useState("");
  const [rating, setRating] = useState("");

  const stats = useMemo(() => computeContestStats(contests), [contests]);
  const chartData = useMemo(
    () => [...contests].sort((a, b) => a.date.localeCompare(b.date)),
    [contests]
  );

  async function handleCodeforcesSync(e: React.FormEvent) {
    e.preventDefault();
    const handle = handleInput.trim();
    if (!handle) return;
    setSyncing(true);
    setSyncMsg(null);
    setSyncError(null);
    try {
      const res = await fetch(
        `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(
          handle
        )}`
      );
      const data = (await res.json()) as {
        status: string;
        comment?: string;
        result?: CodeforcesRatingRow[];
      };
      if (!res.ok || data.status !== "OK" || !Array.isArray(data.result)) {
        throw new Error(data.comment || "Failed to fetch Codeforces handle");
      }
      const mapped = mapCodeforcesContests(data.result, 25);
      if (mapped.length === 0) {
        throw new Error(`No rated Codeforces contests found for "${handle}".`);
      }
      onSyncCodeforces(handle, mapped);
      setSyncMsg(
        `Synced ${mapped.length} rated Codeforces contests for "${handle}".`
      );
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "Codeforces API sync failed"
      );
    } finally {
      setSyncing(false);
    }
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      platform,
      date: date || new Date().toISOString().slice(0, 10),
      rank: Number(rank) || 0,
      totalParticipants: 0,
      problemsSolved: Number(solved) || 0,
      ratingChange: Number(delta) || 0,
      newRating: Number(rating) || 0,
    });
    setName("");
    setRank("");
    setSolved("");
    setDelta("");
    setRating("");
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Contest Logger</h1>
          <p className="text-sm text-slate-500">
            {stats.total} contests ·{" "}
            {stats.totalDelta >= 0 ? `+${stats.totalDelta}` : stats.totalDelta}{" "}
            cumulative rating delta
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Log Contest
        </button>
      </div>

      {/* Live Codeforces REST API Sync */}
      <form
        onSubmit={handleCodeforcesSync}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/60 p-4"
      >
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Live Codeforces Rating Sync
          </div>
          <p className="text-xs text-slate-600">
            Imports real contest rating history via public{" "}
            <code className="rounded bg-white px-1 py-0.5 text-[11px]">
              codeforces.com/api/user.rating
            </code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={handleInput}
            onChange={(e) => setHandleInput(e.target.value)}
            placeholder="Codeforces handle (e.g., tourist)"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={syncing || !handleInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing..." : "Sync Handle"}
          </button>
        </div>
      </form>

      {syncMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {syncMsg}
        </div>
      )}
      {syncError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
          {syncError}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contest name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Codeforces</option>
            <option>LeetCode</option>
            <option>CodeChef</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={rank}
            onChange={(e) => setRank(e.target.value)}
            placeholder="Rank"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={solved}
            onChange={(e) => setSolved(e.target.value)}
            placeholder="Problems solved"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            placeholder="Rating delta (e.g., +45)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder="New rating"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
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
              Save
            </button>
          </div>
        </form>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Contests", val: stats.total },
          { label: "Latest Rating", val: stats.latestRating ?? "—" },
          { label: "Peak Rating", val: stats.peakRating ?? "—" },
          {
            label: "Best Rank",
            val: stats.bestRank !== null ? `#${stats.bestRank}` : "—",
          },
          {
            label: "Net Δ Rating",
            val:
              stats.totalDelta >= 0
                ? `+${stats.totalDelta}`
                : `${stats.totalDelta}`,
          },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="text-xs font-medium text-slate-500">{c.label}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{c.val}</div>
          </div>
        ))}
      </div>

      {/* Recharts AreaChart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Rating Progression
        </h2>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="newRating"
                stroke="#2563eb"
                fill="#dbeafe"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Contest History Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Contest</th>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Δ Rating</th>
              <th className="px-4 py-3">New Rating</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...chartData].reverse().map((c) => (
              <tr key={`${c.platform}-${c.id}-${c.date}`} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.platform}</td>
                <td className="px-4 py-3 text-slate-600">{c.date}</td>
                <td className="px-4 py-3 font-semibold">#{c.rank}</td>
                <td
                  className={`px-4 py-3 font-semibold ${
                    c.ratingChange >= 0 ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {c.ratingChange >= 0 ? `+${c.ratingChange}` : c.ratingChange}
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">{c.newRating}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => onDelete(c.id)}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
