"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  Frosted Digital Clock                                                      */
/*  A rectangular desk clock with a milky frosted-glass front. Seven-segment  */
/*  digits sit behind the glass and soften into the fog, while the date is    */
/*  printed crisply on the surface. Hover (or tap) to clear the frost; click  */
/*  to switch between 12- and 24-hour time. A focus timer counts down a set   */
/*  number of minutes, chimes, and clears the glass when the session is done. */
/* -------------------------------------------------------------------------- */

export type FocusState = "off" | "running" | "paused" | "done";

export interface FrostedDigitalClockProps {
  /** Maximum width in px. The clock shrinks to fit smaller screens. */
  width?: number;
  /** Glass face. */
  faceColor?: string;
  /** Frame around the glass. */
  frameColor?: string;
  /** Digits behind the glass. */
  digitColor?: string;
  /** Let the digits glow like LEDs (pairs well with a bright digitColor and a darker face). */
  glow?: boolean;
  /** How milky the glass is, from 0 (clear) to 3 (very foggy). Visitors can also adjust it with the Frost slider. */
  frost?: number;
  /** Show the Frost slider so visitors can set the fog themselves. */
  showFrostControl?: boolean;
  /** Show the focus timer controls under the clock. */
  showFocus?: boolean;
  /** Length of a focus session in minutes (1 to 99). */
  focusMinutes?: number;
  /** Minutes added or removed by the − and + buttons. */
  focusStep?: number;
  /** Chime when a focus session ends. */
  sound?: boolean;
  /** Called when a focus session finishes. */
  onFocusComplete?: () => void;
  /** Called whenever the timer starts, pauses, resumes, finishes or resets. */
  onFocusChange?: (state: FocusState, remainingMs: number) => void;
  /** Start in 12-hour time. Clicking the clock switches format. */
  hour12?: boolean;
  /** Show seconds beside the minutes. */
  showSeconds?: boolean;
  /** Show the date printed on the glass. */
  showDate?: boolean;
  /** Blink the colon every second. */
  blinkColon?: boolean;
  /** Clear the frost while the pointer is over the clock (tap on touch screens). */
  clearOnHover?: boolean;
  /** Soft contact shadow under the clock. */
  shadow?: boolean;
  /** IANA time zone such as "Asia/Tokyo". Leave empty for the visitor's local time. */
  timeZone?: string;
  /** Background behind the clock. Leave it unset to follow the theme (bg-background); "transparent" drops it. */
  backgroundColor?: string;
  className?: string;
  /** Rendered under the clock. */
  children?: React.ReactNode;
  /** Portfolio adaptation: drop the section's page padding so the clock fits a small corner/dock mount. */
  compact?: boolean;
}

type RGB = [number, number, number];

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  const c = input.trim();
  const hex = c.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length >= 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const p = rgb[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3 && p.slice(0, 3).every((n) => Number.isFinite(n))) return [p[0], p[1], p[2]];
  }
  return fallback;
}
const mixRGB = (a: RGB, b: RGB, t: number): RGB =>
  [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * Math.min(1, Math.max(0, t)))) as RGB;
const css = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
const mix = (a: RGB, b: RGB, t: number) => css(mixRGB(a, b, t));
const alpha = (c: RGB, o: number) => `rgba(${c[0]},${c[1]},${c[2]},${o})`;
const luma = (c: RGB) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);

const GRAIN = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>" +
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='5' stitchTiles='stitch'/>" +
    "<feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.09 0'/></filter>" +
    "<rect width='100%' height='100%' filter='url(%23n)'/></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%2523/g, "%23")}")`;
})();

const SANS = "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace";

/* ------------------------------ seven segments ----------------------------- */

const HS = 5; // half the segment thickness, in the 60 x 100 digit box
const G = 2.2; // gap between segments
const hSeg = (x1: number, x2: number, y: number) =>
  `${x1},${y} ${x1 + HS},${y - HS} ${x2 - HS},${y - HS} ${x2},${y} ${x2 - HS},${y + HS} ${x1 + HS},${y + HS}`;
const vSeg = (x: number, y1: number, y2: number) =>
  `${x},${y1} ${x + HS},${y1 + HS} ${x + HS},${y2 - HS} ${x},${y2} ${x - HS},${y2 - HS} ${x - HS},${y1 + HS}`;
const L = 7, Rx = 53, T = 7, M = 50, B = 93;
const SEGMENTS: Record<string, string> = {
  a: hSeg(L + G, Rx - G, T),
  b: vSeg(Rx, T + G, M - G),
  c: vSeg(Rx, M + G, B - G),
  d: hSeg(L + G, Rx - G, B),
  e: vSeg(L, M + G, B - G),
  f: vSeg(L, T + G, M - G),
  g: hSeg(L + G, Rx - G, M),
};
const DIGITS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  " ": "",
};

function Digit({ ch, height, color, ghost }: { ch: string; height: number; color: string; ghost: string }) {
  const on = DIGITS[ch] ?? "";
  return (
    <svg
      width={height * 0.6}
      height={height}
      viewBox="0 0 60 100"
      aria-hidden="true"
      style={{ display: "block", overflow: "visible", flex: "none" }}
    >
      <g transform="skewX(-7) translate(6 0)">
        {Object.entries(SEGMENTS).map(([k, pts]) => (
          <polygon key={k} points={pts} fill={on.includes(k) ? color : ghost} />
        ))}
      </g>
    </svg>
  );
}

/* --------------------------------- time ---------------------------------- */

type Now = { h: number; m: number; s: number; weekday: string; day: string; month: string };

function makeReader(timeZone?: string) {
  const opts: Intl.DateTimeFormatOptions = {
    hourCycle: "h23",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    weekday: "short",
    day: "numeric",
    month: "short",
  };
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat("en-US", timeZone ? { ...opts, timeZone } : opts);
  } catch {
    fmt = new Intl.DateTimeFormat("en-US", opts);
  }
  return (d: Date): Now => {
    const p: Record<string, string> = {};
    for (const x of fmt.formatToParts(d)) if (x.type !== "literal") p[x.type] = x.value;
    return {
      h: parseInt(p.hour ?? "0", 10) % 24,
      m: parseInt(p.minute ?? "0", 10),
      s: parseInt(p.second ?? "0", 10),
      weekday: (p.weekday ?? "").toUpperCase(),
      day: p.day ?? "",
      month: (p.month ?? "").toUpperCase(),
    };
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/* -------------------------------------------------------------------------- */

export function FrostedDigitalClock({
  width = 640,
  faceColor = "#D0D0D0",
  frameColor = "#141414",
  digitColor = "#262626",
  glow = false,
  frost = 1.6,
  showFrostControl = true,
  showFocus = true,
  focusMinutes = 15,
  focusStep = 5,
  sound = true,
  onFocusComplete,
  onFocusChange,
  hour12 = false,
  showSeconds = true,
  showDate = true,
  blinkColon = true,
  clearOnHover = true,
  shadow = true,
  timeZone,
  backgroundColor,
  className,
  children,
  compact = false,
}: FrostedDigitalClockProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = `fdc${uid}`;
  const face = parseColor(faceColor, [208, 208, 208]);
  const frame = parseColor(frameColor, [20, 20, 20]);
  const digit = parseColor(digitColor, [38, 38, 38]);
  const maxW = clamp(width, 260, 1600);
  const faceIsLight = luma(face) > 120;
  const step = Math.round(clamp(focusStep, 1, 30));

  // visitors can override the frost with the slider; the prop resets it
  const [userFrost, setUserFrost] = React.useState(() => clamp(frost, 0, 3));
  React.useEffect(() => setUserFrost(clamp(frost, 0, 3)), [frost]);
  const fog = userFrost;

  /* ----------------------------- focus timer ----------------------------- */
  const [focusLen, setFocusLen] = React.useState(() => Math.round(clamp(focusMinutes, 1, 99)));
  const [focus, setFocus] = React.useState<FocusState>("off");
  const [remain, setRemain] = React.useState(() => Math.round(clamp(focusMinutes, 1, 99)) * 60000);
  const endAt = React.useRef(0);
  const chimeCtx = React.useRef<AudioContext | null>(null);
  const cb = React.useRef({ onFocusComplete, onFocusChange, sound });
  cb.current = { onFocusComplete, onFocusChange, sound };

  React.useEffect(() => {
    const m = Math.round(clamp(focusMinutes, 1, 99));
    setFocusLen(m);
    setFocus((f) => {
      if (f === "off") setRemain(m * 60000);
      return f;
    });
  }, [focusMinutes]);

  const changeFocus = (next: FocusState, ms: number) => {
    setFocus(next);
    setRemain(ms);
    cb.current.onFocusChange?.(next, ms);
  };

  const ensureAudio = () => {
    if (!cb.current.sound || typeof window === "undefined") return;
    try {
      if (!chimeCtx.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctx) chimeCtx.current = new Ctx();
      }
      if (chimeCtx.current?.state === "suspended") void chimeCtx.current.resume();
    } catch {
      /* sound is optional */
    }
  };

  const chime = () => {
    const ctx = chimeCtx.current;
    if (!cb.current.sound || !ctx) return;
    try {
      const t0 = ctx.currentTime + 0.02;
      [0, 0.42, 0.84].forEach((d, i) => {
        [1, 1.5, 2.01].forEach((ratio, j) => {
          const o = ctx.createOscillator();
          o.type = "sine";
          o.frequency.value = (i === 2 ? 784 : 659.25) * ratio;
          const g = ctx.createGain();
          const peak = [0.14, 0.05, 0.025][j];
          g.gain.setValueAtTime(0.0001, t0 + d);
          g.gain.exponentialRampToValueAtTime(peak, t0 + d + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 1.6);
          o.connect(g).connect(ctx.destination);
          o.start(t0 + d);
          o.stop(t0 + d + 1.7);
        });
      });
    } catch {
      /* sound is optional */
    }
  };

  const startFocus = () => {
    ensureAudio();
    const ms = focusLen * 60000;
    endAt.current = Date.now() + ms;
    changeFocus("running", ms);
  };
  const pauseFocus = () => {
    const ms = Math.max(0, endAt.current - Date.now());
    changeFocus("paused", ms);
  };
  const resumeFocus = () => {
    ensureAudio();
    endAt.current = Date.now() + remain;
    changeFocus("running", remain);
  };
  const resetFocus = () => changeFocus("off", focusLen * 60000);
  const adjustFocus = (dir: 1 | -1) => {
    const next =
      dir > 0
        ? Math.min(99, focusLen < step ? step : focusLen + step)
        : Math.max(1, focusLen - step < 1 ? 1 : focusLen - step);
    setFocusLen(next);
    setRemain(next * 60000);
  };

  // count down on whole-second boundaries of the remaining time
  React.useEffect(() => {
    if (focus !== "running") return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        changeFocus("done", 0);
        return;
      }
      setRemain(left);
      t = setTimeout(tick, (left % 1000 || 1000) + 4);
    };
    tick();
    const onVis = () => {
      if (!document.hidden) {
        clearTimeout(t);
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  React.useEffect(() => {
    if (focus !== "done") return;
    chime();
    cb.current.onFocusComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  React.useEffect(
    () => () => {
      chimeCtx.current?.close().catch(() => {});
      chimeCtx.current = null;
    },
    []
  );

  const boxRef = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(maxW);
  const [now, setNow] = React.useState<Now | null>(null);
  const [twelve, setTwelve] = React.useState(hour12);
  const [clear, setClear] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const touchTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => setTwelve(hour12), [hour12]);

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(!!mq?.matches);
    update();
    mq?.addEventListener?.("change", update);
    return () => mq?.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(1, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // tick on each second boundary
  React.useEffect(() => {
    const read = makeReader(timeZone);
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setNow(read(d));
      t = setTimeout(tick, 1000 - d.getMilliseconds() + 4);
    };
    tick();
    const onVis = () => {
      if (!document.hidden) {
        clearTimeout(t);
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [timeZone]);

  React.useEffect(() => () => {
    if (touchTimer.current) clearTimeout(touchTimer.current);
  }, []);

  /* ------------------------------ geometry ------------------------------ */
  const H = w / 2.45;
  const frameW = Math.max(3, w * 0.014);
  const radius = w * 0.06;
  // the glass clears while hovered, and when a focus session finishes
  const k = ((clear && clearOnHover) || focus === "done" ? 0.16 : 1) * fog;
  const ease = reduced ? "none" : "filter .7s cubic-bezier(.2,.7,.2,1), opacity .7s cubic-bezier(.2,.7,.2,1)";

  const digitH = H * 0.46;
  const secH = digitH * 0.42;
  const digitGap = digitH * 0.1;
  const color = css(digit);
  const ghost = alpha(digit, glow ? 0.06 : 0.035);
  const print = faceIsLight ? mix(face, BLACK, 0.5) : mix(face, WHITE, 0.55);

  const h = now ? (twelve ? ((now.h + 11) % 12) + 1 : now.h) : 0;
  const clockH = now ? (twelve ? String(h).padStart(2, " ") : pad(h)) : "  ";
  const clockM = now ? pad(now.m) : "  ";
  const ss = now ? pad(now.s) : "  ";
  const meridiem = now ? (now.h < 12 ? "AM" : "PM") : "";
  const clockLabel = now ? (twelve ? `${h}:${clockM} ${meridiem}` : `${clockH}:${clockM}`) : "";
  const dateText = now ? `${now.weekday} ${now.day} ${now.month}` : "";

  // in focus mode the big digits show MM:SS left
  const inFocus = focus !== "off";
  const secsLeft = Math.ceil(remain / 1000);
  const focusM = pad(Math.floor(secsLeft / 60));
  const focusS = pad(secsLeft % 60);
  const hh = inFocus ? focusM : clockH;
  const mm = inFocus ? focusS : clockM;
  const progress = inFocus ? 1 - remain / (focusLen * 60000) : 0;
  const focusWord = focus === "running" ? "FOCUS" : focus === "paused" ? "PAUSED" : "DONE";
  const label = inFocus
    ? `Focus timer, ${Number(focusM)} minutes ${Number(focusS)} seconds left${focus === "paused" ? ", paused" : focus === "done" ? ", finished" : ""}`
    : clockLabel
      ? `${clockLabel}${showDate && dateText ? `, ${dateText}` : ""}. Click to switch to ${twelve ? "24" : "12"}-hour time`
      : "Clock";

  const glowShadow = glow
    ? ` drop-shadow(0 0 ${(w * 0.01).toFixed(1)}px ${alpha(digit, 0.75)}) drop-shadow(0 0 ${(w * 0.03).toFixed(1)}px ${alpha(digit, 0.45)})`
    : "";

  // controls echo the clock itself: milky face, dark frame
  const primaryBtn: React.CSSProperties = {
    height: 40,
    padding: "0 18px",
    borderRadius: 999,
    background: `linear-gradient(180deg, ${mix(face, WHITE, 0.25)}, ${css(face)})`,
    color: faceIsLight ? mix(frame, BLACK, 0.2) : mix(face, WHITE, 0.85),
    border: `2px solid ${css(frame)}`,
    boxShadow: "0 1px 0 rgba(255,255,255,.35) inset, 0 6px 14px -8px rgba(0,0,0,.45)",
  };
  const secondaryBtn = (size?: number): React.CSSProperties => ({
    height: size ?? 40,
    width: size,
    padding: size ? 0 : "0 16px",
    borderRadius: 999,
    background: "color-mix(in oklab, currentColor 5%, transparent)",
    color: "inherit",
    border: "1.5px solid color-mix(in oklab, currentColor 22%, transparent)",
  });

  // digits are drawn twice: a deep, soft copy and a fainter, sharper one closer to the glass
  const digitsRow = (blur: number, opacity: number, withGlow: boolean) => (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: `blur(${(blur * k).toFixed(2)}px)${withGlow ? glowShadow : ""}`,
        opacity,
        transition: ease,
        pointerEvents: "none",
      }}
    >
      <div
        className={focus === "done" && !reduced ? `${c}-done` : undefined}
        style={{ display: "flex", alignItems: "flex-end", gap: digitGap, transform: `translateY(${H * (showDate || inFocus ? -0.035 : 0)}px)` }}
      >
        <Digit ch={hh[0]} height={digitH} color={color} ghost={ghost} />
        <Digit ch={hh[1]} height={digitH} color={color} ghost={ghost} />
        <div
          className={blinkColon && !reduced && (focus === "off" || focus === "running") ? `${c}-colon` : undefined}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: digitH * 0.5,
            alignSelf: "center",
            margin: `0 ${digitGap * 0.4}px`,
          }}
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              style={{
                width: digitH * 0.1,
                height: digitH * 0.1,
                borderRadius: digitH * 0.02,
                background: color,
                transform: `translateX(${i ? -digitH * 0.03 : digitH * 0.03}px)`,
              }}
            />
          ))}
        </div>
        <Digit ch={mm[0]} height={digitH} color={color} ghost={ghost} />
        <Digit ch={mm[1]} height={digitH} color={color} ghost={ghost} />
        {showSeconds && !inFocus ? (
          <div style={{ display: "flex", gap: secH * 0.12, marginLeft: digitGap * 0.9 }}>
            <Digit ch={ss[0]} height={secH} color={color} ghost={ghost} />
            <Digit ch={ss[1]} height={secH} color={color} ghost={ghost} />
          </div>
        ) : null}
      </div>
      {inFocus ? (
        // progress bar, lit from the left as the session runs
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: H * 0.22,
            width: digitH * 2.9,
            height: Math.max(2, digitH * 0.05),
            marginLeft: -digitH * 1.45,
            borderRadius: digitH * 0.03,
            background: ghost,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: color,
              transformOrigin: "0 50%",
              transform: `scaleX(${Math.min(1, Math.max(0, progress)).toFixed(4)})`,
              transition: reduced ? "none" : "transform 1s linear",
            }}
          />
        </div>
      ) : null}
    </div>
  );

  return (
    <section
      className={["relative w-full overflow-hidden text-foreground", backgroundColor ? "" : "bg-background", className].filter(Boolean).join(" ")}
      style={{
        background: backgroundColor || undefined,
        position: "relative",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? "0" : "clamp(32px, 7vw, 96px) 20px",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style>{`
@keyframes ${c}-blink{0%,45%{opacity:1}55%,100%{opacity:.18}}
@keyframes ${c}-done{0%,60%{opacity:1}70%,100%{opacity:.12}}
.${c}-colon{animation:${c}-blink 1s ease-in-out infinite}
.${c}-done{animation:${c}-done 1.2s steps(1) infinite}
.${c}-btn{appearance:none;-webkit-appearance:none;border:0;padding:0;margin:0;background:none;display:block;cursor:pointer;-webkit-tap-highlight-color:transparent}
.${c}-btn:focus-visible,.${c}-ctl:focus-visible,.${c}-range:focus-visible{outline:2px solid ${alpha(frame, 0.9)};outline-offset:3px}
.${c}-ctl{appearance:none;-webkit-appearance:none;margin:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;font:600 13px/1 ${SANS};letter-spacing:.01em;white-space:nowrap;transition:transform .08s ease-out,filter .2s,background .2s;-webkit-tap-highlight-color:transparent}
.${c}-ctl:hover:not(:disabled){filter:brightness(1.06)}
.${c}-ctl:active:not(:disabled){transform:translateY(1px)}
.${c}-ctl:disabled{opacity:.38;cursor:default}
.${c}-range{-webkit-appearance:none;appearance:none;width:104px;height:4px;border-radius:4px;color:inherit;background:linear-gradient(90deg, currentColor 0 var(--p), color-mix(in oklab, currentColor 20%, transparent) var(--p) 100%);cursor:pointer;margin:0}
.${c}-range::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:${css(face)};border:2px solid currentColor;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.${c}-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:${css(face)};border:2px solid currentColor;box-shadow:0 1px 3px rgba(0,0,0,.25)}
@media (prefers-reduced-motion: reduce){.${c}-colon,.${c}-done{animation:none}}
`}</style>
      <div
        ref={boxRef}
        style={{ position: "relative", width: `min(${maxW}px, 100%)`, aspectRatio: "2.45 / 1" }}
      >
        {shadow ? (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "6%",
              right: "6%",
              bottom: -H * 0.07,
              height: H * 0.14,
              borderRadius: "50%",
              background: "radial-gradient(ellipse at center, rgba(0,0,0,.3) 0%, rgba(0,0,0,.1) 45%, rgba(0,0,0,0) 72%)",
              filter: `blur(${(w * 0.01).toFixed(1)}px)`,
              pointerEvents: "none",
            }}
          />
        ) : null}

        <button
          type="button"
          className={`${c}-btn`}
          role="timer"
          aria-live="off"
          aria-label={label}
          data-clear={clear || focus === "done" ? "true" : "false"}
          data-format={twelve ? "12" : "24"}
          data-focus={focus}
          onClick={() => {
            // clock: switch 12/24h. Focus: pause, resume, or dismiss when done.
            if (focus === "off") setTwelve((v) => !v);
            else if (focus === "running") pauseFocus();
            else if (focus === "paused") resumeFocus();
            else resetFocus();
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setClear(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setClear(false);
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse") return;
            setClear(true);
            if (touchTimer.current) clearTimeout(touchTimer.current);
            touchTimer.current = setTimeout(() => setClear(false), 2600);
          }}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        >
          {/* frame */}
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: radius,
              background: `linear-gradient(165deg, ${mix(frame, WHITE, 0.16)} 0%, ${css(frame)} 35%, ${mix(frame, BLACK, 0.4)} 100%)`,
              boxShadow: `0 ${w * 0.003}px ${w * 0.008}px rgba(0,0,0,.25), 0 ${w * 0.02}px ${w * 0.04}px -${w * 0.02}px rgba(0,0,0,.35)`,
            }}
          />

          {/* glass */}
          <span
            style={{
              position: "absolute",
              inset: frameW,
              borderRadius: Math.max(2, radius - frameW),
              overflow: "hidden",
              isolation: "isolate",
              background: `radial-gradient(ellipse 75% 70% at 50% 48%, ${mix(face, faceIsLight ? WHITE : BLACK, 0.04)} 0%, ${css(face)} 55%, ${mix(face, BLACK, 0.08)} 88%, ${mix(face, BLACK, 0.3)} 100%)`,
            }}
          >
            {digitsRow(w * 0.026, glow ? 0.85 : 0.7, glow)}
            {digitsRow(w * 0.0068, glow ? 0.75 : 0.5, false)}

            {/* frost: haze, inner edge shading, grain */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "inherit",
                background: `linear-gradient(180deg, ${alpha(mixRGB(face, WHITE, 0.3), 0.18)} 0%, ${alpha(face, 0)} 45%)`,
                boxShadow: `inset 0 0 ${w * 0.03}px ${alpha(mixRGB(face, BLACK, 0.35), 0.35)}, inset 0 ${w * 0.004}px ${w * 0.008}px ${alpha(BLACK, 0.18)}`,
                opacity: 0.4 + 0.6 * Math.min(1, k),
                transition: ease,
                pointerEvents: "none",
              }}
            />
            {/* past 1, extra frost turns the glass milkier, not just blurrier */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background: alpha(mixRGB(face, WHITE, faceIsLight ? 0.35 : 0.08), 1),
                opacity: Math.min(0.42, Math.max(0, k - 1) * 0.24),
                transition: ease,
                pointerEvents: "none",
              }}
            />
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: GRAIN,
                backgroundSize: "220px 220px",
                opacity: 0.5 * Math.min(1, fog),
                mixBlendMode: faceIsLight ? "multiply" : "screen",
                pointerEvents: "none",
              }}
            />

            {/* printed on the glass, so always sharp */}
            {inFocus ? (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "8%",
                  right: "8%",
                  bottom: H * 0.1,
                  display: "flex",
                  justifyContent: "space-between",
                  font: `600 ${Math.max(9, w * 0.019).toFixed(1)}px/1 ${MONO}`,
                  letterSpacing: "0.22em",
                  color: print,
                  pointerEvents: "none",
                }}
              >
                <span>{`${focusLen} MIN`}</span>
                <span>{focusWord}</span>
              </span>
            ) : showDate || twelve ? (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "8%",
                  right: "8%",
                  bottom: H * 0.1,
                  display: "flex",
                  justifyContent: "space-between",
                  font: `600 ${Math.max(9, w * 0.019).toFixed(1)}px/1 ${MONO}`,
                  letterSpacing: "0.22em",
                  color: print,
                  pointerEvents: "none",
                }}
              >
                <span>{showDate ? dateText : ""}</span>
                <span>{twelve ? meridiem : "24H"}</span>
              </span>
            ) : null}

            {/* sheen */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(160deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 72%, rgba(255,255,255,.05) 100%)",
                pointerEvents: "none",
              }}
            />
          </span>
        </button>
      </div>

      {/* ------------------------- focus + frost controls ------------------------ */}
      {showFocus || showFrostControl ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px 22px",
            marginTop: Math.max(36, H * 0.22),
            width: `min(${maxW}px, 100%)`,
          }}
        >
          {showFocus ? (
            <div role="group" aria-label="Focus timer" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {focus === "off" ? (
                <>
                  <button
                    type="button"
                    className={`${c}-ctl`}
                    aria-label={`Shorter focus session, ${focusLen} minutes`}
                    disabled={focusLen <= 1}
                    onClick={() => adjustFocus(-1)}
                    style={secondaryBtn(38)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M5 12h14" />
                    </svg>
                  </button>
                  <span
                    aria-live="polite"
                    style={{ minWidth: 64, textAlign: "center", font: `600 14px/1 ${MONO}`, letterSpacing: "0.04em" }}
                  >
                    {focusLen} min
                  </span>
                  <button
                    type="button"
                    className={`${c}-ctl`}
                    aria-label={`Longer focus session, ${focusLen} minutes`}
                    disabled={focusLen >= 99}
                    onClick={() => adjustFocus(1)}
                    style={secondaryBtn(38)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                  <button type="button" className={`${c}-ctl`} onClick={startFocus} style={{ ...primaryBtn, marginLeft: 6 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                    Start focus
                  </button>
                </>
              ) : (
                <>
                  {focus !== "done" ? (
                    <button
                      type="button"
                      className={`${c}-ctl`}
                      onClick={focus === "running" ? pauseFocus : resumeFocus}
                      style={{ ...primaryBtn, minWidth: 112 }}
                    >
                      {focus === "running" ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <rect x="5" y="4" width="5" height="16" rx="1" />
                          <rect x="14" y="4" width="5" height="16" rx="1" />
                        </svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M7 4.5v15l13-7.5z" />
                        </svg>
                      )}
                      {focus === "running" ? "Pause" : "Resume"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`${c}-ctl`}
                    onClick={resetFocus}
                    style={focus === "done" ? { ...primaryBtn, minWidth: 112 } : secondaryBtn()}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    {focus === "done" ? "Done · back to clock" : "Reset"}
                  </button>
                </>
              )}
            </div>
          ) : null}

          {showFrostControl ? (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 10, font: `600 11px/1 ${MONO}`, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.8 }}>
              Frost
              <input
                type="range"
                className={`${c}-range`}
                min={0}
                max={3}
                step={0.05}
                value={userFrost}
                aria-label="Frost amount"
                onChange={(e) => setUserFrost(clamp(parseFloat(e.target.value), 0, 3))}
                style={{ ["--p" as string]: `${(userFrost / 3) * 100}%` } as React.CSSProperties}
              />
            </label>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export default FrostedDigitalClock;
