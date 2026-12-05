/* ------------------------------------------------------------------ */
/* OS Dock Popup — Windows 7 (Aero).                                   */
/* Aurora wallpaper (CSS), glass taskbar, Start orb + Start menu,      */
/* desktop gadgets (live clock + real GitHub stats), Media Player      */
/* (his 7 songs + official YouTube streams), About Ahmed, Internet     */
/* Explorer showing his real live portfolio.                           */
/* ------------------------------------------------------------------ */

import { useState } from "react";
import { Award, Briefcase, FileText, Folder, Globe, Monitor, Music, User } from "lucide-react";
import { formatTime, useClock, AboutAhmedView, CertificatesView, SoftwareView } from "./os-window";
import { OsMusicPlayer } from "./os-player";
import { GITHUB_STATS, PROFILE } from "./os-data";

type App = "music" | "docs" | "about" | "software" | "ie" | null;

export function Win7Desktop() {
  const [app, setApp] = useState<App>("music");
  const [menuOpen, setMenuOpen] = useState(false);
  const now = useClock();

  const openApp = (a: App) => {
    setApp(a);
    setMenuOpen(false);
  };

  const icons: { id: App; label: string; icon: React.ReactNode }[] = [
    { id: "music", label: "Windows Media Player", icon: <Music className="h-7 w-7 text-white drop-shadow" /> },
    { id: "ie", label: "Internet Explorer", icon: <Globe className="h-7 w-7 text-sky-300 drop-shadow" /> },
    { id: "docs", label: "Documents", icon: <Folder className="h-7 w-7 text-amber-300 drop-shadow" /> },
    { id: "about", label: "About Ahmed", icon: <Monitor className="h-7 w-7 text-white drop-shadow" /> },
    { id: "software", label: "My Software", icon: <FileText className="h-7 w-7 text-white drop-shadow" /> },
  ];

  return (
    <div className="os7 relative flex h-full flex-col" onClick={() => setMenuOpen(false)}>
      <div className="relative min-h-0 flex-1 p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col flex-wrap gap-1">
          {icons.map((ic) => (
            <button
              key={ic.id}
              type="button"
              onClick={() => openApp(ic.id)}
              className={`flex w-[92px] flex-col items-center gap-1 rounded-md p-1.5 text-center ${
                app === ic.id ? "bg-white/25 outline outline-1 outline-white/60" : ""
              }`}
            >
              {ic.icon}
              <span className="text-[11px] leading-tight text-white [text-shadow:1px_1px_2px_rgba(0,0,0,0.8)]">{ic.label}</span>
            </button>
          ))}
        </div>

        {/* Gadgets — right edge */}
        <div className="pointer-events-none absolute right-2 top-2 hidden w-32 flex-col gap-2 sm:flex">
          <div className="os7-gadget px-3 py-2 text-center text-white">
            <p className="text-xl font-light leading-none">{formatTime(now)}</p>
            <p className="mt-0.5 text-[11px] opacity-80">
              {now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </p>
          </div>
          <div className="os7-gadget px-3 py-2 text-white">
            <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">GitHub</p>
            <p className="text-sm font-semibold">{GITHUB_STATS.repos} repos · {GITHUB_STATS.commits} commits</p>
            <p className="text-xs opacity-80">{GITHUB_STATS.stars} stars</p>
          </div>
        </div>

        {app ? (
          <div className="os7-window absolute left-3 right-3 top-3 max-h-[calc(100%-12px)] overflow-auto sm:left-28 sm:right-40">
            <div className="os7-titlebar">
              <span className="truncate text-[13px] font-semibold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
                {app === "music"
                  ? "Windows Media Player"
                  : app === "ie"
                    ? "Internet Explorer — Muhammad Ahmed — Portfolio"
                    : app === "docs"
                      ? "Documents"
                      : app === "about"
                        ? "About Ahmed"
                        : "My Software"}
              </span>
              <button type="button" aria-label="Close app" onClick={() => setApp(null)} className="os7-close">
                ✕
              </button>
            </div>
            <div className="bg-white/95 p-3 text-neutral-900">
              {app === "music" ? (
                <OsMusicPlayer />
              ) : app === "ie" ? (
                <div>
                  <div className="mb-2 flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-2 py-1 text-xs text-neutral-600">
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{PROFILE.portfolioUrl}</span>
                    <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 font-semibold text-sky-700 underline">
                      Open ↗
                    </a>
                  </div>
                  <iframe src={PROFILE.portfolioUrl} title="Muhammad Ahmed — Portfolio" className="h-[380px] w-full rounded border border-neutral-300 bg-white" loading="lazy" />
                  <p className="mt-1 text-[11px] text-neutral-500">His live portfolio, inside Internet Explorer.</p>
                </div>
              ) : app === "docs" ? (
                <CertificatesView />
              ) : app === "about" ? (
                <AboutAhmedView />
              ) : (
                <SoftwareView />
              )}
            </div>
          </div>
        ) : null}
      </div>

      {menuOpen ? (
        <div className="os7-menu absolute bottom-12 left-2 z-20 w-72 overflow-hidden rounded-lg" onClick={(e) => e.stopPropagation()}>
          <div className="grid grid-cols-[1fr_120px]">
            <div className="bg-white/95 py-2">
              {[
                { label: "Media Player", run: () => openApp("music") },
                { label: "Internet Explorer", run: () => openApp("ie") },
                { label: "Documents", run: () => openApp("docs") },
                { label: "About Ahmed", run: () => openApp("about") },
                { label: "My Software", run: () => openApp("software") },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.run} className="block w-full px-3 py-1.5 text-left text-[13px] hover:bg-sky-600 hover:text-white">
                  {item.label}
                </button>
              ))}
            </div>
            <div className="bg-sky-900/90 py-2 text-white">
              {[
                { label: "Certificates", icon: <Award className="h-4 w-4" />, run: () => openApp("docs") },
                { label: "Internships", icon: <Briefcase className="h-4 w-4" />, run: () => openApp("docs") },
                { label: "My Music", icon: <Music className="h-4 w-4" />, run: () => openApp("music") },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.run} className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[13px] font-semibold hover:bg-white/20">
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <p className="mt-2 px-3 text-[11px] opacity-70">Muhammad Ahmed</p>
            </div>
          </div>
          <div className="flex items-center justify-between bg-white/95 px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs text-neutral-600">
              <User className="h-3.5 w-3.5" /> Muhammad Ahmed
            </span>
            <span className="text-xs text-neutral-500">{formatTime(now)}</span>
          </div>
        </div>
      ) : null}

      <div className="os7-taskbar relative z-10 flex shrink-0 items-center gap-2 px-1.5 py-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          aria-expanded={menuOpen}
          aria-label="Start"
          className="os7-orb flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <span className="grid h-4 w-4 grid-cols-2 overflow-hidden rounded-full">
            <span className="bg-red-500" />
            <span className="bg-green-500" />
            <span className="bg-blue-500" />
            <span className="bg-yellow-400" />
          </span>
        </button>
        <span className="hidden text-xs text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)] sm:block">
          {app ? `Running: ${icons.find((i) => i.id === app)?.label ?? ""}` : "Welcome, Muhammad Ahmed"}
        </span>
        <span className="ml-auto rounded bg-white/15 px-2 py-1 text-xs text-white backdrop-blur">
          {formatTime(now)}
        </span>
      </div>
    </div>
  );
}
