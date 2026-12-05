/* ------------------------------------------------------------------ */
/* OS Dock Popup — shared music player.                                */
/*                                                                     */
/* His 7 songs play from the portfolio's own MP3 files in public/.    */
/* The rapper tracks play ONLY through official YouTube embeds, loaded */
/* on click (nothing is downloaded). One component, reused by the XP   */
/* and Windows 7 Media Players so both stay in sync.                   */
/* ------------------------------------------------------------------ */

import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, Youtube } from "lucide-react";
import { SONGS, STREAMS, type Song } from "./os-data";

function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function OsMusicPlayer({
  dark = false,
  showStreams = true,
}: {
  dark?: boolean;
  showStreams?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(0.8);
  const [streamId, setStreamId] = useState<string | null>(null);

  const song: Song = SONGS[idx];

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = vol;
  }, [vol]);

  const playSong = (i: number) => {
    setStreamId(null);
    setIdx(i);
    setPlaying(true);
    // The src changes with idx; play once the element updates.
    window.setTimeout(() => {
      const a = audioRef.current;
      if (a) void a.play().catch(() => setPlaying(false));
    }, 0);
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      setStreamId(null);
      void a.play().catch(() => setPlaying(false));
      setPlaying(true);
    }
  };

  const text = dark ? "text-neutral-100" : "text-neutral-900";
  const muted = dark ? "text-neutral-400" : "text-neutral-500";
  const row = dark
    ? "hover:bg-white/10"
    : "hover:bg-black/5";
  const activeRow = dark ? "bg-white/10" : "bg-black/5";

  return (
    <div>
      <audio
        ref={audioRef}
        src={song.audio}
        preload="metadata"
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => playSong((idx + 1) % SONGS.length)}
      />
      {/* Now playing */}
      <div className={`flex items-center gap-3 rounded-lg border p-3 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-white"}`}>
        <img src={song.poster} alt={`${song.title} cover`} className="h-14 w-14 shrink-0 rounded-md object-cover" />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-bold ${text}`}>{song.title}</p>
          <p className={`truncate text-xs ${muted}`}>{song.artist}</p>
          <div className="mt-1.5 flex items-center gap-2">
            <button type="button" aria-label="Previous track" onClick={() => playSong((idx - 1 + SONGS.length) % SONGS.length)} className="os-player-btn">
              <SkipBack className="h-4 w-4" />
            </button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="os-player-btn os-player-btn-main">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" aria-label="Next track" onClick={() => playSong((idx + 1) % SONGS.length)} className="os-player-btn">
              <SkipForward className="h-4 w-4" />
            </button>
            <span className={`text-xs tabular-nums ${muted}`}>
              {fmt(time)} / {fmt(dur || song.seconds)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={dur || song.seconds}
            step={0.1}
            value={time}
            aria-label="Seek"
            onChange={(e) => {
              const a = audioRef.current;
              const v = Number(e.target.value);
              if (a) a.currentTime = v;
              setTime(v);
            }}
            className="mt-1 w-full accent-sky-500"
          />
        </div>
        <label className={`flex shrink-0 items-center gap-1 text-xs ${muted}`}>
          <Volume2 className="h-4 w-4" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vol}
            aria-label="Volume"
            onChange={(e) => setVol(Number(e.target.value))}
            className="w-16 accent-sky-500"
          />
        </label>
      </div>

      {/* His 7 records */}
      <p className={`mt-3 text-xs font-bold uppercase tracking-wide ${muted}`}>My songs — 7 records</p>
      <ul className="mt-1 divide-y divide-black/5 dark:divide-white/5">
        {SONGS.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => playSong(i)}
              className={`flex w-full items-center gap-2 rounded px-1 py-1.5 text-left ${row} ${i === idx && !streamId ? activeRow : ""}`}
            >
              <img src={s.poster} alt="" className="h-8 w-8 rounded object-cover" />
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-sm font-medium ${text}`}>{s.title}</span>
                <span className={`block truncate text-xs ${muted}`}>{s.artist}</span>
              </span>
              <span className={`text-xs tabular-nums ${muted}`}>{s.length}</span>
              {i === idx && playing && !streamId ? <span className={`text-xs font-bold ${muted}`}>Playing</span> : null}
            </button>
          </li>
        ))}
      </ul>

      {/* Streamed tracks — official YouTube embeds only */}
      {showStreams ? (
        <>
          <p className={`mt-3 text-xs font-bold uppercase tracking-wide ${muted}`}>
            More tracks — streamed from official YouTube
          </p>
          {streamId ? (
            <div className="mt-1 overflow-hidden rounded-lg border border-black/10 bg-black">
              <iframe
                key={streamId}
                src={`https://www.youtube.com/embed/${streamId}`}
                title="Official YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full"
              />
            </div>
          ) : null}
          <ul className="mt-1 divide-y divide-black/5 dark:divide-white/5">
            {STREAMS.map((t) => (
              <li key={t.youtubeId}>
                <button
                  type="button"
                  onClick={() => {
                    const a = audioRef.current;
                    if (a) a.pause();
                    setPlaying(false);
                    setStreamId(t.youtubeId);
                  }}
                  className={`flex w-full items-center gap-2 rounded px-1 py-1.5 text-left ${row} ${streamId === t.youtubeId ? activeRow : ""}`}
                >
                  <Youtube className="h-4 w-4 shrink-0 text-red-500" />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${text}`}>{t.title}</span>
                    <span className={`block truncate text-xs ${muted}`}>{t.artist}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${dark ? "bg-white/10 text-neutral-300" : "bg-black/5 text-neutral-600"}`}>
                    {t.group}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
