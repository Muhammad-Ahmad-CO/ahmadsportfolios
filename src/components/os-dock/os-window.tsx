/* ------------------------------------------------------------------ */
/* OS Dock Popup — shared window shell.                                */
/*                                                                     */
/* OsWindow is a draggable desktop window: drag by its title bar,      */
/* minimize to the OS task strip, close to remove. Windows live in a   */
/* fixed overlay above the portfolio dock; z-order is managed by the   */
/* popup's window manager. Pure React + pointer events, no new deps.   */
/* ------------------------------------------------------------------ */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Minus, Square, X } from "lucide-react";
import { CERTIFICATES, INTERNSHIPS, PROFILE, SOFTWARE } from "./os-data";

export type OsId = "win95" | "winxp" | "win7" | "linux" | "dashboard" | "win11";

export const OS_META: Record<OsId, { name: string; tag: string; year: string }> = {
  win95: { name: "Windows 95/98", tag: "Retro grey · Start menu · Minesweeper", year: "1995" },
  winxp: { name: "Windows XP", tag: "Luna blue · Media Player · My Documents", year: "2001" },
  win7: { name: "Windows 7", tag: "Aero glass · Aurora · About Ahmed", year: "2009" },
  linux: { name: "Linux CLI", tag: "Kali terminal · VS Code · real files", year: "Terminal" },
  dashboard: { name: "Dashboard", tag: "GitHub stats · real heatmap", year: "Live" },
  win11: { name: "Windows 11", tag: "Full high-tech · centred taskbar · widgets", year: "2021" },
};

/* ------------------------- window manager ------------------------- */

export type WinState = {
  id: OsId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
};

type ManagerCtx = {
  bringToFront: (id: OsId) => void;
  close: (id: OsId) => void;
  minimize: (id: OsId) => void;
  move: (id: OsId, x: number, y: number) => void;
  resize: (id: OsId, w: number, h: number) => void;
};

const ManagerContext = createContext<ManagerCtx | null>(null);

export function useWindowManager(): ManagerCtx {
  const ctx = useContext(ManagerContext);
  if (!ctx) throw new Error("OsWindow must be used inside OsWindowManager");
  return ctx;
}

export function OsWindowManager({
  windows,
  onChange,
  children,
}: {
  windows: WinState[];
  onChange: (next: WinState[]) => void;
  children: ReactNode;
}) {
  const bringToFront = useCallback(
    (id: OsId) => {
      const top = Math.max(0, ...windows.map((w) => w.z));
      onChange(windows.map((w) => (w.id === id ? { ...w, z: top + 1, minimized: false } : w)));
    },
    [windows, onChange]
  );
  const close = useCallback(
    (id: OsId) => onChange(windows.filter((w) => w.id !== id)),
    [windows, onChange]
  );
  const minimize = useCallback(
    (id: OsId) => onChange(windows.map((w) => (w.id === id ? { ...w, minimized: true } : w))),
    [windows, onChange]
  );
  const move = useCallback(
    (id: OsId, x: number, y: number) =>
      onChange(windows.map((w) => (w.id === id ? { ...w, x, y } : w))),
    [windows, onChange]
  );
  const resize = useCallback(
    (id: OsId, w: number, h: number) =>
      onChange(windows.map((win) => (win.id === id ? { ...win, w, h } : win))),
    [windows, onChange]
  );
  return (
    <ManagerContext.Provider value={{ bringToFront, close, minimize, move, resize }}>
      {children}
    </ManagerContext.Provider>
  );
}

/* ------------------------------ window ---------------------------- */

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function OsWindow({
  win,
  titleBar,
  children,
  bodyClassName = "",
}: {
  win: WinState;
  titleBar: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
}) {
  const mgr = useWindowManager();
  const dragRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const [, setTick] = useState(0);

  // Drag by the title bar (pointer events; works with mouse + touch).
  // The window only re-renders through the manager's move() calls.
  const onTitlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-os-winbtn]")) return;
    mgr.bringToFront(win.id);
    dragRef.current = { px: e.clientX, py: e.clientY, ox: win.x, oy: win.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onTitlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    mgr.move(
      win.id,
      clamp(d.ox + (e.clientX - d.px), -win.w + 120, vw - 120),
      clamp(d.oy + (e.clientY - d.py), 8, vh - 60)
    );
    setTick((t) => t + 1);
  };
  const onTitlePointerUp = () => {
    dragRef.current = null;
  };

  if (win.minimized) return null;

  return (
    <section
      role="dialog"
      aria-label={win.title}
      className="os-window pointer-events-auto absolute flex flex-col overflow-hidden shadow-2xl"
      style={{
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        maxWidth: "calc(100vw - 16px)",
        maxHeight: "calc(100dvh - 16px)",
        zIndex: win.z,
      }}
      onPointerDown={() => mgr.bringToFront(win.id)}
    >
      <div
        className="os-titlebar flex shrink-0 cursor-grab touch-none select-none items-center justify-between gap-2 px-2 py-1 active:cursor-grabbing"
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={onTitlePointerUp}
      >
        <div className="flex min-w-0 items-center gap-2">{titleBar}</div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            data-os-winbtn
            aria-label="Minimize"
            onClick={() => mgr.minimize(win.id)}
            className="os-winbtn"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-os-winbtn
            aria-label="Maximize"
            onClick={() => {
              const vw = window.innerWidth;
              const vh = window.innerHeight;
              mgr.resize(win.id, Math.min(1100, vw - 16), Math.min(760, vh - 16));
              mgr.move(win.id, Math.max(8, (vw - Math.min(1100, vw - 16)) / 2), 8);
            }}
            className="os-winbtn"
          >
            <Square className="h-3 w-3" />
          </button>
          <button
            type="button"
            data-os-winbtn
            aria-label="Close"
            onClick={() => mgr.close(win.id)}
            className="os-winbtn os-winbtn-close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className={`os-window-body min-h-0 flex-1 overflow-auto ${bodyClassName}`}>{children}</div>
    </section>
  );
}

/* --------------------------- live clock --------------------------- */

export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

export function formatTime(d: Date) {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/* ------------------------- shared doc views ------------------------ */

/** Certificates + internship letters, shown the same way in every OS. */
export function CertificatesView({ dark = false }: { dark?: boolean }) {
  return (
    <div className={dark ? "text-neutral-200" : "text-neutral-800"}>
      <h4 className="text-sm font-bold uppercase tracking-wide">Certificates</h4>
      <ul className="mt-2 space-y-2">
        {CERTIFICATES.map((c) => (
          <li
            key={c.title}
            className={`rounded-lg border p-3 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-white"}`}
          >
            <p className="text-sm font-semibold">{c.title}</p>
            <p className="text-xs opacity-70">
              {c.issuer} · {c.date}
            </p>
            <p className="mt-1 text-xs opacity-80">{c.detail}</p>
            {c.credentialId ? (
              <p className="mt-1 text-xs">
                Certificate ID: <span className="font-mono font-semibold">{c.credentialId}</span>{" "}
                {c.verifyUrl ? (
                  <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    Verify
                  </a>
                ) : null}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <h4 className="mt-4 text-sm font-bold uppercase tracking-wide">Internship letters</h4>
      <ul className="mt-2 space-y-2">
        {INTERNSHIPS.map((job) => (
          <li
            key={job.org}
            className={`rounded-lg border p-3 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-white"}`}
          >
            <p className="text-sm font-semibold">
              {job.role} — {job.org}
            </p>
            <p className="text-xs opacity-70">
              {job.dates} · {job.kind}
            </p>
            <p className="mt-1 text-xs opacity-80">{job.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** His software, shown the same way in every OS. */
export function SoftwareView({ dark = false }: { dark?: boolean }) {
  return (
    <div>
      <h4 className={`text-sm font-bold uppercase tracking-wide ${dark ? "text-neutral-200" : "text-neutral-800"}`}>
        Software I use
      </h4>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SOFTWARE.map((s) => (
          <li
            key={s.name}
            className={`rounded-lg border p-2.5 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-white"}`}
          >
            <span className="inline-block h-3 w-3 rounded-sm align-middle" style={{ background: s.color }} />
            <span className={`ml-2 text-sm font-semibold ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{s.name}</span>
            <span className={`block text-xs ${dark ? "text-neutral-400" : "text-neutral-500"}`}>{s.what}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** About Ahmed — the same public-safe facts everywhere. */
export function AboutAhmedView({ dark = false }: { dark?: boolean }) {
  return (
    <div className={dark ? "text-neutral-200" : "text-neutral-800"}>
      <h3 className="text-lg font-bold">{PROFILE.name}</h3>
      <p className="text-sm font-medium">{PROFILE.role}</p>
      <p className="mt-2 text-sm opacity-80">{PROFILE.study}</p>
      <p className="mt-1 text-sm">
        CGPA <strong>{PROFILE.cgpa}</strong> · {PROFILE.shipped}
      </p>
      <ul className="mt-3 space-y-1 text-sm">
        <li>
          Portfolio:{" "}
          <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {PROFILE.portfolio}
          </a>
        </li>
        <li>
          GitHub:{" "}
          <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {PROFILE.github}
          </a>
        </li>
        <li>
          Instagram:{" "}
          <a href={PROFILE.instagramUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {PROFILE.instagram}
          </a>
        </li>
        <li>
          LinkedIn:{" "}
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {PROFILE.linkedin}
          </a>
        </li>
        <li>
          Email:{" "}
          <a href={`mailto:${PROFILE.email}`} className="underline">
            {PROFILE.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
