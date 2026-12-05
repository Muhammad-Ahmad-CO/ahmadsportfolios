/* ------------------------------------------------------------------ */
/* OS Dock Popup — Windows 95/98.                                      */
/* Retro grey desktop, Start button + Start menu, taskbar with a live  */
/* clock. Apps: My Computer (About Ahmed), Notepad, a working          */
/* Minesweeper, Media Player (his 7 songs), Documents (certificates +  */
/* internship letters). Pure CSS bevels — no images.                   */
/* ------------------------------------------------------------------ */

import { useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  FileText,
  Folder,
  Gamepad2,
  Monitor,
  Music,
  Power,
  User,
} from "lucide-react";
import { formatTime, useClock, AboutAhmedView, CertificatesView } from "./os-window";
import { OsMusicPlayer } from "./os-player";

type App = "about" | "notepad" | "minesweeper" | "music" | "docs" | null;

const ICONS: { id: App; label: string; icon: React.ReactNode }[] = [
  { id: "about", label: "My Computer", icon: <Monitor className="h-7 w-7 text-sky-800" /> },
  { id: "notepad", label: "Notepad", icon: <FileText className="h-7 w-7 text-sky-800" /> },
  { id: "minesweeper", label: "Minesweeper", icon: <Gamepad2 className="h-7 w-7 text-sky-800" /> },
  { id: "music", label: "Media Player", icon: <Music className="h-7 w-7 text-sky-800" /> },
  { id: "docs", label: "My Documents", icon: <Folder className="h-7 w-7 text-amber-600" /> },
];

/* --------------------------- minesweeper --------------------------- */

const MS_SIZE = 9;
const MS_MINES = 10;

type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };

function buildBoard(): Cell[] {
  const cells: Cell[] = Array.from({ length: MS_SIZE * MS_SIZE }, () => ({
    mine: false,
    open: false,
    flag: false,
    n: 0,
  }));
  let placed = 0;
  while (placed < MS_MINES) {
    const i = Math.floor(Math.random() * cells.length);
    if (!cells[i].mine) {
      cells[i].mine = true;
      placed++;
    }
  }
  const nb = (i: number) => {
    const x = i % MS_SIZE;
    const y = Math.floor(i / MS_SIZE);
    const out: number[] = [];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < MS_SIZE && ny >= 0 && ny < MS_SIZE) out.push(ny * MS_SIZE + nx);
      }
    return out;
  };
  cells.forEach((c, i) => {
    c.n = nb(i).filter((j) => cells[j].mine).length;
  });
  return cells;
}

function Minesweeper() {
  const [cells, setCells] = useState<Cell[]>(() => buildBoard());
  const [over, setOver] = useState<"won" | "lost" | null>(null);

  const reveal = (i: number) => {
    if (over) return;
    setCells((prev) => {
      const next = prev.map((c) => ({ ...c }));
      const flood = (j: number) => {
        const c = next[j];
        if (c.open || c.flag) return;
        c.open = true;
        if (c.n === 0 && !c.mine) {
          const x = j % MS_SIZE;
          const y = Math.floor(j / MS_SIZE);
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < MS_SIZE && ny >= 0 && ny < MS_SIZE) flood(ny * MS_SIZE + nx);
            }
        }
      };
      if (next[i].mine) {
        next.forEach((c) => {
          if (c.mine) c.open = true;
        });
        setOver("lost");
        return next;
      }
      flood(i);
      if (next.every((c) => c.mine || c.open)) setOver("won");
      return next;
    });
  };

  const flags = useMemo(() => cells.filter((c) => c.flag).length, [cells]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="rounded border border-neutral-400 bg-black px-2 py-0.5 font-mono text-sm text-red-500">
          {String(MS_MINES - flags).padStart(3, "0")}
        </span>
        <button
          type="button"
          onClick={() => {
            setCells(buildBoard());
            setOver(null);
          }}
          className="os95-btn px-2 py-0.5 text-sm"
          aria-label="New game"
        >
          {over === "lost" ? ":(" : over === "won" ? ":D" : ":)"}
        </button>
        <span className="text-xs font-bold">{over === "lost" ? "Boom!" : over === "won" ? "You win!" : "Good luck"}</span>
      </div>
      <div className="grid w-max grid-cols-9 gap-0 border-2 border-neutral-500 bg-neutral-300 p-0.5" role="grid" aria-label="Minesweeper board">
        {cells.map((c, i) => (
          <button
            key={i}
            type="button"
            aria-label={c.open ? (c.mine ? "Mine" : `${c.n || "empty"}`) : "Covered cell"}
            onClick={() => reveal(i)}
            onContextMenu={(e) => {
              e.preventDefault();
              if (over || c.open) return;
              setCells((prev) => prev.map((cell, j) => (j === i ? { ...cell, flag: !cell.flag } : cell)));
            }}
            className={`flex h-7 w-7 items-center justify-center border text-sm font-bold ${
              c.open
                ? "border-neutral-400 bg-neutral-200 text-neutral-800"
                : "os95-cell"
            }`}
          >
            {c.open ? (c.mine ? "✹" : c.n > 0 ? c.n : "") : c.flag ? "⚑" : ""}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-neutral-600">Click to reveal · right-click to flag · 10 mines</p>
    </div>
  );
}

/* ------------------------------ win95 ------------------------------ */

export function Win95Desktop() {
  const [app, setApp] = useState<App>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [off, setOff] = useState(false);
  const now = useClock();

  const openApp = (a: App) => {
    setApp(a);
    setMenuOpen(false);
  };

  return (
    <div className="os95 relative flex h-full flex-col" onClick={() => setMenuOpen(false)}>
      {/* Desktop */}
      <div className="relative min-h-0 flex-1 p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap gap-1">
          {ICONS.map((ic) => (
            <button
              key={ic.id}
              type="button"
              onClick={() => openApp(ic.id)}
              className={`flex w-[76px] flex-col items-center gap-1 rounded-sm p-1.5 text-center ${
                app === ic.id ? "bg-sky-800/25 outline outline-1 outline-dotted outline-white" : ""
              }`}
            >
              {ic.icon}
              <span className="text-[11px] leading-tight text-white [text-shadow:1px_1px_1px_rgba(0,0,0,0.7)]">{ic.label}</span>
            </button>
          ))}
        </div>

        {/* App window */}
        {app ? (
          <div className="os95-window absolute left-3 right-3 top-3 max-h-[calc(100%-12px)] overflow-auto sm:left-24 sm:right-6">
            <div className="os95-titlebar">
              <span className="truncate text-xs font-bold text-white">
                {app === "about" ? "My Computer — About Ahmed" : app === "notepad" ? "Notepad — about.txt" : app === "minesweeper" ? "Minesweeper" : app === "music" ? "Media Player" : "My Documents"}
              </span>
              <button type="button" aria-label="Close app" onClick={() => setApp(null)} className="os95-close">
                ✕
              </button>
            </div>
            <div className="bg-white p-3 text-neutral-900">
              {app === "about" ? (
                <AboutAhmedView />
              ) : app === "notepad" ? (
                <div className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed">
                  {`About Ahmed
===========
Muhammad Ahmed
AI-Assisted Web Developer & Product Builder

Software Engineering student,
Sindh Agriculture University, Tandojam.
CGPA 3.79 — 10+ products shipped.

Portfolio: ahmadsportfolios.vercel.app
GitHub: Muhammad-Ahmad-CO
Instagram: @ahmadkaimkhanii`}
                </div>
              ) : app === "minesweeper" ? (
                <Minesweeper />
              ) : app === "music" ? (
                <OsMusicPlayer showStreams={false} />
              ) : (
                <CertificatesView />
              )}
            </div>
          </div>
        ) : null}

        {/* Shut-down screen */}
        {off ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#f60] text-center">
            <p className="text-lg font-bold text-white">It is now safe to turn off your computer.</p>
            <button type="button" onClick={() => setOff(false)} className="os95-btn mt-4 px-4 py-2 text-sm font-bold">
              Turn back on
            </button>
          </div>
        ) : null}
      </div>

      {/* Start menu */}
      {menuOpen ? (
        <div className="os95-menu absolute bottom-11 left-1 z-20 w-56" onClick={(e) => e.stopPropagation()}>
          <div className="flex">
            <div className="flex w-7 shrink-0 items-end justify-center bg-gradient-to-t from-sky-900 to-sky-700 pb-2">
              <span className="rotate-180 text-sm font-black text-white [writing-mode:vertical-rl]">Windows 95</span>
            </div>
            <div className="flex-1 py-1">
              {[
                { label: "Programs", icon: <Folder className="h-4 w-4" />, run: () => openApp("notepad") },
                { label: "Documents", icon: <FileText className="h-4 w-4" />, run: () => openApp("docs") },
                { label: "My Computer", icon: <Monitor className="h-4 w-4" />, run: () => openApp("about") },
                { label: "Minesweeper", icon: <Gamepad2 className="h-4 w-4" />, run: () => openApp("minesweeper") },
                { label: "Media Player", icon: <Music className="h-4 w-4" />, run: () => openApp("music") },
                { label: "Certificates", icon: <Award className="h-4 w-4" />, run: () => openApp("docs") },
                { label: "Internship Letters", icon: <Briefcase className="h-4 w-4" />, run: () => openApp("docs") },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.run} className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] hover:bg-sky-800 hover:text-white">
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <div className="mx-2 my-1 border-t border-neutral-400" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setOff(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] hover:bg-sky-800 hover:text-white"
              >
                <Power className="h-4 w-4" /> Shut Down…
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Taskbar */}
      <div className="os95-taskbar relative z-10 flex shrink-0 items-center gap-2 px-1 py-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          className={`os95-btn flex items-center gap-1.5 px-2.5 py-1 text-[13px] font-bold ${menuOpen ? "os95-btn-pressed" : ""}`}
          aria-expanded={menuOpen}
        >
          <span className="grid h-4 w-4 grid-cols-2">
            <span className="bg-red-500" />
            <span className="bg-green-500" />
            <span className="bg-blue-500" />
            <span className="bg-yellow-400" />
          </span>
          Start
        </button>
        <span className="hidden text-xs text-neutral-700 sm:block">
          {app ? `Running: ${ICONS.find((i) => i.id === app)?.label ?? ""}` : "Ready"}
        </span>
        <span className="ml-auto flex items-center gap-1.5 border border-neutral-400 bg-neutral-200 px-2 py-1 text-xs">
          <User className="h-3.5 w-3.5 text-neutral-600" />
          {formatTime(now)}
        </span>
      </div>
    </div>
  );
}
