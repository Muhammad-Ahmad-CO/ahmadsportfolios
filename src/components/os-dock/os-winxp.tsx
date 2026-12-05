/* ------------------------------------------------------------------ */
/* OS Dock Popup — Windows XP (Luna).                                  */
/* Blue/green Luna theme: green Start button, blue taskbar, desktop    */
/* icons. Apps: Media Player (his 7 songs + official YouTube streams),*/
/* My Documents (certificates + internship letters), About Ahmed.      */
/* ------------------------------------------------------------------ */

import { useState } from "react";
import { Award, Briefcase, FileText, Folder, Monitor, Music, User } from "lucide-react";
import { formatTime, useClock, AboutAhmedView, CertificatesView, SoftwareView } from "./os-window";
import { OsMusicPlayer } from "./os-player";

type App = "music" | "docs" | "about" | "software" | null;

export function WinXpDesktop() {
  const [app, setApp] = useState<App>("music");
  const [menuOpen, setMenuOpen] = useState(false);
  const now = useClock();

  const openApp = (a: App) => {
    setApp(a);
    setMenuOpen(false);
  };

  const icons: { id: App; label: string; icon: React.ReactNode }[] = [
    { id: "music", label: "Windows Media Player", icon: <Music className="h-7 w-7 text-white drop-shadow" /> },
    { id: "docs", label: "My Documents", icon: <Folder className="h-7 w-7 text-amber-300 drop-shadow" /> },
    { id: "about", label: "About Ahmed", icon: <Monitor className="h-7 w-7 text-white drop-shadow" /> },
    { id: "software", label: "My Software", icon: <FileText className="h-7 w-7 text-white drop-shadow" /> },
  ];

  return (
    <div className="osxp relative flex h-full flex-col" onClick={() => setMenuOpen(false)}>
      <div className="relative min-h-0 flex-1 p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col flex-wrap gap-1">
          {icons.map((ic) => (
            <button
              key={ic.id}
              type="button"
              onClick={() => openApp(ic.id)}
              className={`flex w-[92px] flex-col items-center gap-1 rounded-sm p-1.5 text-center ${
                app === ic.id ? "bg-white/25 outline outline-1 outline-dotted outline-white" : ""
              }`}
            >
              {ic.icon}
              <span className="text-[11px] leading-tight text-white [text-shadow:1px_1px_2px_rgba(0,0,0,0.8)]">{ic.label}</span>
            </button>
          ))}
        </div>

        {app ? (
          <div className="osxp-window absolute left-3 right-3 top-3 max-h-[calc(100%-12px)] overflow-auto sm:left-28 sm:right-6">
            <div className="osxp-titlebar">
              <span className="truncate text-[13px] font-bold text-white">
                {app === "music"
                  ? "Windows Media Player"
                  : app === "docs"
                    ? "My Documents"
                    : app === "about"
                      ? "About Ahmed"
                      : "My Software"}
              </span>
              <button type="button" aria-label="Close app" onClick={() => setApp(null)} className="osxp-close">
                ✕
              </button>
            </div>
            <div className="bg-[#ece9d8] p-3 text-neutral-900">
              {app === "music" ? (
                <OsMusicPlayer />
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
        <div className="osxp-menu absolute bottom-11 left-1 z-20 w-64 overflow-hidden rounded-t-lg" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2 bg-gradient-to-r from-[#245edb] to-[#3f8cf3] px-3 py-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/20 text-white">
              <User className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-white">Muhammad Ahmed</span>
          </div>
          <div className="grid grid-cols-2">
            <div className="bg-white py-1">
              {[
                { label: "Media Player", run: () => openApp("music") },
                { label: "My Documents", run: () => openApp("docs") },
                { label: "About Ahmed", run: () => openApp("about") },
                { label: "My Software", run: () => openApp("software") },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.run} className="block w-full px-3 py-1.5 text-left text-[13px] hover:bg-[#316ac5] hover:text-white">
                  {item.label}
                </button>
              ))}
            </div>
            <div className="bg-[#d3e5fa] py-1">
              {[
                { label: "Certificates", run: () => openApp("docs") },
                { label: "Internship Letters", run: () => openApp("docs") },
                { label: "My Music", run: () => openApp("music") },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.run} className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[13px] font-semibold text-[#0b3d91] hover:bg-[#316ac5] hover:text-white">
                  {item.label === "Certificates" ? <Award className="h-4 w-4" /> : item.label === "Internship Letters" ? <Briefcase className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 bg-gradient-to-r from-[#245edb] to-[#3f8cf3] px-3 py-2">
            <span className="text-xs text-white/90">Windows XP · Luna</span>
          </div>
        </div>
      ) : null}

      <div className="osxp-taskbar relative z-10 flex shrink-0 items-stretch">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          aria-expanded={menuOpen}
          className="osxp-start flex items-center gap-1.5 rounded-br-2xl px-4 text-sm font-bold italic text-white"
        >
          <span className="grid h-4 w-4 grid-cols-2">
            <span className="bg-red-500" />
            <span className="bg-green-500" />
            <span className="bg-blue-400" />
            <span className="bg-yellow-400" />
          </span>
          start
        </button>
        <span className="flex items-center px-3 text-xs text-white/90">
          {app ? `Running: ${icons.find((i) => i.id === app)?.label ?? ""}` : "Welcome, Muhammad Ahmed"}
        </span>
        <span className="ml-auto flex items-center gap-1.5 bg-[#1290e9] px-3 text-xs text-white">
          <User className="h-3.5 w-3.5" />
          {formatTime(now)}
        </span>
      </div>
    </div>
  );
}
