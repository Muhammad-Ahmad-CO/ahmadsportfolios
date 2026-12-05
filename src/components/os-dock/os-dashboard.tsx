/* ------------------------------------------------------------------ */
/* OS Dock Popup — Dashboard (GitHub stats).                           */
/* REAL numbers only: 40 repos, 539 commits, 38 stars, monthly bars   */
/* Sep 50 / Oct 163 / Nov 304. The heatmap is the portfolio's own     */
/* live GitHub contributions feed (same server function as the         */
/* homepage calendar) — while loading it shows nothing, and on         */
/* failure it shows only the profile link, never placeholder squares.  */
/* ------------------------------------------------------------------ */

import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Github, GitCommitHorizontal, Star } from "lucide-react";
import { getContributions, type ContributionDay, type ContributionsData } from "@/lib/contributions.functions";
import { GITHUB_STATS, TOP_REPOS } from "./os-data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function formatDate(iso: string) {
  const d = utcDate(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function buildWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
  const sorted = [...days].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const offset = utcDate(sorted[0].date).getUTCDay();
  const slots: (ContributionDay | null)[] = [...Array<null>(offset).fill(null), ...sorted];
  while (slots.length % 7 !== 0) slots.push(null);
  const weeks: (ContributionDay | null)[][] = [];
  for (let i = 0; i < slots.length; i += 7) weeks.push(slots.slice(i, i + 7));
  return weeks;
}

const LEVEL_BG: Record<number, string> = {
  0: "bg-white/10",
  1: "bg-emerald-900",
  2: "bg-emerald-700",
  3: "bg-emerald-500",
  4: "bg-emerald-300",
};

export function DashboardDesktop() {
  const [status, setStatus] = useState<
    { state: "loading" } | { state: "ready"; data: ContributionsData } | { state: "error" }
  >({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    getContributions({ data: {} })
      .then((result) => {
        if (cancelled) return;
        setStatus(result.data ? { state: "ready", data: result.data } : { state: "error" });
      })
      .catch(() => {
        if (!cancelled) setStatus({ state: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const maxMonth = Math.max(...GITHUB_STATS.monthly.map((m) => m.commits));
  const weeks = status.state === "ready" ? buildWeeks(status.data.days) : [];

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-neutral-200">
      <div className="min-h-0 flex-1 overflow-auto p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Muhammad Ahmed — GitHub</h3>
            <p className="text-xs text-neutral-400">Live dashboard · real numbers only</p>
          </div>
          <a
            href={GITHUB_STATS.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Github className="h-4 w-4" /> View on GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Stat cards */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: "Repositories", value: GITHUB_STATS.repos },
            { label: "Commits", value: GITHUB_STATS.commits },
            { label: "Stars", value: GITHUB_STATS.stars, icon: <Star className="h-4 w-4 text-amber-400" /> },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-neutral-400">
                {s.icon}
                {s.label}
              </p>
              <p className="mt-1 text-2xl font-black text-white sm:text-3xl">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Monthly bars */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Commits by month</p>
          <div className="mt-3 flex items-end gap-3 sm:gap-6">
            {GITHUB_STATS.monthly.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-sm font-bold text-white">{m.commits}</span>
                <div
                  className="w-full max-w-16 rounded-t bg-gradient-to-t from-sky-600 to-cyan-400"
                  style={{ height: `${Math.max(14, (m.commits / maxMonth) * 90)}px` }}
                />
                <span className="text-xs text-neutral-400">{m.month}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-neutral-500">Sep 50 · Oct 163 · Nov 304 — from the real commit history.</p>
        </div>

        {/* Real heatmap */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Contribution calendar</p>
          {status.state === "loading" ? (
            <p className="mt-2 text-xs text-neutral-500">Loading real GitHub activity…</p>
          ) : status.state === "error" ? (
            <p className="mt-2 text-xs text-neutral-400">
              GitHub activity could not be loaded.{" "}
              <a href={GITHUB_STATS.profileUrl} target="_blank" rel="noopener noreferrer" className="underline">
                View Muhammad Ahmed on GitHub
              </a>
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-white">
                <strong>{status.data.total.toLocaleString("en-US")}</strong> contributions in the last year
              </p>
              <div className="mt-2 overflow-x-auto pb-1">
                <div className="flex gap-[3px]" style={{ "--cw": weeks.length } as CSSProperties}>
                  {weeks.map((week, wi) => (
                    <div key={wi} className="flex flex-col gap-[3px]">
                      {week.map((day, di) =>
                        day ? (
                          <span key={day.date} title={formatDate(day.date)} className={`h-2.5 w-2.5 rounded-[2px] ${LEVEL_BG[day.level]}`} />
                        ) : (
                          <span key={`pad-${di}`} className="h-2.5 w-2.5" />
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">
                {formatDate(status.data.days[0].date)} → {formatDate(status.data.days[status.data.days.length - 1].date)} · live from github.com
              </p>
            </>
          )}
        </div>

        {/* Top repos */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Top repositories</p>
          <ul className="mt-2 divide-y divide-white/5">
            {TOP_REPOS.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-1.5 hover:text-white">
                  <Github className="h-4 w-4 shrink-0 text-neutral-400" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{r.name}</span>
                    <span className="block truncate text-xs text-neutral-400">{r.kind}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent activity — only commits verified in the repo history */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-neutral-400">
            <GitCommitHorizontal className="h-4 w-4" /> Recent activity
          </p>
          <ul className="mt-2 space-y-2 text-sm">
            <li>
              <p className="font-mono text-xs text-emerald-400">b603d07 · ahmadsportfolios</p>
              <p className="text-neutral-300">Replace Maison Home Store with DRAKON at 08</p>
              <p className="text-[11px] text-neutral-500">5 Dec 2026 · HEAD</p>
            </li>
            <li>
              <p className="font-mono text-xs text-emerald-400">0fa70fe · dev-room</p>
              <p className="text-neutral-300">Dev room — model trim: 146 to 28 GLBs, 75% fewer bytes</p>
              <p className="text-[11px] text-neutral-500">5 Dec 2026</p>
            </li>
            <li>
              <p className="font-mono text-xs text-emerald-400">f506194 · dev-room</p>
              <p className="text-neutral-300">Dev room — Lite mode: quality switch, staged loading, FPS auto-fallback</p>
              <p className="text-[11px] text-neutral-500">4 Dec 2026</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
