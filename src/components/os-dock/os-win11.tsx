/* ------------------------------------------------------------------ */
/* OS Dock Popup — Windows 11 (FULL high-tech, the most advanced of   */
/* the six). Centred taskbar with live clock + system tray, acrylic   */
/* Start menu with pinned apps, widgets panel (calendar, clock,       */
/* GitHub stats, now playing), Settings with About Ahmed, Store with  */
/* his apps, and snap layouts that resize the window itself.           */
/* ------------------------------------------------------------------ */

import { useState } from "react";
import {
  AppWindow,
  CalendarDays,
  Code2,
  Folder,
  Github,
  LayoutGrid,
  Monitor,
  Music,
  Search,
  Settings,
  Store,
  TerminalSquare,
  User,
  Wifi,
} from "lucide-react";
import { formatTime, useClock, AboutAhmedView, CertificatesView, SoftwareView } from "./os-window";
import { OsMusicPlayer } from "./os-player";
import { GITHUB_STATS, PROFILE, SONGS, SOFTWARE } from "./os-data";

type Panel = "start" | "widgets" | "settings" | "store" | "music" | "files" | null;

export function Win11Desktop({ onSnap }: { onSnap: (mode: "left" | "right" | "full") => void }) {
  const [panel, setPanel] = useState<Panel>("start");
  const [query, setQuery] = useState("");
  const now = useClock();

  const pinned = [
    { name: "Settings", icon: <Settings className="h-6 w-6 text-sky-400" />, run: () => setPanel("settings") },
    { name: "Store", icon: <Store className="h-6 w-6 text-cyan-400" />, run: () => setPanel("store") },
    { name: "Files", icon: <Folder className="h-6 w-6 text-amber-400" />, run: () => setPanel("files") },
    { name: "Terminal", icon: <TerminalSquare className="h-6 w-6 text-neutral-200" />, run: () => setPanel("settings") },
    { name: "VS Code", icon: <Code2 className="h-6 w-6 text-sky-400" />, run: () => setPanel("settings") },
    { name: "Media Player", icon: <Music className="h-6 w-6 text-rose-400" />, run: () => setPanel("music") },
    { name: "GitHub", icon: <Github className="h-6 w-6 text-white" />, run: () => window.open(PROFILE.githubUrl, "_blank", "noopener") },
    { name: "Portfolio", icon: <Monitor className="h-6 w-6 text-emerald-400" />, run: () => window.open(PROFILE.portfolioUrl, "_blank", "noopener") },
  ];

  const filtered = pinned.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const filteredSoftware = SOFTWARE.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="os11 relative flex h-full flex-col">
      {/* Desktop icons */}
      <div className="relative min-h-0 flex-1 p-3">
        <div className="flex flex-col gap-1">
          {[
            { label: "This PC", icon: <Monitor className="h-7 w-7 text-white drop-shadow" />, run: () => setPanel("settings") },
            { label: "Recycle Bin", icon: <Folder className="h-7 w-7 text-white/80 drop-shadow" />, run: () => setPanel("files") },
          ].map((ic) => (
            <button key={ic.label} type="button" onClick={ic.run} className="flex w-[84px] flex-col items-center gap-1 rounded-md p-1.5 text-center hover:bg-white/15">
              {ic.icon}
              <span className="text-[11px] leading-tight text-white [text-shadow:1px_1px_2px_rgba(0,0,0,0.8)]">{ic.label}</span>
            </button>
          ))}
        </div>

        {/* Widgets panel */}
        {panel === "widgets" ? (
          <div className="os11-panel absolute left-3 top-3 w-[min(320px,calc(100%-24px))] rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">Widgets</h4>
              <button type="button" aria-label="Close widgets" onClick={() => setPanel(null)} className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white hover:bg-white/20">✕</button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/10 p-3 text-white">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/70">
                  <CalendarDays className="h-3.5 w-3.5" /> Today
                </p>
                <p className="mt-1 text-lg font-bold leading-tight">{now.toLocaleDateString("en-GB", { weekday: "long" })}</p>
                <p className="text-xs text-white/70">{now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
                <p className="mt-1 text-2xl font-light">{formatTime(now)}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 text-white">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/70">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </p>
                <p className="mt-1 text-lg font-bold">{GITHUB_STATS.repos} repos</p>
                <p className="text-xs text-white/70">{GITHUB_STATS.commits} commits · {GITHUB_STATS.stars} stars</p>
              </div>
              <div className="col-span-2 rounded-xl bg-white/10 p-3 text-white">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/70">
                  <Music className="h-3.5 w-3.5" /> Now playing — my songs
                </p>
                <p className="mt-1 truncate text-sm font-semibold">{SONGS[0].title} — {SONGS[0].artist}</p>
                <p className="truncate text-xs text-white/70">{SONGS[1].title} · {SONGS[2].title} · +4 more in Media Player</p>
                <button type="button" onClick={() => setPanel("music")} className="mt-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold hover:bg-white/25">
                  Open Media Player
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Start menu */}
        {panel === "start" ? (
          <div className="os11-panel absolute bottom-3 left-1/2 w-[min(560px,calc(100%-16px))] -translate-x-1/2 rounded-2xl p-4 shadow-2xl sm:p-5">
            <label className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-white/70" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type here to search"
                aria-label="Search apps"
                className="w-full bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
              />
            </label>
            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-white/70">Pinned</p>
            <div className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-6">
              {filtered.map((p) => (
                <button key={p.name} type="button" onClick={p.run} className="flex flex-col items-center gap-1.5 rounded-xl px-1 py-3 hover:bg-white/10">
                  {p.icon}
                  <span className="text-center text-[11px] leading-tight text-white">{p.name}</span>
                </button>
              ))}
              {filtered.length === 0 ? <p className="col-span-full py-3 text-center text-xs text-white/60">No apps match “{query}”.</p> : null}
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-white/70">Software I use</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {filteredSoftware.map((s) => (
                <div key={s.name} className="flex items-center gap-2 rounded-lg bg-white/5 px-2.5 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-white">{s.name}</span>
                    <span className="block truncate text-[10px] text-white/60">{s.what}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/30">
                  <User className="h-4 w-4 text-white" />
                </span>
                Muhammad Ahmed
              </span>
              <span className="hidden text-xs text-white/60 sm:block">AI-Assisted Web Developer & Product Builder</span>
            </div>
          </div>
        ) : null}

        {/* Settings / Store / Files / Music panels */}
        {panel === "settings" || panel === "store" || panel === "files" || panel === "music" ? (
          <div className="os11-panel absolute inset-x-3 top-3 max-h-[calc(100%-12px)] overflow-auto rounded-2xl p-4 shadow-2xl sm:inset-x-8">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">
                {panel === "settings" ? "Settings — About" : panel === "store" ? "Microsoft Store — My apps" : panel === "files" ? "File Explorer — Documents" : "Media Player"}
              </h4>
              <button type="button" aria-label="Close panel" onClick={() => setPanel("start")} className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white hover:bg-white/20">✕</button>
            </div>
            <div className="mt-3 rounded-xl bg-white/95 p-3 text-neutral-900">
              {panel === "settings" ? (
                <div>
                  <AboutAhmedView />
                  <div className="mt-4 border-t border-black/10 pt-3">
                    <SoftwareView />
                  </div>
                </div>
              ) : panel === "store" ? (
                <div>
                  <p className="text-sm font-semibold">Apps I use — installed on this PC</p>
                  <ul className="mt-2 space-y-2">
                    {SOFTWARE.map((s) => (
                      <li key={s.name} className="flex items-center gap-2 rounded-lg border border-black/10 bg-white p-2.5">
                        <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold">{s.name}</span>
                          <span className="block text-xs text-neutral-500">{s.what}</span>
                        </span>
                        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-bold text-sky-700">Installed</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : panel === "files" ? (
                <CertificatesView />
              ) : (
                <OsMusicPlayer />
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* Snap layouts */}
      <div className="absolute bottom-14 right-2 z-10 hidden gap-1 sm:flex">
        <span className="mr-1 self-center text-[10px] font-bold uppercase tracking-wide text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,0.7)]">Snap</span>
        {(
          [
            { mode: "left" as const, label: "◧ Left" },
            { mode: "right" as const, label: "◨ Right" },
            { mode: "full" as const, label: "▣ Full" },
          ] as const
        ).map((s) => (
          <button
            key={s.mode}
            type="button"
            onClick={() => onSnap(s.mode)}
            className="rounded-md bg-black/40 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur hover:bg-black/60"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Centred taskbar */}
      <div className="os11-taskbar relative z-10 flex shrink-0 items-center justify-center gap-1 px-2 py-1.5">
        <button
          type="button"
          aria-label="Widgets"
          title="Widgets"
          onClick={() => setPanel((p) => (p === "widgets" ? null : "widgets"))}
          className="os11-taskbtn"
        >
          <LayoutGrid className="h-5 w-5 text-white" />
        </button>
        <button
          type="button"
          aria-label="Search"
          title="Search"
          onClick={() => setPanel("start")}
          className="os11-taskbtn"
        >
          <Search className="h-5 w-5 text-white" />
        </button>
        <button
          type="button"
          aria-label="Start"
          title="Start"
          onClick={() => setPanel((p) => (p === "start" ? null : "start"))}
          className="os11-taskbtn os11-start"
        >
          <span className="grid h-5 w-5 grid-cols-2 overflow-hidden rounded-[3px]">
            <span className="bg-[#00adef]" />
            <span className="bg-[#00adef]" />
            <span className="bg-[#00adef]" />
            <span className="bg-[#00adef]" />
          </span>
        </button>
        <button
          type="button"
          aria-label="File Explorer"
          title="File Explorer"
          onClick={() => setPanel("files")}
          className="os11-taskbtn"
        >
          <Folder className="h-5 w-5 text-amber-300" />
        </button>
        <button
          type="button"
          aria-label="Media Player"
          title="Media Player"
          onClick={() => setPanel("music")}
          className="os11-taskbtn"
        >
          <Music className="h-5 w-5 text-rose-300" />
        </button>
        <button
          type="button"
          aria-label="Settings"
          title="Settings"
          onClick={() => setPanel("settings")}
          className="os11-taskbtn"
        >
          <Settings className="h-5 w-5 text-white" />
        </button>
        <span className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-2 text-[11px] text-white sm:flex">
          <Wifi className="h-3.5 w-3.5" />
          <span className="flex items-center gap-1 rounded bg-white/10 px-2 py-0.5">
            <AppWindow className="h-3 w-3" />
            {formatTime(now)}
          </span>
        </span>
      </div>
    </div>
  );
}
