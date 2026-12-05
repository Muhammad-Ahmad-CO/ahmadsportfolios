/* ------------------------------------------------------------------ */
/* OS Dock Popup — the dock button's popup + window manager.           */
/*                                                                     */
/* One button in the portfolio dock opens this: a popup of six SQUARE */
/* tiles, one per operating system. Clicking a tile opens that OS as a */
/* working, draggable window on screen. Multiple windows can stay      */
/* open; minimized ones sit in a small task strip. Lazy-loaded with    */
/* the whole os-dock folder, so the portfolio's first paint is         */
/* untouched — this code only loads after the dock button is used.     */
/* ------------------------------------------------------------------ */

import { useCallback, useEffect, useRef, useState } from "react";
import { AppWindow, LayoutDashboard, Monitor, SquareTerminal, X } from "lucide-react";
import "./os-dock.css";
import { OS_META, OsWindow, OsWindowManager, clamp, type OsId, type WinState } from "./os-window";
import { Win95Desktop } from "./os-win95";
import { WinXpDesktop } from "./os-winxp";
import { Win7Desktop } from "./os-win7";
import { LinuxDesktop } from "./os-linux";
import { DashboardDesktop } from "./os-dashboard";
import { Win11Desktop } from "./os-win11";

const DEFAULT_SIZE: Record<OsId, { w: number; h: number }> = {
  win95: { w: 760, h: 520 },
  winxp: { w: 820, h: 540 },
  win7: { w: 860, h: 560 },
  linux: { w: 920, h: 580 },
  dashboard: { w: 880, h: 580 },
  win11: { w: 900, h: 600 },
};

const TILE_STYLE: Record<OsId, { bg: string; bar: string; icon: React.ReactNode }> = {
  win95: {
    bg: "linear-gradient(135deg,#3a6ea5 0%,#008080 100%)",
    bar: "#c0c0c0",
    icon: <Monitor className="h-6 w-6 text-white" />,
  },
  winxp: {
    bg: "linear-gradient(135deg,#245edb 0%,#3f8cf3 55%,#5cb531 100%)",
    bar: "#245edb",
    icon: <Monitor className="h-6 w-6 text-white" />,
  },
  win7: {
    bg: "linear-gradient(135deg,#0b3d91 0%,#2f7cc4 45%,#7fd4ff 100%)",
    bar: "rgba(255,255,255,0.35)",
    icon: <Monitor className="h-6 w-6 text-white" />,
  },
  linux: {
    bg: "linear-gradient(135deg,#0d1117 0%,#161b22 60%,#1f6feb 100%)",
    bar: "#0d1117",
    icon: <SquareTerminal className="h-6 w-6 text-emerald-400" />,
  },
  dashboard: {
    bg: "linear-gradient(135deg,#0d1117 0%,#0f5132 100%)",
    bar: "#0d1117",
    icon: <LayoutDashboard className="h-6 w-6 text-emerald-300" />,
  },
  win11: {
    bg: "linear-gradient(135deg,#0078d4 0%,#50e6ff 55%,#7c5cff 100%)",
    bar: "rgba(255,255,255,0.25)",
    icon: <AppWindow className="h-6 w-6 text-white" />,
  },
};

const ORDER: OsId[] = ["win95", "winxp", "win7", "linux", "dashboard", "win11"];

export function OsDockPopup({ onClose }: { onClose: () => void }) {
  const [panelOpen, setPanelOpen] = useState(true);
  const [windows, setWindows] = useState<WinState[]>([]);

  const openOs = useCallback((id: OsId) => {
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === id);
      const top = Math.max(0, ...prev.map((w) => w.z));
      if (existing) {
        return prev.map((w) => (w.id === id ? { ...w, minimized: false, z: top + 1 } : w));
      }
      const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
      const vh = typeof window !== "undefined" ? window.innerHeight : 800;
      const size = DEFAULT_SIZE[id];
      const w = Math.min(size.w, vw - 16);
      const h = Math.min(size.h, vh - 16);
      const n = prev.length;
      return [
        ...prev,
        {
          id,
          title: OS_META[id].name,
          x: clamp(Math.round((vw - w) / 2) + (n % 4) * 28 - 42, 8, Math.max(8, vw - w - 8)),
          y: clamp(Math.round((vh - h) / 2) + (n % 4) * 24 - 36, 8, Math.max(8, vh - h - 8)),
          w,
          h,
          z: top + 1,
          minimized: false,
        },
      ];
    });
  }, []);

  const snapWin11 = useCallback((mode: "left" | "right" | "full") => {
    setWindows((prev) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      return prev.map((w) => {
        if (w.id !== "win11") return w;
        if (mode === "full") return { ...w, x: 8, y: 8, w: vw - 16, h: vh - 16 };
        const half = Math.floor(vw / 2) - 12;
        return {
          ...w,
          x: mode === "left" ? 8 : Math.floor(vw / 2) + 4,
          y: 8,
          w: half,
          h: vh - 16,
        };
      });
    });
  }, []);

  const windowsRef = useRef<WinState[]>([]);
  windowsRef.current = windows;

  // Escape closes the tile panel; when nothing is open at all, it also
  // closes the whole popup (back to just the dock button).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanelOpen((open) => (open ? false : open));
      if (windowsRef.current.length === 0) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const closePanel = () => {
    setPanelOpen(false);
    if (windows.length === 0) onClose();
  };

  const renderDesktop = (id: OsId) => {
    switch (id) {
      case "win95":
        return <Win95Desktop />;
      case "winxp":
        return <WinXpDesktop />;
      case "win7":
        return <Win7Desktop />;
      case "linux":
        return <LinuxDesktop />;
      case "dashboard":
        return <DashboardDesktop />;
      case "win11":
        return <Win11Desktop onSnap={snapWin11} />;
    }
  };

  const titleFor = (id: OsId) => {
    switch (id) {
      case "win95":
        return "Windows 95/98";
      case "winxp":
        return "Windows XP";
      case "win7":
        return "Windows 7";
      case "linux":
        return "Linux — Kali Terminal";
      case "dashboard":
        return "Dashboard — GitHub";
      case "win11":
        return "Windows 11";
    }
  };

  return (
    <OsWindowManager windows={windows} onChange={setWindows}>
      <div className="os-layer pointer-events-none fixed inset-0 z-[70]" aria-label="Operating systems">
        {/* Tile popup */}
        {panelOpen ? (
          <div
            role="dialog"
            aria-label="Choose an operating system"
            className="os-tile-panel pointer-events-auto absolute bottom-24 left-1/2 w-[min(560px,calc(100vw-16px))] -translate-x-1/2 rounded-2xl p-4 shadow-2xl sm:bottom-28 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white sm:text-lg">Operating Systems</h3>
                <p className="text-xs text-white/70">Pick one — it opens as a working window, filled with my stuff.</p>
              </div>
              <button
                type="button"
                aria-label="Close operating systems"
                onClick={closePanel}
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => openOs(id)}
                  className="os-tile group text-left"
                  aria-label={`Open ${OS_META[id].name}`}
                >
                  <span className="os-tile-preview" style={{ background: TILE_STYLE[id].bg }}>
                    <span className="os-tile-bar" style={{ background: TILE_STYLE[id].bar }} />
                    {TILE_STYLE[id].icon}
                    <span className="os-tile-year">{OS_META[id].year}</span>
                  </span>
                  <span className="mt-2 block text-sm font-bold leading-tight text-white">{OS_META[id].name}</span>
                  <span className="mt-0.5 block text-[11px] leading-tight text-white/65">{OS_META[id].tag}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-[11px] text-white/50">
              Windows 95/98 · XP · 7 · Linux CLI · Dashboard · Windows 11 — all filled with Muhammad Ahmed&apos;s real work.
            </p>
          </div>
        ) : (
          windows.length > 0 && (
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="os-reopen pointer-events-auto absolute bottom-24 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-xl sm:bottom-28"
            >
              Operating Systems
            </button>
          )
        )}

        {/* Open windows */}
        {windows.map((w) => (
          <OsWindow
            key={w.id}
            win={w}
            titleBar={
              <>
                <span className="os-window-dot" style={{ background: TILE_STYLE[w.id].bg }} />
                <span className="truncate text-[13px] font-semibold">{titleFor(w.id)}</span>
              </>
            }
          >
            {renderDesktop(w.id)}
          </OsWindow>
        ))}

        {/* Minimized task strip */}
        {windows.some((w) => w.minimized) ? (
          <div className="pointer-events-auto absolute bottom-24 left-1/2 flex -translate-x-1/2 gap-1.5 sm:bottom-28">
            {windows
              .filter((w) => w.minimized)
              .map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() =>
                    setWindows((prev) => {
                      const top = Math.max(0, ...prev.map((x) => x.z));
                      return prev.map((x) => (x.id === w.id ? { ...x, minimized: false, z: top + 1 } : x));
                    })
                  }
                  className="rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/90"
                >
                  {titleFor(w.id)}
                </button>
              ))}
          </div>
        ) : null}
      </div>
    </OsWindowManager>
  );
}

export default OsDockPopup;
