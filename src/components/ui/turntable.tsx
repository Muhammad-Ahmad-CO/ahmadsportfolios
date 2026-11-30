"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  Turntable                                                                  */
/*  A direct-drive record player built in real CSS 3D. Press START and the     */
/*  platter spins up while the tonearm swings over and drops into the lead-in. */
/*  The record plays a synthesised side of three lo-fi tracks with crackle;    */
/*  the arm follows the groove. Drag the arm to any groove, lift it with the   */
/*  cue lever, ride the pitch fader, switch 33/45, or press STOP to hear the   */
/*  record wind down. The clear dust cover opens and closes.                   */
/* -------------------------------------------------------------------------- */

/** One track on a swappable disc (Task 23). `chords`/`bass` are optional:
    a track without them plays the default lo-fi progression of its style. */
export interface DiscTrack {
  title: string;
  bpm: number;
  style?: 0 | 1 | 2;
  chords?: number[][];
  bass?: number[];
  scale?: number[];
  /** Real audio file for this track (same-origin URL). With duration set, the track plays the file instead of the synth. */
  audioSrc?: string;
  /** File length in seconds (exact). Required with audioSrc. */
  duration?: number;
}

export interface TurntableProps {
  /** Wooden base (sides and front). */
  plinthColor?: string;
  /** Top plate. */
  topColor?: string;
  /** Aluminium platter rim. */
  platterColor?: string;
  /** Vinyl. */
  recordColor?: string;
  /** Record label paper. */
  labelColor?: string;
  /** Poster image for the disc (Task 23/24). It becomes the record face —
      a picture disc, photo edge to edge — and carries the disc's print
      (title on an arc, credits round the rim, discBrand below the hub),
      exactly like the disc in the Disc Cascade above the player. */
  labelImage?: string;
  /** Brand printed on the picture disc, e.g. "side/b" (the cascade's brand). */
  discBrand?: string;
  /** Fine print round the picture disc's bottom rim, e.g. the record's
      credits ("SIDE A ASCENT · YEAR 2018 · LENGTH 41 MIN"). */
  discFine?: string;
  /** How the disc title is printed: "arc" follows the top of the disc,
      "block" stacks it above the hub. Matches the cascade's labelStyle. */
  discLabelStyle?: "arc" | "block";
  /** Tonearm metal. */
  armColor?: string;
  /** Lights, strobe and cartridge. */
  accentColor?: string;
  /** Tint of the clear dust cover. */
  lidColor?: string;
  /** Background behind the turntable. Leave it unset to follow the theme (bg-background); "transparent" drops it. */
  backgroundColor?: string;
  /** Wordmark on the plate, front and label. */
  brandName?: string;
  /** Model name. */
  modelName?: string;
  /** Artist printed on the label. */
  artistName?: string;
  /** First track on the record. */
  trackTitle?: string;
  /** Tempo of the first track. */
  bpm?: number;
  /** The disc's own tracks (Task 23). When set (1–3 tracks), they replace
      the default three-song side, so changing the disc changes the music. */
  tracks?: DiscTrack[];
  /** Platter speed: 33 or 45 rpm. */
  speed?: number;
  /** Rendered width in px (the turntable scales to fit smaller screens). */
  size?: number;
  /** Show the clear dust cover. */
  showLid?: boolean;
  /** Dust cover open. */
  lidOpen?: boolean;
  /** Lift the arm and return it to the rest at the end of the side. */
  autoReturn?: boolean;
  /** Press START on mount (sound starts after the first click; ignored with prefers-reduced-motion). */
  autoPlay?: boolean;
  /** Play the record through the speakers. */
  sound?: boolean;
  /** Called when music starts or stops coming out of the groove. */
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
  /** Rendered under the turntable. */
  children?: React.ReactNode;
}

type RGB = [number, number, number];

/* ------------------------------ colour helpers ----------------------------- */

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  const c = input.trim();
  const hex = c.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length >= 6) {
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const p = rgb[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3 && p.slice(0, 3).every((n) => Number.isFinite(n))) return [p[0], p[1], p[2]];
  }
  return fallback;
}

function mix(a: RGB, b: RGB, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const r = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `rgb(${r[0]},${r[1]},${r[2]})`;
}

function alpha(a: RGB, o: number): string {
  return `rgba(${a[0]},${a[1]},${a[2]},${o})`;
}

const luma = (c: RGB) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

const clamp = (n: number, lo: number, hi: number) =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;

function noiseUri(fx: number, fy: number, seed: number, k: number, b: number, light: boolean, w: number, h: number) {
  const c = light ? 1 : 0;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>` +
    `<filter id='n' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${fx} ${fy}' numOctaves='3' seed='${seed}' stitchTiles='stitch'/>` +
    `<feColorMatrix values='0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 0 ${c} ${k} 0 0 0 ${b}'/>` +
    `</filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%2523/g, "%23")}")`;
}
const MATTE = noiseUri(0.9, 0.9, 3, 0.3, -0.12, true, 160, 160);
const PAPER = noiseUri(0.7, 0.7, 9, 0.35, -0.1, false, 120, 120);
const GRAIN_H = noiseUri(0.0025, 0.32, 11, 1.1, -0.42, false, 720, 140);
const GRAIN_V = noiseUri(0.32, 0.0025, 12, 1.1, -0.42, false, 140, 520);

/* --------------------------------- geometry -------------------------------- */

const W = 720; // plinth width
const D = 500; // plinth depth
const H = 46; // plinth height
const CH = 5; // bevel on the top edges
const FH = H - CH;
const FOOT = 9;
const TILT_X = 40;
const BASE_W = 820;

const PC = { x: 262, y: 252 }; // platter centre
const PLAT_R = 200;
const MAT_R = 190;
const REC_R = 186;
const LABEL_R = 50;
const R_LEAD = 182; // lead-in starts
const R_MUSIC = 178; // first track starts
const R_IN = 66; // last track ends
const R_LOCK = 57; // locked groove

const PIV = { x: 602, y: 112 }; // tonearm pivot
const ARM_L = 318; // pivot to stylus
const PHI0 = (Math.atan2(PC.y - PIV.y, PC.x - PIV.x) * 180) / Math.PI;
const PDIST = Math.hypot(PC.x - PIV.x, PC.y - PIV.y);
const LIFT = 9; // cue lift height
const LID_OPEN = 84; // dust cover opening angle
const LOWER_S = 0.45; // cue damping time
const ARM_Z = 26; // tube height over the plate when lowered

/** Groove radius under the stylus for an arm angle (degrees off the pivot→spindle line). */
function rOfTheta(th: number) {
  const c = Math.cos((th * Math.PI) / 180);
  return Math.sqrt(Math.max(0, PDIST * PDIST + ARM_L * ARM_L - 2 * PDIST * ARM_L * c));
}
function thetaOfR(r: number) {
  const c = (PDIST * PDIST + ARM_L * ARM_L - r * r) / (2 * PDIST * ARM_L);
  return (Math.acos(clamp(c, -1, 1)) * 180) / Math.PI;
}
const TH_MIN = thetaOfR(R_LOCK - 1);
const TH_LEAD = thetaOfR(R_LEAD - 0.5);
const TH_MUSIC = thetaOfR(R_MUSIC); // first track starts (file discs cue straight here)
const TH_REST = 50;
const ALPHA_REST = PHI0 - TH_REST;
const REST_POST = {
  x: PIV.x + 262 * Math.cos((ALPHA_REST * Math.PI) / 180),
  y: PIV.y + 262 * Math.sin((ALPHA_REST * Math.PI) / 180),
};

const P3D: React.CSSProperties = { position: "absolute", transformStyle: "preserve-3d" };
const ABS: React.CSSProperties = { position: "absolute" };
const FONT = "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif";

/** Place a plane on the plate by its centre; z lifts it off the surface. */
function at(x: number, y: number, w: number, h: number, z = 0, extra = ""): React.CSSProperties {
  return {
    ...ABS,
    left: x - w / 2,
    top: y - h / 2,
    width: w,
    height: h,
    transform: `translateZ(${z}px) ${extra}`.trim(),
  };
}

/* ---------------------------------- record --------------------------------- */
/*  Side A: lead-in, three tracks with short gaps, run-out, locked groove.     */
/*  Record time (seconds at the cut speed) maps linearly onto the groove.      */

const T_LEAD = 2.4;
const GAP = 2.6;
const T_RUNOUT = 3.2;
const REV_S = 1.8; // one revolution at 33⅓, in record seconds

type Song = { title: string; bpm: number; bars: number; style: 0 | 1 | 2; chords: number[][]; bass: number[]; scale?: number[]; seconds?: number; audioSrc?: string };
type Seg = Song & { start: number; end: number; sx: number; steps: number };
type Timeline = { segs: Seg[]; musicEnd: number; end: number };

function buildTimeline(songs: Song[]): Timeline {
  let t = T_LEAD;
  const segs = songs.map((s, i) => {
    // A file-backed song plays its real audio: its length is the file's
    // duration (steps 0 so the synth scheduler never fires for it).
    const sx = s.seconds ? 1 : 60 / s.bpm / 4;
    const steps = s.seconds ? 0 : s.bars * 16;
    const dur = s.seconds ?? steps * sx;
    const seg: Seg = { ...s, start: t, end: t + dur, sx, steps };
    t = seg.end + (i < songs.length - 1 ? GAP : 0);
    return seg;
  });
  const musicEnd = t + 1.5; // let the last chord ring out
  return { segs, musicEnd, end: musicEnd + T_RUNOUT };
}

function rOfTau(tl: Timeline, tau: number) {
  if (tau <= 0) return R_LEAD;
  if (tau < T_LEAD) return R_LEAD - ((R_LEAD - R_MUSIC) * tau) / T_LEAD;
  if (tau < tl.musicEnd) return R_MUSIC - ((R_MUSIC - R_IN) * (tau - T_LEAD)) / (tl.musicEnd - T_LEAD);
  if (tau < tl.end) return R_IN - ((R_IN - R_LOCK) * (tau - tl.musicEnd)) / T_RUNOUT;
  return R_LOCK;
}

function tauOfR(tl: Timeline, r: number) {
  if (r >= R_LEAD) return 0;
  if (r > R_MUSIC) return ((R_LEAD - r) / (R_LEAD - R_MUSIC)) * T_LEAD;
  if (r > R_IN) return T_LEAD + ((R_MUSIC - r) / (R_MUSIC - R_IN)) * (tl.musicEnd - T_LEAD);
  if (r > R_LOCK) return tl.musicEnd + ((R_IN - r) / (R_IN - R_LOCK)) * T_RUNOUT;
  return tl.end;
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------------------------- sound ---------------------------------- */

type Src = OscillatorNode | AudioBufferSourceNode;
type V = {
  ctx: AudioContext;
  out: AudioNode;
  noise: AudioBuffer;
  k: number; // frequency scale (speed and pitch)
  c: number; // detune in cents (motor spin-up / wind-down)
  reg: (n: Src, end: number) => void;
};

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

function env(ctx: AudioContext, t: number, peak: number, a: number, d: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}

function osc(v: V, type: OscillatorType, f: number, t: number, end: number, dest: AudioNode) {
  const o = v.ctx.createOscillator();
  o.type = type;
  o.frequency.value = f * v.k;
  o.detune.value = v.c;
  o.connect(dest);
  o.start(t);
  o.stop(end);
  v.reg(o, end);
  return o;
}

function noiseSrc(v: V, t: number, end: number, dest: AudioNode) {
  const s = v.ctx.createBufferSource();
  s.buffer = v.noise;
  s.playbackRate.value = v.k;
  if (s.detune) s.detune.value = v.c;
  s.connect(dest);
  s.start(t, Math.random() * 1.5);
  s.stop(end);
  v.reg(s, end);
  return s;
}

function kick(v: V, t: number, vel: number) {
  const g = env(v.ctx, t, 0.85 * vel, 0.003, 0.3);
  g.connect(v.out);
  const o = osc(v, "sine", 118, t, t + 0.36, g);
  o.frequency.setValueAtTime(118 * v.k, t);
  o.frequency.exponentialRampToValueAtTime(44 * v.k, t + 0.13);
}

function snare(v: V, t: number, vel: number) {
  const bp = v.ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800 * v.k;
  bp.Q.value = 0.7;
  const g = env(v.ctx, t, 0.28 * vel, 0.002, 0.16);
  bp.connect(g).connect(v.out);
  noiseSrc(v, t, t + 0.22, bp);
  const g2 = env(v.ctx, t, 0.09 * vel, 0.002, 0.07);
  g2.connect(v.out);
  osc(v, "triangle", 182, t, t + 0.1, g2);
}

function hat(v: V, t: number, open: boolean, vel: number) {
  const hp = v.ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 7200;
  const g = env(v.ctx, t, 0.05 * vel, 0.002, open ? 0.12 : 0.03);
  hp.connect(g).connect(v.out);
  noiseSrc(v, t, t + (open ? 0.16 : 0.06), hp);
}

function keys(v: V, t: number, notes: number[], dur: number, vel: number) {
  const lp = v.ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  lp.connect(v.out);
  notes.forEach((n, i) => {
    const f = midi(n);
    const tt = t + i * 0.006; // a gently rolled chord
    const g1 = env(v.ctx, tt, 0.05 * vel, 0.008, dur);
    g1.connect(lp);
    osc(v, "sine", f, tt, tt + dur + 0.05, g1);
    const g2 = env(v.ctx, tt, 0.012 * vel, 0.002, 0.28);
    g2.connect(lp);
    osc(v, "sine", f * 3.98, tt, tt + 0.32, g2);
    const g3 = env(v.ctx, tt, 0.014 * vel, 0.01, dur * 0.8);
    g3.connect(lp);
    osc(v, "triangle", f * 1.003, tt, tt + dur, g3);
  });
}

function bass(v: V, t: number, n: number, dur: number, vel: number) {
  const f = midi(n);
  const lp = v.ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 560;
  lp.connect(v.out);
  const g = env(v.ctx, t, 0.34 * vel, 0.01, dur);
  g.connect(lp);
  osc(v, "triangle", f, t, t + dur + 0.04, g);
  const g2 = env(v.ctx, t, 0.07 * vel, 0.01, dur * 0.7);
  g2.connect(v.out);
  osc(v, "sine", f * 2, t, t + dur, g2);
}

function lead(v: V, t: number, n: number, dur: number, vel: number) {
  const lp = v.ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1700;
  lp.connect(v.out);
  const g = env(v.ctx, t, 0.05 * vel, 0.02, dur);
  g.connect(lp);
  osc(v, "triangle", midi(n), t, t + dur + 0.05, g);
}

function pop(v: V, t: number, amt: number) {
  const hp = v.ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1400;
  const g = env(v.ctx, t, amt, 0.0004, 0.006);
  hp.connect(g).connect(v.out);
  noiseSrc(v, t, t + 0.012, hp);
}

/** Schedule one sixteenth of a song. `sx` is the real length of a sixteenth. */
function songStep(sg: Seg, v: V, n: number, t: number, sx: number) {
  const bar = Math.floor(n / 16);
  const step = n % 16;
  const beat = sx * 4;
  const intro = bar < 2;
  const outro = bar >= sg.bars - 1;
  const ci = bar % 4;
  const chord = sg.chords[ci];
  const root = sg.bass[ci];
  const hum = 0.88 + 0.24 * hash(n * 3.17 + sg.bpm);
  const drums = !intro && !outro;

  if (sg.style === 0) {
    if (drums) {
      if (step === 0) kick(v, t, 0.95);
      if (step === 7) kick(v, t, 0.55 * hum);
      if (step === 10) kick(v, t, 0.8 * hum);
      if (step === 4 || step === 12) snare(v, t, 0.9 * hum);
      if (step % 2 === 0) hat(v, t, false, (step % 4 === 0 ? 0.55 : 0.38) * hum);
      if (step === 14 && bar % 2 === 1) hat(v, t, true, 0.35);
      if (step === 0) bass(v, t, root, beat * 1.4, 1);
      if (step === 7) bass(v, t, root + 12, beat * 0.35, 0.6);
      if (step === 10) bass(v, t, root + 7, beat * 0.9, 0.8);
    } else if (step % 4 === 2) hat(v, t, false, 0.22);
    if (step === 0) keys(v, t, chord, beat * (outro ? 4 : 2.6), intro ? 0.75 : 1);
    if (step === 11 && !outro) keys(v, t, chord, beat * 0.9, 0.55 * hum);
  } else if (sg.style === 1) {
    if (drums) {
      if (step === 0 || step === 8) kick(v, t, step === 0 ? 0.95 : 0.8);
      if (step === 10) kick(v, t, 0.6 * hum);
      if (step === 4 || step === 12) snare(v, t, 0.85 * hum);
      if (step === 15) snare(v, t, 0.22);
      if (step % 2 === 0) hat(v, t, step === 6, 0.5 * hum);
      else hat(v, t, false, 0.18 * hum);
      if (step === 0) bass(v, t, root, beat * 0.75, 1);
      if (step === 6) bass(v, t, root, beat * 0.45, 0.7);
      if (step === 8) bass(v, t, root + 12, beat * 0.45, 0.65);
      if (step === 14) bass(v, t, root + 2, beat * 0.25, 0.5);
    } else if (step % 4 === 0) hat(v, t, false, 0.2);
    if (step === 0) keys(v, t, chord, beat * (outro ? 4 : 0.9), 0.95);
    if (step === 6 && !outro) keys(v, t, chord, beat * 0.5, 0.6 * hum);
    if (step === 12 && !outro) keys(v, t, chord, beat * 1.1, 0.75 * hum);
  } else {
    if (drums) {
      if (step === 0) kick(v, t, 0.95);
      if (step === 10) kick(v, t, 0.7 * hum);
      if (step === 8) snare(v, t, 0.85 * hum);
      if (step % 2 === 0) hat(v, t, false, 0.32 * hum);
      if (step === 0) bass(v, t, root, beat * 2, 1);
      if (step === 10) bass(v, t, root + 7, beat * 1, 0.7);
    }
    if (step === 0) keys(v, t, chord, beat * (outro ? 5 : 3.8), 0.85);
    const sc = sg.scale;
    if (sc && bar >= 4 && !outro && [2, 6, 7, 11, 14].includes(step)) {
      const h = hash(bar * 16 + step + 0.5);
      if (h < 0.72) lead(v, t, sc[Math.floor(hash(bar * 31 + step) * sc.length)], beat * 0.8, 0.8 + 0.3 * h);
    }
  }
}

/** Walk the sixteenths in the record-time window [a, b). */
function forSteps(tl: Timeline, a: number, b: number, cb: (sg: Seg, n: number, tau: number) => void) {
  for (const sg of tl.segs) {
    if (b <= sg.start || a >= sg.end) continue;
    let n = Math.max(0, Math.floor((a - sg.start) / sg.sx) - 1);
    for (; n < sg.steps; n++) {
      const tau = sg.start + (n + (n % 2 ? 0.16 : 0)) * sg.sx; // lazy swing
      if (tau >= b) break;
      if (tau >= a) cb(sg, n, tau);
    }
  }
}

/** Surface noise: the same crackles sit at the same places on the record. */
function forPops(a: number, b: number, cb: (tau: number, amt: number) => void) {
  const RATE = 9;
  for (let k = Math.floor(a * RATE) - 1; k < b * RATE; k++) {
    const h = hash(k);
    if (h > 0.55) continue;
    const tau = (k + hash(k + 0.5)) / RATE;
    if (tau < a || tau >= b) continue;
    cb(tau, h < 0.025 ? 0.2 : 0.012 + 0.035 * hash(k + 0.3));
  }
}

function thump(ctx: AudioContext, dest: AudioNode, t: number, vel: number) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(80, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.1);
  const g = env(ctx, t, 0.4 * vel, 0.003, 0.12);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + 0.16);
}

function click(ctx: AudioContext, noise: AudioBuffer, dest: AudioNode, t: number, vel: number, hpHz = 1800) {
  const s = ctx.createBufferSource();
  s.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = hpHz;
  const g = env(ctx, t, vel, 0.0005, 0.012);
  s.connect(hp).connect(g).connect(dest);
  s.start(t, Math.random());
  s.stop(t + 0.03);
}

/* --------------------------------- sub parts ------------------------------- */

function Label({
  x,
  y,
  text,
  color,
  size = 7,
  w = 80,
  align = "center",
  weight = 700,
  spacing = "0.14em",
  z = 0.3,
}: {
  x: number;
  y: number;
  text: string;
  color: string;
  size?: number;
  w?: number;
  align?: "center" | "left" | "right";
  weight?: number;
  spacing?: string;
  z?: number;
}) {
  const left = align === "center" ? x - w / 2 : align === "left" ? x : x - w;
  return (
    <div
      aria-hidden="true"
      style={{
        ...ABS,
        left,
        top: y - size / 2,
        width: w,
        textAlign: align,
        font: `${weight} ${size}px/1 ${FONT}`,
        letterSpacing: spacing,
        color,
        whiteSpace: "nowrap",
        transform: `translateZ(${z}px)`,
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
}

/** A cylinder seen from above: stacked discs from z0 to z1. */
function Stack({
  x,
  y,
  w,
  h,
  z0,
  z1,
  n,
  color,
  radius = "50%",
  extra = "",
  top,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z0: number;
  z1: number;
  n: number;
  color: (k: number) => string;
  radius?: string | number;
  extra?: string;
  top?: string;
}) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const z = z0 + ((z1 - z0) * k) / Math.max(1, n - 1);
        return (
          <div
            key={k}
            aria-hidden="true"
            style={{
              ...at(x, y, w, h, z, extra),
              borderRadius: radius,
              background: k === n - 1 && top ? top : color(k),
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
}

const nowS = () => (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

type Move = { from: number; to: number; t0: number; dur: number; then?: () => void };

/* ------------------------- picture-disc print ------------------------- */
/* The print on a picture disc, ported from the Disc Cascade's Print so the
   disc on the player carries exactly the same print as the disc in the
   cascade above it: the title on an arc at the top (or stacked above the
   hub for "block"), the credits round the bottom rim, the brand below the
   hub. A dark halo keeps the print legible over busy photos. It lives
   inside the spinning record, so it turns with the vinyl like real print. */

function discFitSize(chars: number, room: number, max: number): number {
  return Math.max(6, Math.min(max, room / (Math.max(chars, 1) * 0.56)));
}
function discTextWidth(chars: number, fs: number): number {
  return Math.max(chars, 1) * fs * 0.56;
}
function discWrapLabel(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const w of text.trim().split(/\s+/)) {
    if (!w) continue;
    if (cur && (cur + " " + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + " " + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function DiscPrint({
  title,
  labelStyle,
  fine,
  mark,
  uid,
}: {
  title: string;
  labelStyle: "arc" | "block";
  fine?: string;
  mark?: string;
  uid: string;
}) {
  const label = (title || "").toUpperCase();
  const fineText = (fine || "").toUpperCase();
  const ink = "#ecebe7";
  const halo = "rgba(0,0,0,.45)";
  const ring = (w: number) => ({ stroke: halo, strokeWidth: w, strokeLinejoin: "round" as const, paintOrder: "stroke" as const });
  const stroke = ring(2.4);
  const small = ring(1.2);
  let headline: React.ReactNode = null;
  if (label && labelStyle === "arc") {
    const fs = discFitSize(label.length, 226 * 0.86, 21);
    headline = (
      <text fill={ink} fontSize={fs.toFixed(2)} fontWeight="700" textAnchor="middle" textLength={discTextWidth(label.length, fs).toFixed(1)} lengthAdjust="spacingAndGlyphs" {...stroke}>
        <textPath href={"#" + uid + "top"} startOffset="50%">
          {label}
        </textPath>
      </text>
    );
  } else if (label) {
    const ls = discWrapLabel(label, 11).slice(0, 3);
    const fs = Math.min(discFitSize(Math.max(...ls.map((l) => l.length)), 112, 20), 32 / (ls.length * 0.98));
    const lh = fs * 0.98;
    const y0 = 58 - (ls.length - 1) * lh;
    headline = (
      <g fill={ink} fontSize={fs.toFixed(2)} fontWeight="700" {...stroke}>
        {ls.map((l, k) => {
          const y = y0 + k * lh;
          const room = 2 * Math.sqrt(Math.max(0, 86 * 86 - (100 - y + fs * 0.35) ** 2));
          return (
            <text key={k} x="100" y={y.toFixed(2)} textAnchor="middle" textLength={Math.min(discTextWidth(l.length, fs), room).toFixed(1)} lengthAdjust="spacingAndGlyphs">
              {l}
            </text>
          );
        })}
      </g>
    );
  }
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", pointerEvents: "none", fontFamily: FONT }}>
      <defs>
        <path id={uid + "top"} d="M28 100a72 72 0 1 1 144 0" />
        <path id={uid + "bot"} d="M14 100a86 86 0 0 0 172 0" />
      </defs>
      {headline}
      {fineText ? (
        <text fill={ink} fontSize="5.2" letterSpacing=".7" textAnchor="middle" opacity=".86" {...small}>
          <textPath href={"#" + uid + "bot"} startOffset="50%">
            {fineText.length > 120 ? fineText.slice(0, 118) + "…" : fineText}
          </textPath>
        </text>
      ) : null}
      {mark ? (
        <text x="100" y="150" fill={ink} fontSize="10" fontWeight="800" letterSpacing="-.4" textAnchor="middle" {...small}>
          {mark}
        </text>
      ) : null}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */

export function Turntable({
  plinthColor = "#6B4429",
  topColor = "#1C1D20",
  platterColor = "#C9CCD2",
  recordColor = "#111113",
  labelColor = "#EFE6D2",
  labelImage,
  discBrand,
  discFine,
  discLabelStyle = "arc",
  armColor = "#D9DBDF",
  accentColor = "#E8692C",
  lidColor = "#B8C7D1",
  backgroundColor,
  brandName = "CLEF",
  modelName = "TT-1",
  artistName = "Velvet Rooms",
  trackTitle = "Slow Sunday",
  bpm = 86,
  tracks,
  speed = 33,
  size = 780,
  showLid = true,
  lidOpen = true,
  autoReturn = true,
  autoPlay = false,
  sound = true,
  onPlayingChange,
  className,
  children,
}: TurntableProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const cls = `tt${uid}`;

  /* ----------------------------- colours ----------------------------- */
  const wood = parseColor(plinthColor, [107, 68, 41]);
  const plate = parseColor(topColor, [28, 29, 32]);
  const metal = parseColor(platterColor, [201, 204, 210]);
  const vinyl = parseColor(recordColor, [17, 17, 19]);
  const paper = parseColor(labelColor, [239, 230, 210]);
  const armC = parseColor(armColor, [217, 219, 223]);
  const accent = parseColor(accentColor, [232, 105, 44]);
  const lid = parseColor(lidColor, [184, 199, 209]);
  const lidDeep: RGB = [Math.round(lid[0] * 0.55), Math.round(lid[1] * 0.55), Math.round(lid[2] * 0.55)];
  const lightPlate = luma(plate) > 140;
  const ink = lightPlate ? alpha([20, 20, 24], 0.72) : alpha(WHITE, 0.66);
  const inkSoft = lightPlate ? alpha([20, 20, 24], 0.45) : alpha(WHITE, 0.38);
  const labelInk = luma(paper) > 140 ? "#1b1a18" : "#f6f3ec";
  const woodInk = luma(wood) > 150 ? alpha([20, 20, 24], 0.7) : alpha(WHITE, 0.72);

  const px = clamp(size, 300, 1600);
  const brand = (brandName || "").slice(0, 14);
  const model = (modelName || "").slice(0, 14);

  /* ------------------------------ record ----------------------------- */
  /* A disc's own tracks replace the default side (Task 23); without them
     the original three-song side plays exactly as before. */
  const DEFAULT_PROGRESSIONS: Record<0 | 1 | 2, { chords: number[][]; bass: number[]; scale?: number[] }> = {
    0: {
      chords: [[53, 57, 60, 64], [53, 59, 64, 69], [52, 55, 59, 62], [55, 61, 65, 69]],
      bass: [38, 43, 36, 45],
    },
    1: {
      chords: [[57, 60, 64, 67], [55, 59, 62, 64], [53, 57, 60, 64], [52, 55, 59, 62]],
      bass: [41, 40, 38, 36],
    },
    2: {
      chords: [[55, 58, 62, 65], [55, 58, 62, 63], [55, 60, 63, 67], [56, 60, 63, 65]],
      bass: [39, 36, 44, 46],
      scale: [63, 65, 67, 70, 72, 75, 77],
    },
  };
  const songs: Song[] = React.useMemo(() => {
    if (tracks && tracks.length > 0) {
      return tracks.slice(0, 3).map((t) => {
        if (t.audioSrc && t.duration) {
          return {
            title: (t.title || "Untitled").slice(0, 32),
            bpm: 120, // unused for file-backed tracks
            bars: 1,
            style: 0,
            chords: [],
            bass: [],
            seconds: t.duration,
            audioSrc: t.audioSrc,
          } satisfies Song;
        }
        const style = t.style ?? 0;
        const fallback = DEFAULT_PROGRESSIONS[style];
        return {
          title: (t.title || "Untitled").slice(0, 32),
          bpm: clamp(t.bpm, 60, 160),
          bars: 20,
          style,
          chords: t.chords && t.chords.length > 0 ? t.chords : fallback.chords,
          bass: t.bass && t.bass.length > 0 ? t.bass : fallback.bass,
          scale: t.scale ?? fallback.scale,
        } satisfies Song;
      });
    }
    return [
      {
        title: (trackTitle || "Untitled").slice(0, 32),
        bpm: clamp(bpm, 60, 160),
        bars: 20,
        style: 0,
        chords: [
          [53, 57, 60, 64],
          [53, 59, 64, 69],
          [52, 55, 59, 62],
          [55, 61, 65, 69],
        ],
        bass: [38, 43, 36, 45],
      },
      {
        title: "Paper Moons",
        bpm: 92,
        bars: 20,
        style: 1,
        chords: [
          [57, 60, 64, 67],
          [55, 59, 62, 64],
          [53, 57, 60, 64],
          [52, 55, 59, 62],
        ],
        bass: [41, 40, 38, 36],
      },
      {
        title: "Last Light",
        bpm: 76,
        bars: 20,
        style: 2,
        chords: [
          [55, 58, 62, 65],
          [55, 58, 62, 63],
          [55, 60, 63, 67],
          [56, 60, 63, 65],
        ],
        bass: [39, 36, 44, 46],
        scale: [63, 65, 67, 70, 72, 75, 77],
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackTitle, bpm, tracks]);
  const tl = React.useMemo(() => buildTimeline(songs), [songs]);
  const gapRadii = tl.segs.slice(1).map((sg) => rOfTau(tl, sg.start - GAP / 2));

  /* ------------------------------ state ------------------------------ */
  const normSpeed = (n: number) => (n >= 39 ? 45 : 33);
  const [motorOn, setMotorOn] = React.useState(false);
  const [rpm, setRpm] = React.useState<33 | 45>(normSpeed(speed));
  const [pitch, setPitch] = React.useState(0);
  const [cueUp, setCueUp] = React.useState(false);
  const [lidIsOpen, setLidIsOpen] = React.useState(lidOpen);
  const [playing, setPlaying] = React.useState(false);
  const [fit, setFit] = React.useState(1);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => setRpm(normSpeed(speed)), [speed]);
  React.useEffect(() => setLidIsOpen(lidOpen), [lidOpen]);

  /* ------------------------------- refs ------------------------------ */
  const rootRef = React.useRef<HTMLDivElement>(null);
  const spinRef = React.useRef<HTMLDivElement>(null);
  const strobeRef = React.useRef<HTMLDivElement>(null);
  const armRef = React.useRef<HTMLDivElement>(null);
  const shadowRef = React.useRef<HTMLDivElement>(null);
  const armCtlRef = React.useRef<HTMLDivElement>(null);
  const markRef = React.useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const slotRef = React.useRef<HTMLDivElement>(null);
  const rafRef = React.useRef<number | null>(null);
  const visibleRef = React.useRef(true);

  const st = React.useRef({
    m: 0, // motor speed 0..1
    motorOn: false,
    angle: 0, // platter angle
    sAngle: 0, // strobe pattern angle
    tau: 0, // record time under the stylus
    sched: 0, // record time scheduled up to
    theta: TH_REST,
    cueUp: false,
    lowerAt: 0,
    needle: false,
    dragging: false,
    grab: 0,
    move: null as Move | null,
    lastT: 0,
    rev: 0,
    locked: 0,
    needSeek: false, // needle just dropped — align the song to the stylus once
    seeking: false, // a drop-seek is in flight — don't pull the stylus back
    playing: false,
    cents: 0,
    text: "",
  });

  const live = React.useRef({ rpm, pitch, sound, autoReturn, tl, onPlayingChange });
  live.current = { rpm, pitch, sound, autoReturn, tl, onPlayingChange };

  const audio = React.useRef<{
    ctx: AudioContext;
    noise: AudioBuffer;
    bus: GainNode;
    tone: BiquadFilterNode;
    needle: GainNode;
    hiss: GainNode;
    master: GainNode;
    active: { n: Src; end: number }[];
  } | null>(null);

  // Real song file for a file-backed disc (one element per disc mount).
  const fileAudio = React.useRef<{ el: HTMLAudioElement; src: MediaElementAudioSourceNode } | null>(null);
  // Last play() rejection (e.g. "NotAllowedError") — surfaced via
  // data-play-err so a check can see WHY the song is silent.
  const playErr = React.useRef("");
  // Last audio state written to the DOM (avoids rewriting attributes).
  const audioDbg = React.useRef({ audio: "", ctx: "", err: "" });

  /* ------------------------------ audio ------------------------------ */
  const ensureAudio = React.useCallback(() => {
    if (!live.current.sound || typeof window === "undefined") return;
    try {
      if (!audio.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const ch = noise.getChannelData(0);
        for (let k = 0; k < ch.length; k++) ch[k] = Math.random() * 2 - 1;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 3;
        const master = ctx.createGain();
        master.gain.value = live.current.sound ? 0.9 : 0;
        master.connect(comp).connect(ctx.destination);
        const needle = ctx.createGain();
        needle.gain.value = 0;
        needle.connect(master);
        const warm = ctx.createBiquadFilter();
        warm.type = "lowshelf";
        warm.frequency.value = 180;
        warm.gain.value = 3;
        const tone = ctx.createBiquadFilter();
        tone.type = "lowpass";
        tone.frequency.value = 7000;
        tone.Q.value = 0.4;
        const bus = ctx.createGain();
        bus.gain.value = 0.9;
        bus.connect(warm).connect(tone).connect(needle);
        const hissSrc = ctx.createBufferSource();
        hissSrc.buffer = noise;
        hissSrc.loop = true;
        const hbp = ctx.createBiquadFilter();
        hbp.type = "bandpass";
        hbp.frequency.value = 3800;
        hbp.Q.value = 0.5;
        const hiss = ctx.createGain();
        hiss.gain.value = 0;
        hissSrc.connect(hbp).connect(hiss).connect(needle);
        hissSrc.start();
        audio.current = { ctx, noise, bus, tone, needle, hiss, master, active: [] };
      }
      if (audio.current.ctx.state === "suspended") void audio.current.ctx.resume();
      // File-backed disc: route the real song through the same warm
      // tone/needle/master chain as the synth, so it fades with the needle.
      const fileSrc = live.current.tl.segs.find((sg) => sg.audioSrc)?.audioSrc;
      if (fileSrc && !fileAudio.current && audio.current) {
        const el = new Audio(fileSrc);
        el.preload = "auto";
        el.loop = false;
        const src = audio.current.ctx.createMediaElementSource(el);
        src.connect(audio.current.bus);
        fileAudio.current = { el, src };
      }
    } catch {
      /* audio is optional */
    }
  }, []);

  // Start the real song inside a user gesture. Browsers only allow
  // play() with sound for ~5s after a tap; the animation loop reaches
  // the song ~4s after START (motor spin-up + arm move + lead-in), so
  // a play() from the loop lands outside that window, is rejected, and
  // the disc spins in silence. Priming here is inaudible: the needle
  // gain is 0 until the needle drops, and the loop keeps the element
  // muted until it is in sync at the song start.
  const primeFileAudio = React.useCallback(() => {
    const fa = fileAudio.current;
    if (fa && fa.el.paused) {
      void fa.el
        .play()
        .then(() => {
          playErr.current = "";
        })
        .catch((e) => {
          playErr.current = (e as Error)?.name ?? "error";
        });
    }
  }, []);

  React.useEffect(() => {
    const a = audio.current;
    if (a) a.master.gain.setTargetAtTime(sound ? 0.9 : 0, a.ctx.currentTime, 0.03);
  }, [sound]);

  const ratioNow = () => (live.current.rpm === 45 ? 1.35 : 1) * (1 + live.current.pitch);

  const schedule = () => {
    const a = audio.current;
    const s = st.current;
    const L = live.current;
    if (!a || a.ctx.state !== "running" || !L.sound || !s.needle || s.m < 0.25) {
      s.sched = s.tau;
      return;
    }
    const ratio = ratioNow();
    const rate = s.m * ratio;
    if (s.sched < s.tau - 0.05 || s.sched > s.tau + 1) s.sched = s.tau;
    const horizon = s.tau + 0.14 * rate;
    if (horizon <= s.sched) return;
    const t0 = a.ctx.currentTime;
    const v: V = {
      ctx: a.ctx,
      out: a.bus,
      noise: a.noise,
      k: ratio,
      c: s.cents,
      reg: (n, end) => a.active.push({ n, end }),
    };
    const when = (tau: number) => t0 + Math.max(0, (tau - s.tau) / rate);
    forSteps(L.tl, s.sched, horizon, (sg, n, tau) => songStep(sg, v, n, when(tau), sg.sx / rate));
    forPops(s.sched, horizon, (tau, amt) => pop(v, when(tau), amt));
    s.sched = horizon;
  };

  const updateAudio = () => {
    const a = audio.current;
    if (!a) return;
    const s = st.current;
    const t = a.ctx.currentTime;
    a.needle.gain.setTargetAtTime(s.needle ? 1 : 0, t, 0.008);
    a.hiss.gain.setTargetAtTime(s.needle ? 0.0015 + 0.0065 * Math.min(1, s.m * 1.2) : 0, t, 0.05);
    a.tone.frequency.setTargetAtTime(380 + 6800 * s.m * s.m, t, 0.04);
    const cents = Math.round(1200 * Math.log2(Math.max(0.2, s.m)));
    if (Math.abs(cents - s.cents) >= 4) {
      s.cents = cents;
      a.active = a.active.filter((x) => x.end > t - 0.05);
      for (const x of a.active) {
        try {
          x.n.detune?.setTargetAtTime(cents, t, 0.04);
        } catch {
          /* node already gone */
        }
      }
    } else if (a.active.length > 600) {
      a.active = a.active.filter((x) => x.end > t - 0.05);
    }
  };

  const onContact = () => {
    const a = audio.current;
    if (!a || !live.current.sound) return;
    const t = a.ctx.currentTime;
    thump(a.ctx, a.master, t, 0.7);
    click(a.ctx, a.noise, a.master, t + 0.004, 0.12);
    click(a.ctx, a.noise, a.master, t + 0.05, 0.05);
  };

  const onLiftOff = () => {
    const a = audio.current;
    if (!a || !live.current.sound) return;
    click(a.ctx, a.noise, a.master, a.ctx.currentTime, 0.06, 2400);
  };

  /* ------------------------------ paint ------------------------------ */
  const paint = React.useCallback(() => {
    const s = st.current;
    const sp = spinRef.current;
    if (sp) sp.style.transform = `rotate(${s.angle.toFixed(2)}deg)`;
    const sr = strobeRef.current;
    if (sr) sr.style.transform = `rotate(${s.sAngle.toFixed(2)}deg)`;
    const a = PHI0 - s.theta;
    const arm = armRef.current;
    if (arm) arm.style.transform = `translate(${PIV.x}px, ${PIV.y}px) rotate(${a.toFixed(3)}deg)`;
    const sh = shadowRef.current;
    if (sh) {
      const lift = s.cueUp ? 1 : 0;
      sh.style.transform = `translate(${PIV.x + 6 + lift * 4}px, ${PIV.y + 10 + lift * 6}px) translateZ(16.2px) rotate(${a.toFixed(3)}deg)`;
      sh.style.opacity = s.cueUp ? "0.55" : "0.8";
    }
    const ctl = armCtlRef.current;
    if (ctl) {
      const L = live.current;
      const r = rOfTheta(s.theta);
      let text: string;
      let now = 0;
      if (s.theta >= TH_REST - 0.5) text = "Tonearm at rest";
      else if (r > REC_R) text = "Tonearm off the record";
      else {
        const tau = s.needle ? s.tau : tauOfR(L.tl, r);
        now = Math.round((clamp(tau, 0, L.tl.musicEnd) / L.tl.musicEnd) * 100);
        const seg = L.tl.segs.findIndex((sg) => tau >= sg.start - GAP * 0.5 && tau < sg.end + GAP * 0.5);
        if (tau < T_LEAD - 0.5) text = "Lead-in";
        else if (tau >= L.tl.musicEnd - 1.5) text = "Run-out groove";
        else if (seg >= 0) text = `Track ${seg + 1}, ${L.tl.segs[seg].title}, ${fmt(tau - L.tl.segs[seg].start)}`;
        else text = "Between tracks";
        if (!s.needle) text += s.cueUp ? " (lifted)" : "";
      }
      if (text !== s.text) {
        s.text = text;
        ctl.setAttribute("aria-valuetext", text);
        ctl.setAttribute("aria-valuenow", String(now));
      }
    }
  }, []);

  /* ------------------------------- loop ------------------------------ */
  const lower = () => {
    const s = st.current;
    s.cueUp = false;
    s.lowerAt = nowS() + (reducedRef.current ? 0.05 : LOWER_S);
    setCueUp(false);
  };
  const lift = () => {
    const s = st.current;
    s.cueUp = true;
    setCueUp(true);
  };
  const reducedRef = React.useRef(false);

  const tick = React.useCallback(() => {
    const now = nowS();
    const s = st.current;
    const L = live.current;
    const dt = s.lastT ? Math.min(0.1, now - s.lastT) : 0;
    s.lastT = now;

    // motor: quick spin-up, slower coast-down
    const target = s.motorOn ? 1 : 0;
    s.m += (target - s.m) * (1 - Math.exp(-dt / (s.motorOn ? 0.18 : 0.42)));
    if (!s.motorOn && s.m < 0.004) s.m = 0;
    if (s.motorOn && s.m > 0.998) s.m = 1;
    const nominal = L.rpm === 45 ? 270 : 200; // degrees per second
    const ratio = ratioNow();

    // scripted arm moves (auto-cue, return)
    if (s.move) {
      const mv = s.move;
      if (now >= mv.t0) {
        const u = clamp((now - mv.t0) / mv.dur, 0, 1);
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        s.theta = mv.from + (mv.to - mv.from) * e;
        if (u >= 1) {
          s.move = null;
          mv.then?.();
        }
      } else mv.from = s.theta;
    }

    // stylus contact
    const r = rOfTheta(s.theta);
    const touching = !s.cueUp && !s.dragging && !s.move && now >= s.lowerAt && r <= REC_R;
    if (touching && !s.needle) {
      s.needle = true;
      s.tau = tauOfR(L.tl, r);
      s.needSeek = true;
      s.sched = s.tau;
      s.rev = 0;
      s.locked = 0;
      onContact();
    } else if (!touching && s.needle) {
      s.needle = false;
      onLiftOff();
    }

    // platter and strobe
    const dps = nominal * (1 + L.pitch);
    s.angle = (s.angle + dt * s.m * dps) % 360;
    if (s.motorOn) s.sAngle = (s.sAngle + dt * nominal * (s.m - 1 + s.m * L.pitch * 24)) % 360;
    else s.sAngle = (s.sAngle + dt * s.m * dps) % 360;

    // the groove pulls the arm in
    if (s.needle) {
      const prev = s.tau;
      s.tau += dt * s.m * ratio;
      if (s.tau >= L.tl.end) s.tau = L.tl.end;
      s.theta = thetaOfR(rOfTau(L.tl, s.tau));
      if (s.tau > L.tl.musicEnd) {
        s.rev += (dt * s.m * dps) / 360;
        while (s.rev >= 1) {
          s.rev -= 1;
          const a = audio.current;
          if (a && L.sound) thump(a.ctx, a.needle, a.ctx.currentTime, 0.35);
          if (s.tau >= L.tl.end) s.locked++;
        }
      } else if (prev <= L.tl.musicEnd) s.rev = 0;
      if (s.locked >= 2 && L.autoReturn && !s.move) returnArm(true);
    }

    schedule();
    updateAudio();

    const p = s.motorOn && s.m > 0.5 && s.needle && s.tau < L.tl.musicEnd - 1.5;
    if (p !== s.playing) {
      s.playing = p;
      setPlaying(p);
      L.onPlayingChange?.(p);
    }

    // File-backed disc: keep the real song in step with the stylus.
    // Playback is started inside the START gesture (primeFileAudio);
    // this loop never calls play() — a play() from here lands outside
    // the browser's user-activation window and is rejected silently,
    // which is why the disc spun with no song.
    const fa = fileAudio.current;
    if (fa) {
      const seg = L.tl.segs.find((sg) => sg.audioSrc);
      if (seg?.seconds) {
        const rate = s.m * ratio;
        if (rate > 0.05 && fa.el.playbackRate !== rate) fa.el.playbackRate = rate;
        let target = clamp(s.tau - seg.start, 0, seg.seconds);
        // Align the song to the stylus ONCE per needle drop (START,
        // auto-play, tonearm drag). Never on a continuous drift: the
        // stylus clock is driven by rAF, which the browser throttles
        // while scrolling, so it lags real time — seeking on a 0.35s
        // drift made the song jump back every frame while scrolling,
        // which sounded like the voice doubling.
        if (s.needSeek && p && s.tau >= seg.start && fa.el.readyState >= 1) {
          try {
            fa.el.currentTime = target;
          } catch {
            /* seek failed; playback continues from its current position */
          }
          s.needSeek = false;
          s.seeking = true;
        } else if (!fa.el.paused && (!s.motorOn || s.tau >= L.tl.musicEnd - 1.5)) {
          fa.el.pause();
        }
        // The drop-seek has landed once the file is back in step; until
        // then the stylus must not be pulled back to the old position.
        if (s.seeking && fa.el.readyState >= 1 && Math.abs(fa.el.currentTime - target) <= 0.35) {
          s.seeking = false;
        }
        // While the song is playing, the song is the clock: the stylus
        // follows the file position, so scrolling (rAF throttling) can
        // no longer pull the two apart.
        if (p && s.tau >= seg.start && !fa.el.paused && fa.el.readyState >= 1 && !s.seeking) {
          s.tau = seg.start + fa.el.currentTime;
          s.theta = thetaOfR(rOfTau(L.tl, s.tau));
          target = clamp(s.tau - seg.start, 0, seg.seconds);
        }
        // Audible only once the song has started and the position is in
        // sync; silent (but still playing) through the lead-in, so the
        // song starts cleanly from 0 with no jump or stutter.
        const inSync = fa.el.readyState >= 1 && Math.abs(fa.el.currentTime - target) <= 0.35;
        fa.el.volume = p && s.tau >= seg.start && inSync ? 1 : 0;
      }
    }

    // Surface the real audio state in the DOM so a check can tell a
    // spinning disc with no song apart from one that is actually playing.
    const dbgRoot = rootRef.current;
    if (dbgRoot) {
      const ctxState = audio.current ? audio.current.ctx.state : "none";
      const f = fileAudio.current;
      const audioState = !f
        ? "none"
        : f.el.paused
          ? `paused@${f.el.currentTime.toFixed(1)}`
          : `playing@${f.el.currentTime.toFixed(1)}`;
      const d = audioDbg.current;
      if (d.ctx !== ctxState) {
        d.ctx = ctxState;
        dbgRoot.setAttribute("data-ctx", ctxState);
      }
      if (d.audio !== audioState) {
        d.audio = audioState;
        dbgRoot.setAttribute("data-audio", audioState);
      }
      if (d.err !== playErr.current) {
        d.err = playErr.current;
        dbgRoot.setAttribute("data-play-err", playErr.current);
      }
    }

    if (visibleRef.current) paint();
    const busy = s.motorOn || s.m > 0 || !!s.move || s.dragging || now < s.lowerAt + 0.1 || s.needle !== touching;
    if (busy) rafRef.current = requestAnimationFrame(tick);
    else {
      rafRef.current = null;
      s.lastT = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  const ensureLoop = React.useCallback(() => {
    if (rafRef.current == null && typeof window !== "undefined") rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useIsoLayoutEffect(() => {
    paint();
  });

  /* ------------------------------ actions ---------------------------- */
  const moveArm = (to: number, delay: number, then?: () => void, fast = false) => {
    const s = st.current;
    const dist = Math.abs(to - s.theta);
    const dur = reducedRef.current ? 0.05 : fast ? 0.55 : clamp(0.35 + dist * 0.028, 0.4, 1.3);
    s.move = { from: s.theta, to, t0: nowS() + (reducedRef.current ? 0 : delay), dur, then };
    ensureLoop();
  };

  function returnArm(stopMotor: boolean) {
    const s = st.current;
    if (stopMotor) setMotor(false);
    lift();
    moveArm(TH_REST, s.needle ? 0.4 : 0.15, () => lower());
  }

  const setMotor = (on: boolean) => {
    const s = st.current;
    if (s.motorOn === on) return;
    s.motorOn = on;
    setMotorOn(on);
    ensureLoop();
  };

  const startStop = () => {
    ensureAudio();
    const s = st.current;
    if (s.motorOn) {
      setMotor(false);
      return;
    }
    setMotor(true);
    // Start the real song inside this tap (see primeFileAudio).
    primeFileAudio();
    // automatic: from the rest, cue up and drop the needle. A file-backed
    // disc cues straight to the first track (no 2.4s lead-in) so the song
    // is audible within 2 seconds of START or of loading the disc.
    if (s.theta >= TH_REST - 1 && !s.dragging && !s.move) {
      lift();
      if (live.current.tl.segs.some((sg) => sg.audioSrc)) moveArm(TH_MUSIC, 0, () => lower(), true);
      else moveArm(TH_LEAD, 0.38, () => lower());
    }
  };

  const toggleCue = () => {
    ensureAudio();
    const s = st.current;
    s.move = null;
    if (s.cueUp) lower();
    else lift();
    ensureLoop();
  };

  const seekTheta = (th: number) => {
    const s = st.current;
    s.move = null;
    s.theta = clamp(th, TH_MIN, TH_REST);
    if (s.needle) {
      const r = rOfTheta(s.theta);
      if (r > REC_R) {
        s.needle = false;
        onLiftOff();
      } else {
        s.tau = tauOfR(live.current.tl, r);
        s.sched = s.tau;
      }
    }
    paint();
    ensureLoop();
  };

  /* --------------------------- arm dragging -------------------------- */
  const centerOf = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const thetaFromPointer = (e: React.PointerEvent) => {
    const [m0, m1, m2] = markRef.current;
    if (!m0 || !m1 || !m2) return null;
    const p0 = centerOf(m0);
    const p1 = centerOf(m1);
    const p2 = centerOf(m2);
    const e1 = [p1[0] - p0[0], p1[1] - p0[1]];
    const e2 = [p2[0] - p0[0], p2[1] - p0[1]];
    const det = e1[0] * e2[1] - e1[1] * e2[0];
    if (Math.abs(det) < 1e-6) return null;
    const qx = e.clientX - p0[0];
    const qy = e.clientY - p0[1];
    const u = (qx * e2[1] - qy * e2[0]) / det;
    const v = (e1[0] * qy - e1[1] * qx) / det;
    let th = PHI0 - (Math.atan2(v, u) * 180) / Math.PI;
    while (th > 180) th -= 360;
    while (th < -180) th += 360;
    return th;
  };

  const onArmDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    ensureAudio();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
    const s = st.current;
    s.move = null;
    s.dragging = true;
    const th = thetaFromPointer(e);
    s.grab = th == null ? 0 : s.theta - th;
    lift();
    ensureLoop();
  };
  const onArmMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.dragging) return;
    const th = thetaFromPointer(e);
    if (th == null) return;
    s.theta = clamp(th + s.grab, TH_MIN, TH_REST);
  };
  const onArmUp = () => {
    const s = st.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (rOfTheta(s.theta) <= REC_R) lower();
    else moveArm(TH_REST, 0, () => lower());
    ensureLoop();
  };
  const onArmKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = st.current;
    const tl = live.current.tl;
    const k = e.key;
    const atRest = s.theta >= TH_REST - 0.5;
    const thAt = (tau: number) => thetaOfR(rOfTau(tl, tau));
    const tauNow = rOfTheta(s.theta) > REC_R ? -1 : s.needle ? s.tau : tauOfR(tl, rOfTheta(s.theta));
    const fwd = k === "ArrowRight" || k === "ArrowUp";
    const back = k === "ArrowLeft" || k === "ArrowDown";
    let handled = true;
    if ((fwd && atRest) || (fwd && tauNow < 0)) seekTheta(TH_LEAD);
    else if ((fwd && e.shiftKey) || k === "PageDown") {
      // skip to the next track, then the run-out
      const next = tl.segs.find((sg) => sg.start > tauNow + 0.5);
      seekTheta(thAt(next ? next.start - 0.25 : tl.musicEnd - 1.4));
    } else if ((back && e.shiftKey) || k === "PageUp") {
      // back to the start of this track, or the one before it
      const prev = [...tl.segs].reverse().find((sg) => sg.start < tauNow - 2);
      seekTheta(thAt(prev ? prev.start - 0.25 : 0));
    } else if (fwd) seekTheta(s.theta - 0.35);
    else if (back) seekTheta(s.theta + 0.35);
    else if (k === "End") seekTheta(thAt(tl.musicEnd - 1.4));
    else if (k === " " || k === "Enter") toggleCue();
    else if (k === "Home") returnArm(false);
    else handled = false;
    if (handled) e.preventDefault();
  };

  /* ------------------------------ pitch ------------------------------ */
  const pitchDrag = React.useRef<{ y: number; p: number; h: number } | null>(null);
  const setPitchSafe = (p: number) => {
    let v = clamp(p, -0.08, 0.08);
    if (Math.abs(v) < 0.0025) v = 0;
    v = Math.round(v * 1000) / 1000;
    live.current.pitch = v;
    setPitch(v);
  };
  const onPitchDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
    const h = slotRef.current?.getBoundingClientRect().height || 100;
    pitchDrag.current = { y: e.clientY, p: live.current.pitch, h };
  };
  const onPitchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = pitchDrag.current;
    if (!d) return;
    setPitchSafe(d.p + ((e.clientY - d.y) / d.h) * 0.16);
  };
  const onPitchUp = () => {
    pitchDrag.current = null;
  };
  const onPitchKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const p = live.current.pitch;
    const k = e.key;
    let v: number | null = null;
    if (k === "ArrowUp" || k === "ArrowRight") v = p + 0.001;
    else if (k === "ArrowDown" || k === "ArrowLeft") v = p - 0.001;
    else if (k === "PageUp") v = p + 0.01;
    else if (k === "PageDown") v = p - 0.01;
    else if (k === "Home") v = -0.08;
    else if (k === "End") v = 0.08;
    else if (k === "0" || k === "Delete" || k === "Backspace") v = 0;
    if (v == null) return;
    e.preventDefault();
    live.current.pitch = clamp(Math.round(v * 1000) / 1000, -0.08, 0.08);
    setPitch(live.current.pitch);
  };

  /* ---------------------------- lifecycle ---------------------------- */
  React.useEffect(() => {
    const mq = typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : null;
    const rm = !!mq?.matches;
    reducedRef.current = rm;
    setReduced(rm);
    if (autoPlay && !rm) startStop();
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      try {
        fileAudio.current?.el.pause();
      } catch {
        /* already stopped */
      }
      fileAudio.current = null;
      audio.current?.ctx.close().catch(() => {});
      audio.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a new tempo keeps the stylus where it is on the record
  React.useEffect(() => {
    const s = st.current;
    if (s.needle) {
      s.tau = clamp(tauOfR(tl, rOfTheta(s.theta)), 0, tl.end);
      s.sched = s.tau;
    }
  }, [tl]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) paint();
      });
      io.observe(el);
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(([entry]) => {
        const w = entry.contentRect.width;
        setFit(w > 0 ? Math.min(1, (w - 24) / px) : 1);
      });
      ro.observe(el);
    }
    return () => {
      io?.disconnect();
      ro?.disconnect();
    };
  }, [paint, px]);

  /* ------------------------------ layout ----------------------------- */
  const lidUp = showLid && lidIsOpen;
  const s = (px / BASE_W) * fit;
  const stageRatio = lidUp ? 1.04 : showLid ? 0.8 : 0.74;
  const offY = lidUp ? 172 : showLid ? 0 : 10;

  const top = mix(plate, WHITE, lightPlate ? 0 : 0.015);
  const woodFront = mix(wood, BLACK, 0.08);
  const woodSide = mix(wood, BLACK, 0.32);
  const armHi = mix(armC, WHITE, 0.55);
  const armLo = mix(armC, BLACK, 0.45);
  const armMid = mix(armC, BLACK, 0.12);
  const tubeShade = `linear-gradient(180deg, ${armLo} 0%, ${armHi} 32%, ${armMid} 55%, ${armLo} 100%)`;
  const metalCyl = (c: RGB, k: number) =>
    `linear-gradient(90deg, ${mix(c, BLACK, 0.55 - k * 0.04)}, ${mix(c, BLACK, 0.2 - k * 0.02)} 38%, ${mix(c, BLACK, 0.5 - k * 0.04)})`;
  const accentCss = alpha(accent, 1);

  /* tonearm geometry, local to the pivot (x runs pivot → stylus) */
  const J = { x: ARM_L - 46, y: -14 }; // tube meets the headshell
  const tubeLen = Math.hypot(J.x, J.y);
  const tubeAng = (Math.atan2(J.y, J.x) * 180) / Math.PI;
  const HS_ANG = 18; // headshell offset angle
  const u = { x: Math.cos((HS_ANG * Math.PI) / 180), y: Math.sin((HS_ANG * Math.PI) / 180) };
  const hsC = { x: ARM_L - 17 * u.x, y: -17 * u.y };
  const cartC = { x: ARM_L - 4 * u.x, y: -4 * u.y };
  const fingerC = { x: ARM_L - 2 * u.x + 13 * u.y, y: -2 * u.y - 13 * u.x };

  const key = (pressed: boolean, lit: boolean): React.CSSProperties => ({
    borderRadius: 4,
    background: `linear-gradient(180deg, rgba(255,255,255,.16), rgba(255,255,255,0) 40%, rgba(0,0,0,.18)), ${MATTE}, ${pressed ? mix(plate, WHITE, 0.14) : mix(plate, WHITE, 0.09)}`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,.18), inset 0 -1px 1px rgba(0,0,0,.4)${lit ? `, 0 0 0 1px ${alpha(accent, 0.5)}` : ""}`,
    color: ink,
    font: `800 9px/1 ${FONT}`,
    letterSpacing: "0.12em",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  });

  const keyBase = (x: number, y: number, w: number, h: number) => (
    <>
      <div
        aria-hidden="true"
        style={{
          ...at(x, y + 1.5, w + 10, h + 10, 0.1),
          borderRadius: 7,
          background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.6), rgba(0,0,0,.3) 60%, rgba(0,0,0,0) 75%)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{ ...at(x, y, w + 4, h + 4, 0.2), borderRadius: 6, background: "#08080a", boxShadow: "inset 0 1px 2px rgba(0,0,0,.9)", pointerEvents: "none" }}
      />
      <Stack x={x} y={y} w={w} h={h} z0={0.8} z1={4} n={3} radius={4} color={(k) => mix(plate, BLACK, 0.55 - k * 0.12)} />
    </>
  );

  const strobeDots = React.useMemo(() => {
    const rows = [190.5, 194.2, 197.6];
    const out: React.ReactNode[] = [];
    rows.forEach((rr, ri) => {
      const n = [96, 100, 104][ri];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        out.push(<circle key={`${ri}-${k}`} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r={1.05} />);
      }
    });
    return out;
  }, []);

  const lightLabel = luma(paper) > 140;

  return (
    <div
      ref={rootRef}
      data-playing={playing ? "true" : "false"}
      data-motor={motorOn ? "on" : "off"}
      data-audio="none"
      data-ctx="none"
      data-play-err=""
      className={["relative w-full overflow-hidden text-foreground", backgroundColor ? "" : "bg-background", className]
        .filter(Boolean)
        .join(" ")}
      onPointerDownCapture={() => {
        if (st.current.motorOn) {
          ensureAudio();
          primeFileAudio();
        }
      }}
      style={{
        background: backgroundColor || undefined,
        position: "relative",
        width: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "32px 12px",
        boxSizing: "border-box",
      }}
    >
      <style>{`
.${cls}-key{position:absolute;inset:0;border:0;padding:0;margin:0;cursor:pointer;outline:none;transform:translateZ(5.5px);transition:transform .07s ease-out;-webkit-tap-highlight-color:transparent}
.${cls}-key:active{transform:translateZ(2.6px)}
.${cls}-f:focus-visible{outline:2px solid ${accentCss}!important;outline-offset:2px}
.${cls}-cap:focus-visible{outline:2px solid ${accentCss};outline-offset:3px}
`}</style>
      <div
        className="relative select-none"
        style={{
          width: px * fit,
          height: px * fit * stageRatio,
          perspective: `${Math.round(2300 * s)}px`,
          perspectiveOrigin: "50% 20%",
          touchAction: "manipulation",
          transition: "height .8s cubic-bezier(.2,.7,.2,1)",
        }}
      >
        <div
          style={{
            ...P3D,
            left: "50%",
            top: "50%",
            width: W,
            height: D,
            marginLeft: -W / 2,
            marginTop: -D / 2,
            transform: `translate3d(0, ${(offY * s).toFixed(1)}px, 0) scale3d(${s.toFixed(4)}, ${s.toFixed(4)}, ${s.toFixed(4)}) rotateX(${TILT_X}deg)`,
            transition: "transform .8s cubic-bezier(.2,.7,.2,1)",
          }}
        >
          {/* floor glow and shadows */}
          <div
            aria-hidden="true"
            style={{
              ...at(W / 2, D / 2 + 20, W + 240, D + 220, -1),
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse at 50% 50%, color-mix(in oklab, currentColor 14%, transparent), color-mix(in oklab, currentColor 5%, transparent) 42%, transparent 68%)",
              filter: "blur(18px)",
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              ...at(W / 2 + 8, D / 2 + 22, W + 50, D + 50, -0.5),
              borderRadius: 40,
              background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,.5), rgba(0,0,0,.18) 60%, rgba(0,0,0,0) 74%)",
              filter: "blur(14px)",
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              ...at(W / 2, D / 2 + 5, W + 10, D + 10, -0.2),
              borderRadius: 16,
              background: "rgba(0,0,0,.45)",
              filter: "blur(6px)",
              pointerEvents: "none",
            }}
          />

          {/* feet */}
          {[
            [70, 70],
            [W - 70, 70],
            [70, D - 46],
            [W - 70, D - 46],
          ].map(([fx, fy]) => (
            <Stack
              key={`${fx}-${fy}`}
              x={fx}
              y={fy}
              w={58}
              h={58}
              z0={0}
              z1={FOOT}
              n={4}
              color={(k) => `linear-gradient(90deg, #070708, ${k === 3 ? "#3a3b3f" : "#232427"} 40%, #0b0b0c)`}
            />
          ))}

          {/* body, lifted onto its feet */}
          <div style={{ ...P3D, left: 0, top: 0, width: W, height: D, transform: `translateZ(${FOOT}px)` }}>
            {/* front */}
            <div
              style={{
                ...ABS,
                left: 0,
                top: D - FH,
                width: W,
                height: FH,
                transformOrigin: "50% 100%",
                transform: "rotateX(-90deg)",
                background: `linear-gradient(180deg, rgba(255,255,255,.1) 0, rgba(255,255,255,0) 3px, rgba(0,0,0,.22) 100%), ${GRAIN_H}, ${woodFront}`,
                borderRadius: "0 0 6px 6px",
              }}
            >
              <div
                style={{
                  ...ABS,
                  left: 28,
                  top: FH / 2 - 9,
                  height: 18,
                  padding: "0 10px",
                  borderRadius: 3,
                  display: "flex",
                  alignItems: "center",
                  background: `linear-gradient(180deg, ${mix(metal, WHITE, 0.35)}, ${mix(metal, BLACK, 0.2)})`,
                  boxShadow: "0 1px 1px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.6)",
                  font: `900 10px/1 ${FONT}`,
                  letterSpacing: "0.08em",
                  color: "#1b1c1f",
                }}
              >
                {brand}
              </div>
              <div style={{ ...ABS, right: 30, top: FH / 2 - 4, font: `700 8px/1 ${FONT}`, letterSpacing: "0.26em", color: woodInk }}>
                {model ? `${model} · ` : ""}DIRECT DRIVE
              </div>
            </div>
            {/* sides */}
            <div
              style={{
                ...ABS,
                left: 0,
                top: 0,
                width: FH,
                height: D,
                transformOrigin: "0 50%",
                transform: "rotateY(-90deg)",
                background: `linear-gradient(90deg, rgba(0,0,0,.25), rgba(255,255,255,.04)), ${GRAIN_V}, ${woodSide}`,
              }}
            />
            <div
              style={{
                ...ABS,
                left: W - FH,
                top: 0,
                width: FH,
                height: D,
                transformOrigin: "100% 50%",
                transform: "rotateY(90deg)",
                background: `linear-gradient(90deg, rgba(255,255,255,.04), rgba(0,0,0,.3)), ${GRAIN_V}, ${woodSide}`,
              }}
            />
            {/* back (seen when the lid is open from a low angle) */}
            <div
              style={{
                ...ABS,
                left: 0,
                top: 0,
                width: W,
                height: FH,
                transformOrigin: "50% 0",
                transform: "rotateX(90deg)",
                background: `${GRAIN_H}, ${mix(wood, BLACK, 0.4)}`,
              }}
            />

            {/* bevelled top edges */}
            <div style={{ ...P3D, left: 0, top: 0, width: W, height: D, transform: `translateZ(${FH}px)` }}>
              <div
                style={{
                  ...ABS,
                  left: 0,
                  top: D - CH * Math.SQRT2,
                  width: W,
                  height: CH * Math.SQRT2,
                  transformOrigin: "50% 100%",
                  transform: "rotateX(-45deg)",
                  background: `linear-gradient(180deg, rgba(255,255,255,.3), rgba(255,255,255,.08)), ${GRAIN_H}, ${mix(wood, WHITE, 0.06)}`,
                }}
              />
              <div
                style={{
                  ...ABS,
                  left: 0,
                  top: 0,
                  width: CH * Math.SQRT2,
                  height: D,
                  transformOrigin: "0 50%",
                  transform: "rotateY(-45deg)",
                  background: `linear-gradient(90deg, rgba(255,255,255,.04), rgba(255,255,255,.16)), ${GRAIN_V}, ${mix(wood, WHITE, 0.02)}`,
                }}
              />
              <div
                style={{
                  ...ABS,
                  left: W - CH * Math.SQRT2,
                  top: 0,
                  width: CH * Math.SQRT2,
                  height: D,
                  transformOrigin: "100% 50%",
                  transform: "rotateY(45deg)",
                  background: `linear-gradient(90deg, rgba(255,255,255,.18), rgba(255,255,255,.04)), ${GRAIN_V}, ${mix(wood, BLACK, 0.06)}`,
                }}
              />
            </div>

            {/* ------------------------------ top plate ------------------------------ */}
            <div style={{ ...P3D, left: 0, top: 0, width: W, height: D, transform: `translateZ(${H}px)` }}>
              <div
                style={{
                  ...ABS,
                  left: CH,
                  top: 0,
                  right: CH,
                  bottom: CH,
                  borderRadius: "6px 6px 3px 3px",
                  background: `radial-gradient(ellipse 60% 50% at 30% 20%, rgba(255,255,255,.05), rgba(255,255,255,0) 70%), linear-gradient(180deg, rgba(255,255,255,.03), rgba(0,0,0,.12)), ${MATTE}, ${top}`,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,.12), inset 0 0 0 1px rgba(0,0,0,.3)",
                  pointerEvents: "none",
                }}
              />

              {/* printing */}
              <Label x={30} y={30} text={brand} color={ink} size={15} weight={900} spacing="0.02em" align="left" w={160} />
              <Label x={32} y={48} text={`${model ? `${model}  ·  ` : ""}QUARTZ DIRECT DRIVE`} color={inkSoft} size={6} align="left" w={220} spacing="0.22em" />

              {/* hinges */}
              {showLid &&
                [118, W - 118].map((hx) => (
                  <Stack
                    key={hx}
                    x={hx}
                    y={8}
                    w={46}
                    h={14}
                    z0={0.2}
                    z1={6}
                    n={3}
                    radius={2}
                    color={(k) => (k === 2 ? `linear-gradient(180deg, #3c3d42, #18191c)` : "#0d0d0f")}
                  />
                ))}

              {/* ---------- platter ---------- */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y + 3, PLAT_R * 2 + 30, PLAT_R * 2 + 30, 0.1),
                  borderRadius: "50%",
                  background: `radial-gradient(circle, rgba(0,0,0,.75) ${PLAT_R - 6}px, rgba(0,0,0,.35) ${PLAT_R + 4}px, rgba(0,0,0,0) ${PLAT_R + 15}px)`,
                  pointerEvents: "none",
                }}
              />
              <Stack x={PC.x} y={PC.y} w={PLAT_R * 2} h={PLAT_R * 2} z0={0.8} z1={13} n={8} color={(k) => metalCyl(metal, k)} />
              {/* rim top: brushed aluminium, highlights stay with the light */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, PLAT_R * 2, PLAT_R * 2, 13.6),
                  borderRadius: "50%",
                  background: `conic-gradient(from 200deg, ${mix(metal, WHITE, 0.35)}, ${mix(metal, BLACK, 0.25)} 14%, ${mix(metal, WHITE, 0.15)} 28%, ${mix(metal, BLACK, 0.3)} 45%, ${mix(metal, WHITE, 0.4)} 60%, ${mix(metal, BLACK, 0.2)} 78%, ${mix(metal, WHITE, 0.35)})`,
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,.35), inset 0 0 0 2.5px rgba(0,0,0,.25)",
                  pointerEvents: "none",
                }}
              />
              {/* strobe dots */}
              <div aria-hidden="true" style={{ ...at(PC.x, PC.y, PLAT_R * 2, PLAT_R * 2, 13.8), pointerEvents: "none" }}>
                <div ref={strobeRef} style={{ ...ABS, inset: 0 }}>
                  <svg
                    width={PLAT_R * 2}
                    height={PLAT_R * 2}
                    viewBox={`${-PLAT_R} ${-PLAT_R} ${PLAT_R * 2} ${PLAT_R * 2}`}
                    style={{ ...ABS, inset: 0 }}
                    fill={mix(metal, BLACK, 0.62)}
                  >
                    {strobeDots}
                  </svg>
                </div>
              </div>
              {/* strobe light falling on the rim */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, PLAT_R * 2 + 8, PLAT_R * 2 + 8, 13.95),
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 14% 86%, ${alpha(accent, 0.75)}, ${alpha(accent, 0.25)} 14%, ${alpha(accent, 0)} 30%)`,
                  WebkitMaskImage: `radial-gradient(circle, transparent ${REC_R + 2}px, #000 ${REC_R + 3}px, #000 ${PLAT_R + 3}px, transparent ${PLAT_R + 4}px)`,
                  maskImage: `radial-gradient(circle, transparent ${REC_R + 2}px, #000 ${REC_R + 3}px, #000 ${PLAT_R + 3}px, transparent ${PLAT_R + 4}px)`,
                  opacity: motorOn ? 1 : 0,
                  transition: "opacity .25s",
                  pointerEvents: "none",
                }}
              />
              {/* rubber mat */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, MAT_R * 2, MAT_R * 2, 14.2),
                  borderRadius: "50%",
                  background: "repeating-radial-gradient(circle, #19191b 0 2px, #101012 2px 4px)",
                  boxShadow: "0 0 0 1px rgba(0,0,0,.6)",
                  pointerEvents: "none",
                }}
              />
              {/* record edge */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, REC_R * 2, REC_R * 2, 14.7),
                  borderRadius: "50%",
                  background: mix(vinyl, BLACK, 0.4),
                  pointerEvents: "none",
                }}
              />
              {/* record */}
              <div aria-hidden="true" style={{ ...at(PC.x, PC.y, REC_R * 2, REC_R * 2, 15.6), pointerEvents: "none" }}>
                <div
                  ref={spinRef}
                  style={{
                    ...ABS,
                    inset: 0,
                    borderRadius: "50%",
                    background: [
                      ...gapRadii.map(
                        (g) =>
                          `radial-gradient(circle, rgba(0,0,0,0) ${g - 1.6}px, rgba(255,255,255,.07) ${g - 0.6}px, rgba(255,255,255,.02) ${g + 0.6}px, rgba(0,0,0,0) ${g + 1.6}px)`
                      ),
                      `radial-gradient(circle, rgba(0,0,0,0) ${R_LEAD - 0.5}px, rgba(255,255,255,.08) ${R_LEAD + 1}px, rgba(255,255,255,.03) ${REC_R - 1}px, rgba(255,255,255,.14) ${REC_R - 0.4}px, rgba(0,0,0,0) ${REC_R}px)`,
                      `radial-gradient(circle, rgba(0,0,0,0) ${LABEL_R}px, rgba(255,255,255,.05) ${LABEL_R + 1}px, rgba(255,255,255,.02) ${R_IN - 2}px, rgba(0,0,0,0) ${R_IN}px)`,
                      /* Picture disc (Task 24 fix): when the disc carries a
                         poster, the poster IS the record face — printed
                         edge to edge like a real picture disc, so the disc
                         you pick is unmistakable on the player instead of
                         a black record with a tiny label. The groove rings
                         above still read over it; it spins with the record. */
                      labelImage
                        ? `url("${labelImage}") center / cover no-repeat`
                        : `radial-gradient(circle, ${mix(vinyl, WHITE, 0.05)}, ${vinyl} 70%, ${mix(vinyl, BLACK, 0.2)})`,
                    ].join(", "),
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,.06)",
                  }}
                >
                  {/* grooves */}
                  <div
                    style={{
                      ...ABS,
                      inset: 0,
                      borderRadius: "50%",
                      background: "repeating-radial-gradient(circle, rgba(255,255,255,.045) 0 0.55px, rgba(0,0,0,0) 0.55px 1.7px)",
                      WebkitMaskImage: `radial-gradient(circle, transparent ${R_IN - 1}px, #000 ${R_IN}px, #000 ${R_MUSIC + 1}px, transparent ${R_MUSIC + 2}px)`,
                      maskImage: `radial-gradient(circle, transparent ${R_IN - 1}px, #000 ${R_IN}px, #000 ${R_MUSIC + 1}px, transparent ${R_MUSIC + 2}px)`,
                    }}
                  />
                  {/* label */}
                  <div
                    style={{
                      ...ABS,
                      left: REC_R - LABEL_R,
                      top: REC_R - LABEL_R,
                      width: LABEL_R * 2,
                      height: LABEL_R * 2,
                      borderRadius: "50%",
                      /* On a picture disc the poster already covers the
                         centre, so the label keeps only its accent ring and
                         no paper, no print — the photo runs uninterrupted
                         to the spindle. Without a poster, the paper label
                         with its print (below) is the record's face. */
                      background: labelImage
                        ? `radial-gradient(circle, rgba(0,0,0,0) ${LABEL_R - 6}px, ${alpha(accent, 0.9)} ${LABEL_R - 5.5}px, ${alpha(accent, 0.9)} ${LABEL_R - 4}px, rgba(0,0,0,0) ${LABEL_R - 3.5}px)`
                        : `radial-gradient(circle, rgba(0,0,0,0) ${LABEL_R - 6}px, ${alpha(accent, 0.9)} ${LABEL_R - 5.5}px, ${alpha(accent, 0.9)} ${LABEL_R - 4}px, rgba(0,0,0,0) ${LABEL_R - 3.5}px), ${PAPER}, ${mix(paper, BLACK, 0.04)}`,
                      boxShadow: "inset 0 0 0 1px rgba(0,0,0,.25)",
                      color: labelInk,
                      fontFamily: FONT,
                      textAlign: "center",
                      overflow: "hidden",
                    }}
                  >
                    {labelImage ? null : (
                    <>
                    <div style={{ ...ABS, left: 0, right: 0, top: 9, font: `900 9px/1 ${FONT}`, letterSpacing: "0.04em" }}>{brand}</div>
                    <div style={{ ...ABS, left: 0, right: 0, top: 20, font: `600 4.2px/1 ${FONT}`, letterSpacing: "0.3em", opacity: 0.7 }}>
                      HIGH FIDELITY
                    </div>
                    <div style={{ ...ABS, left: 8, top: 46, font: `800 5px/1 ${FONT}`, letterSpacing: "0.12em", opacity: 0.8 }}>SIDE A</div>
                    <div style={{ ...ABS, right: 8, top: 46, font: `800 5px/1 ${FONT}`, letterSpacing: "0.06em", opacity: 0.8 }}>
                      {rpm === 45 ? "45" : "33⅓"}
                    </div>
                    <div
                      style={{
                        ...ABS,
                        left: 10,
                        right: 10,
                        top: 58,
                        font: `800 6.5px/1 ${FONT}`,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {(artistName || "").slice(0, 24)}
                    </div>
                    <div style={{ ...ABS, left: 14, right: 14, top: 68, font: `500 4.3px/1.35 ${FONT}`, opacity: 0.85, whiteSpace: "nowrap" }}>
                      {songs.map((sg, i) => (
                        <div key={i} style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                          {`A${i + 1}  ${sg.title}`}
                        </div>
                      ))}
                    </div>
                    </>
                    )}
                  </div>
                  {labelImage ? (
                    /* The cascade's print on the picture disc (Task 24):
                       title on an arc, credits round the rim, brand below
                       the hub — the player disc is no longer a plain photo. */
                    <DiscPrint title={songs[0]?.title ?? artistName} labelStyle={discLabelStyle} fine={discFine} mark={discBrand} uid={uid + "disc"} />
                  ) : null}
                </div>
              </div>
              {/* sheen: the room light on the vinyl, does not turn with it */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, REC_R * 2, REC_R * 2, 15.75),
                  borderRadius: "50%",
                  background: `conic-gradient(from 0deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,.035) 22deg, rgba(255,255,255,.16) 36deg, rgba(255,255,255,.035) 50deg, rgba(255,255,255,0) 75deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,.03) 202deg, rgba(255,255,255,.12) 216deg, rgba(255,255,255,.03) 230deg, rgba(255,255,255,0) 255deg)`,
                  WebkitMaskImage: `radial-gradient(circle, transparent ${LABEL_R + 2}px, #000 ${LABEL_R + 14}px, #000 ${REC_R - 1}px, transparent ${REC_R}px)`,
                  maskImage: `radial-gradient(circle, transparent ${LABEL_R + 2}px, #000 ${LABEL_R + 14}px, #000 ${REC_R - 1}px, transparent ${REC_R}px)`,
                  pointerEvents: "none",
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  ...at(PC.x, PC.y, LABEL_R * 2, LABEL_R * 2, 15.8),
                  borderRadius: "50%",
                  background: lightLabel
                    ? "radial-gradient(circle at 35% 30%, rgba(255,255,255,.22), rgba(255,255,255,0) 55%), radial-gradient(circle at 70% 75%, rgba(0,0,0,.12), rgba(0,0,0,0) 60%)"
                    : "radial-gradient(circle at 35% 30%, rgba(255,255,255,.12), rgba(255,255,255,0) 55%)",
                  pointerEvents: "none",
                }}
              />
              {/* spindle */}
              <Stack
                x={PC.x}
                y={PC.y}
                w={9}
                h={9}
                z0={15.9}
                z1={22}
                n={5}
                color={(k) => mix(metal, BLACK, 0.5 - k * 0.07)}
                top={`radial-gradient(circle at 35% 30%, #fff, ${mix(metal, WHITE, 0.2)} 40%, ${mix(metal, BLACK, 0.35)})`}
              />

              {/* ---------- strobe lamp ---------- */}
              <Stack
                x={104}
                y={404}
                w={20}
                h={20}
                z0={0.3}
                z1={9}
                n={4}
                color={(k) => metalCyl([40, 41, 45], k)}
                top={
                  motorOn
                    ? `radial-gradient(circle at 40% 35%, #fff, ${mix(accent, WHITE, 0.3)} 30%, ${alpha(accent, 1)} 60%, ${mix(accent, BLACK, 0.4)})`
                    : `radial-gradient(circle at 40% 35%, #555, #1c1c1e 60%, #0b0b0c)`
                }
              />
              <div
                aria-hidden="true"
                style={{
                  ...at(104, 404, 70, 70, 9.2),
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${alpha(accent, 0.45)}, ${alpha(accent, 0)} 65%)`,
                  opacity: motorOn ? 1 : 0,
                  transition: "opacity .25s",
                  pointerEvents: "none",
                }}
              />

              {/* ---------- start / stop ---------- */}
              {keyBase(80, 462, 92, 38)}
              <div style={{ ...P3D, ...at(80, 462, 92, 38, 0) }}>
                <button
                  type="button"
                  className={`${cls}-key ${cls}-f`}
                  aria-label={motorOn ? "Stop" : "Start"}
                  aria-pressed={motorOn}
                  onClick={startStop}
                  style={key(false, motorOn)}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: motorOn ? accentCss : "#2a2a2d",
                      boxShadow: motorOn ? `0 0 6px ${alpha(accent, 0.9)}` : "inset 0 1px 1px rgba(0,0,0,.6)",
                    }}
                  />
                  START · STOP
                </button>
              </div>

              {/* ---------- 33 / 45 ---------- */}
              {([33, 45] as const).map((v, i) => {
                const x = 160 + i * 52;
                const on = rpm === v;
                return (
                  <React.Fragment key={v}>
                    {keyBase(x, 468, 44, 26)}
                    <div style={{ ...P3D, ...at(x, 468, 44, 26, 0) }}>
                      <button
                        type="button"
                        className={`${cls}-key ${cls}-f`}
                        aria-label={`${v} RPM`}
                        aria-pressed={on}
                        onClick={() => {
                          live.current.rpm = v;
                          setRpm(v);
                        }}
                        style={{ ...key(false, on), font: `800 10px/1 ${FONT}`, letterSpacing: "0.04em", flexDirection: "column", gap: 3 }}
                      >
                        <span>{v}</span>
                        <span
                          aria-hidden="true"
                          style={{
                            width: 14,
                            height: 2,
                            borderRadius: 1,
                            background: on ? accentCss : "#2a2a2d",
                            boxShadow: on ? `0 0 5px ${alpha(accent, 0.9)}` : "none",
                          }}
                        />
                      </button>
                    </div>
                  </React.Fragment>
                );
              })}
              <Label x={186} y={447} text="SPEED" color={inkSoft} size={5.5} w={80} spacing="0.3em" />

              {/* ---------- pitch fader ---------- */}
              <Label x={676} y={258} text="PITCH" color={inkSoft} size={5.5} w={80} spacing="0.3em" />
              {[-8, -4, 0, 4, 8].map((v) => (
                <React.Fragment key={v}>
                  <div
                    aria-hidden="true"
                    style={{ ...at(656, 355 + (v / 8) * 80, v === 0 ? 10 : 6, 1, 0.2), background: inkSoft, pointerEvents: "none" }}
                  />
                  <Label x={644} y={355 + (v / 8) * 80} text={v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0"} color={inkSoft} size={5.5} w={20} align="right" spacing="0" />
                </React.Fragment>
              ))}
              <div
                ref={slotRef}
                aria-hidden="true"
                style={{
                  ...at(676, 355, 7, 172, 0.15),
                  borderRadius: 4,
                  background: "#060607",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.08)",
                  pointerEvents: "none",
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  ...at(700, 355, 6, 6, 0.3),
                  borderRadius: "50%",
                  background: pitch === 0 ? accentCss : "#2a2a2d",
                  boxShadow: pitch === 0 ? `0 0 6px ${alpha(accent, 0.9)}` : "inset 0 1px 1px rgba(0,0,0,.6)",
                  pointerEvents: "none",
                }}
              />
              {(() => {
                const cy = 355 + (pitch / 0.08) * 80;
                return (
                  <>
                    <div
                      aria-hidden="true"
                      style={{
                        ...at(676, cy + 4, 40, 26, 0.25),
                        borderRadius: 4,
                        background: "rgba(0,0,0,.45)",
                        filter: "blur(2px)",
                        pointerEvents: "none",
                      }}
                    />
                    <Stack x={676} y={cy} w={34} h={20} z0={1} z1={8} n={4} radius={3} color={(k) => mix(plate, BLACK, 0.5 - k * 0.1)} />
                    <div
                      role="slider"
                      tabIndex={0}
                      className={`${cls}-cap`}
                      aria-label="Pitch"
                      aria-orientation="vertical"
                      aria-valuemin={-8}
                      aria-valuemax={8}
                      aria-valuenow={Math.round(pitch * 1000) / 10}
                      aria-valuetext={`${pitch > 0 ? "+" : ""}${(pitch * 100).toFixed(1)}%`}
                      onPointerDown={onPitchDown}
                      onPointerMove={onPitchMove}
                      onPointerUp={onPitchUp}
                      onPointerCancel={onPitchUp}
                      onDoubleClick={() => setPitchSafe(0)}
                      onKeyDown={onPitchKey}
                      style={{
                        ...at(676, cy, 34, 20, 8.6),
                        borderRadius: 3,
                        cursor: "ns-resize",
                        touchAction: "none",
                        background: `repeating-linear-gradient(180deg, rgba(255,255,255,.1) 0 1px, rgba(0,0,0,.25) 1px 3px), linear-gradient(180deg, ${mix(plate, WHITE, 0.2)}, ${mix(plate, WHITE, 0.06)})`,
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), inset 0 -1px 1px rgba(0,0,0,.4)",
                      }}
                    >
                      <div
                        style={{ ...ABS, left: 3, right: 3, top: 9, height: 2, borderRadius: 1, background: accentCss, pointerEvents: "none" }}
                      />
                    </div>
                  </>
                );
              })()}
              {keyBase(676, 470, 30, 18)}
              <div style={{ ...P3D, ...at(676, 470, 30, 18, 0) }}>
                <button
                  type="button"
                  className={`${cls}-key ${cls}-f`}
                  aria-label="Reset pitch"
                  onClick={() => setPitchSafe(0)}
                  style={{ ...key(false, false), font: `800 5.5px/1 ${FONT}`, letterSpacing: "0.14em" }}
                >
                  RESET
                </button>
              </div>

              {/* ---------- cue lever ---------- */}
              <Label x={668} y={160} text="CUE" color={inkSoft} size={5.5} w={60} spacing="0.3em" />
              <div
                aria-hidden="true"
                style={{
                  ...at(668, 196, 22, 48, 0.15),
                  borderRadius: 5,
                  background: "#08080a",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.08)",
                  pointerEvents: "none",
                }}
              />
              <Stack
                x={668}
                y={cueUp ? 182 : 210}
                w={14}
                h={12}
                z0={1}
                z1={10}
                n={4}
                radius={3}
                color={(k) => mix(armC, BLACK, 0.55 - k * 0.1)}
                top={`linear-gradient(180deg, ${armHi}, ${armMid})`}
                extra=""
              />
              <div style={{ ...P3D, ...at(668, 196, 26, 52, 0) }}>
                <button
                  type="button"
                  className={`${cls}-f`}
                  aria-label={cueUp ? "Lower tonearm" : "Lift tonearm"}
                  aria-pressed={cueUp}
                  onClick={toggleCue}
                  style={{
                    ...ABS,
                    inset: 0,
                    transform: "translateZ(11px)",
                    border: 0,
                    padding: 0,
                    background: "transparent",
                    cursor: "pointer",
                    borderRadius: 6,
                  }}
                />
              </div>

              {/* ---------- tonearm base ---------- */}
              <div
                aria-hidden="true"
                style={{
                  ...at(PIV.x + 3, PIV.y + 5, 92, 92, 0.1),
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(0,0,0,.6), rgba(0,0,0,0) 70%)",
                  pointerEvents: "none",
                }}
              />
              <Stack
                x={PIV.x}
                y={PIV.y}
                w={74}
                h={74}
                z0={0.3}
                z1={4}
                n={3}
                color={(k) => metalCyl([36, 37, 41], k)}
                top={`radial-gradient(circle at 40% 35%, #3a3b40, #1d1e21 70%)`}
              />
              {/* anti-skating scale */}
              <svg
                aria-hidden="true"
                width={74}
                height={74}
                viewBox="-37 -37 74 74"
                style={{ ...at(PIV.x, PIV.y, 74, 74, 4.2), overflow: "visible", pointerEvents: "none" }}
              >
                {Array.from({ length: 13 }, (_, k) => {
                  const a = ((-200 + k * 13) * Math.PI) / 180;
                  return (
                    <line
                      key={k}
                      x1={Math.cos(a) * 28}
                      y1={Math.sin(a) * 28}
                      x2={Math.cos(a) * (k % 4 === 0 ? 34 : 31.5)}
                      y2={Math.sin(a) * (k % 4 === 0 ? 34 : 31.5)}
                      stroke={inkSoft}
                      strokeWidth={0.8}
                    />
                  );
                })}
              </svg>
              <Stack
                x={PIV.x}
                y={PIV.y}
                w={34}
                h={34}
                z0={4.5}
                z1={20}
                n={7}
                color={(k) => metalCyl(armC, k)}
                top={`radial-gradient(circle at 40% 35%, ${armHi}, ${armMid} 60%, ${armLo})`}
              />
              {/* anti-skate knob */}
              <Stack
                x={PIV.x - 58}
                y={PIV.y + 14}
                w={16}
                h={16}
                z0={0.3}
                z1={8}
                n={4}
                color={(k) => metalCyl(armC, k)}
                top={`radial-gradient(circle at 40% 35%, ${armHi}, ${armMid} 60%, ${armLo})`}
              />
              <Label x={PIV.x - 58} y={PIV.y + 30} text="ANTI-SKATE" color={inkSoft} size={4.2} w={60} spacing="0.2em" />

              {/* ---------- arm rest ---------- */}
              <Stack
                x={REST_POST.x}
                y={REST_POST.y}
                w={12}
                h={12}
                z0={0.3}
                z1={ARM_Z - 4}
                n={7}
                color={(k) => metalCyl(armC, k)}
              />
              <Stack
                x={REST_POST.x}
                y={REST_POST.y}
                w={22}
                h={12}
                z0={ARM_Z - 4}
                z1={ARM_Z - 1}
                n={3}
                radius={6}
                extra={`rotate(${ALPHA_REST + 90}deg)`}
                color={() => "#1a1b1e"}
                top="linear-gradient(90deg, #4a4b51, #1b1c1f 28%, #0b0b0d 50%, #1b1c1f 72%, #4a4b51)"
              />

              {/* arm shadow on the record */}
              <div
                ref={shadowRef}
                aria-hidden="true"
                style={{ ...P3D, left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", pointerEvents: "none", transition: "opacity .4s" }}
              >
                <div
                  style={{
                    ...ABS,
                    left: 0,
                    top: -5,
                    width: tubeLen,
                    height: 10,
                    borderRadius: 5,
                    background: "rgba(0,0,0,.55)",
                    transformOrigin: "0 50%",
                    transform: `rotate(${tubeAng}deg)`,
                    filter: "blur(3px)",
                  }}
                />
                <div
                  style={{
                    ...ABS,
                    left: hsC.x - 31,
                    top: hsC.y - 9,
                    width: 62,
                    height: 18,
                    borderRadius: 4,
                    background: "rgba(0,0,0,.55)",
                    transform: `rotate(${HS_ANG}deg)`,
                    filter: "blur(3px)",
                  }}
                />
              </div>

              {/* reference points for turning pointer positions into arm angles */}
              {[
                [0, 0],
                [100, 0],
                [0, 100],
              ].map(([dx, dy], k) => (
                <div
                  key={k}
                  ref={(el) => {
                    markRef.current[k] = el;
                  }}
                  aria-hidden="true"
                  style={{ ...at(PIV.x + dx, PIV.y + dy, 2, 2, ARM_Z + 3), pointerEvents: "none", visibility: "hidden" }}
                />
              ))}

              {/* ---------- tonearm (turns about the pivot) ---------- */}
              <div ref={armRef} style={{ ...P3D, left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
                <div
                  style={{
                    ...P3D,
                    left: 0,
                    top: 0,
                    width: 0,
                    height: 0,
                    transform: `translateZ(${cueUp ? LIFT : 0}px)`,
                    transition: reduced ? "none" : `transform ${cueUp ? 0.3 : LOWER_S}s cubic-bezier(.3,.6,.4,1)`,
                  }}
                >
                  {/* gimbal */}
                  <Stack
                    x={0}
                    y={0}
                    w={30}
                    h={30}
                    z0={20}
                    z1={ARM_Z + 4}
                    n={5}
                    color={(k) => metalCyl([30, 31, 34], k)}
                    top={`radial-gradient(circle at 40% 35%, #55565c, #1e1f22 70%)`}
                  />
                  {/* counterweight and stub */}
                  <Stack x={-22} y={0} w={40} h={7} z0={ARM_Z} z1={ARM_Z + 4} n={3} radius={3} color={() => armMid} top={tubeShade} />
                  <Stack
                    x={-58}
                    y={0}
                    w={36}
                    h={30}
                    z0={ARM_Z - 4}
                    z1={ARM_Z + 7}
                    n={6}
                    radius={5}
                    color={(k) => mix(armC, BLACK, 0.6 - k * 0.06)}
                    top={`repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 1px, rgba(255,255,255,0) 1px 3px), linear-gradient(180deg, ${armLo}, ${armHi} 30%, ${armMid} 60%, ${armLo})`}
                  />
                  {/* tube */}
                  <div style={{ ...P3D, left: 0, top: 0, width: 0, height: 0, transform: `rotate(${tubeAng}deg)` }}>
                    <Stack
                      x={tubeLen / 2}
                      y={0}
                      w={tubeLen}
                      h={8}
                      z0={ARM_Z}
                      z1={ARM_Z + 4}
                      n={4}
                      radius={4}
                      color={(k) => mix(armC, BLACK, 0.5 - k * 0.1)}
                      top={tubeShade}
                    />
                  </div>
                  {/* collar where the headshell plugs in */}
                  <Stack x={J.x} y={J.y} w={14} h={12} z0={ARM_Z - 3} z1={ARM_Z + 4} n={4} radius={3} color={() => "#141416"} top="linear-gradient(180deg, #3a3b40, #121214)" />
                  {/* headshell */}
                  <Stack
                    x={hsC.x}
                    y={hsC.y}
                    w={62}
                    h={16}
                    z0={ARM_Z - 4}
                    z1={ARM_Z - 2}
                    n={2}
                    radius={3}
                    extra={`rotate(${HS_ANG}deg)`}
                    color={() => "#121214"}
                    top={`linear-gradient(180deg, #34353a, #17181b 60%, #0c0c0e)`}
                  />
                  {/* cartridge */}
                  <Stack
                    x={cartC.x}
                    y={cartC.y}
                    w={22}
                    h={12}
                    z0={16.6}
                    z1={ARM_Z - 4.5}
                    n={5}
                    radius={2}
                    extra={`rotate(${HS_ANG}deg)`}
                    color={(k) => mix(accent, BLACK, 0.45 - k * 0.08)}
                  />
                  {/* finger lift */}
                  <Stack
                    x={fingerC.x}
                    y={fingerC.y}
                    w={5}
                    h={18}
                    z0={ARM_Z - 3}
                    z1={ARM_Z - 1}
                    n={2}
                    radius={2}
                    extra={`rotate(${HS_ANG}deg)`}
                    color={() => armMid}
                    top={`linear-gradient(90deg, ${armLo}, ${armHi}, ${armLo})`}
                  />
                  {/* grab area: the whole arm is the control */}
                  <div
                    ref={armCtlRef}
                    role="slider"
                    tabIndex={0}
                    className={`${cls}-cap`}
                    aria-label="Tonearm"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={0}
                    aria-valuetext="Tonearm at rest"
                    onPointerDown={onArmDown}
                    onPointerMove={onArmMove}
                    onPointerUp={onArmUp}
                    onPointerCancel={onArmUp}
                    onKeyDown={onArmKey}
                    style={{
                      ...at(ARM_L / 2 + 4, -6, ARM_L + 34, 34, ARM_Z + 8),
                      borderRadius: 17,
                      cursor: "grab",
                      touchAction: "none",
                    }}
                  />
                </div>
              </div>

              {/* ---------- dust cover ---------- */}
              {showLid && (
                <div
                  data-lid={lidUp ? "open" : "closed"}
                  style={{
                    ...P3D,
                    left: 0,
                    top: 0,
                    width: W,
                    height: D,
                    transformOrigin: "50% 0",
                    transform: `translateZ(0.6px) rotateX(${lidUp ? LID_OPEN : 0}deg)`,
                    transition: reduced ? "none" : "transform .9s cubic-bezier(.3,.7,.25,1)",
                  }}
                >
                  {(() => {
                    const LH = 70;
                    const glass: React.CSSProperties = {
                      background: `linear-gradient(118deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,.06) 18%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 58%, rgba(255,255,255,.12) 64%, rgba(255,255,255,.03) 70%, rgba(255,255,255,0) 82%), ${alpha(lidDeep, 0.16)}`,
                      boxShadow: `inset 0 0 0 1px ${alpha(WHITE, 0.4)}, inset 0 0 0 2.5px ${alpha(lidDeep, 0.35)}, inset 0 0 18px ${alpha(lidDeep, 0.18)}`,
                      pointerEvents: "none",
                    };
                    return (
                      <>
                        <div style={{ ...ABS, left: 2, top: 2, width: W - 4, height: D - 4, transform: `translateZ(${LH}px)`, borderRadius: 6, ...glass }} />
                        <div
                          style={{
                            ...ABS,
                            left: 2,
                            top: D - 2 - LH,
                            width: W - 4,
                            height: LH,
                            transformOrigin: "50% 100%",
                            transform: "rotateX(-90deg)",
                            ...glass,
                          }}
                        />
                        <div
                          style={{
                            ...ABS,
                            left: 2,
                            top: 2,
                            width: W - 4,
                            height: LH,
                            transformOrigin: "50% 0",
                            transform: "rotateX(90deg)",
                            ...glass,
                          }}
                        />
                        <div
                          style={{
                            ...ABS,
                            left: 2,
                            top: 2,
                            width: LH,
                            height: D - 4,
                            transformOrigin: "0 50%",
                            transform: "rotateY(-90deg)",
                            ...glass,
                          }}
                        />
                        <div
                          style={{
                            ...ABS,
                            left: W - 2 - LH,
                            top: 2,
                            width: LH,
                            height: D - 4,
                            transformOrigin: "100% 50%",
                            transform: "rotateY(90deg)",
                            ...glass,
                          }}
                        />
                        {/* clicking the closed cover opens it */}
                        {!lidUp && (
                          <div
                            aria-hidden="true"
                            onClick={() => setLidIsOpen(true)}
                            style={{ ...ABS, left: 2, top: 2, width: W - 4, height: D - 4, transform: `translateZ(${LH + 0.5}px)`, cursor: "pointer" }}
                          />
                        )}
                        {/* handle on the front edge */}
                        <div
                          style={{
                            ...ABS,
                            left: W / 2 - 60,
                            top: D - 2 - LH,
                            width: 120,
                            height: LH,
                            transformOrigin: "50% 100%",
                            transform: "rotateX(-90deg) translateZ(0.5px)",
                          }}
                        >
                          <div
                            style={{
                              ...ABS,
                              left: 0,
                              right: 0,
                              top: 6,
                              height: 26,
                              borderRadius: 4,
                              background: `linear-gradient(180deg, ${mix(lid, WHITE, 0.35)}, ${mix(lid, BLACK, 0.25)})`,
                              boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), 0 1px 2px rgba(0,0,0,.35)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              font: `800 9px/1 ${FONT}`,
                              letterSpacing: "0.22em",
                              color: "#1b1c1f",
                            }}
                          >
                            {brand}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
