/* Hover preview card for the Services section — animated edition.
   On desktop (fine pointer only), hovering a service row shows a bigger
   folder-cover card that follows the cursor with real 3D tilt (rotateX/Y
   from the cursor's offset to the card centre) plus a moving glare, and
   springs in on appear. Each service shows a DIFFERENT real project AND
   something alive: AI -> MediLens photo + a typewriter that types a
   question and the AI's answer on a loop; Vision -> a mini voxel runner
   game playing live on canvas (VoxelCraft-style); Automation -> Al Fajr
   Foods photo + a task ticker cycling the automation demo's 6 tasks.
   The card hides while a demo panel is open and never appears on touch. */

"use client";

import { useEffect, useRef, useState } from "react";
import medilensHero from "@/assets/proj-medilens.jpg";
import alfjrImg from "@/assets/proj-alfjr.jpg";

export type HoverService = "ai" | "vision" | "automation";

export type MouseRef = React.MutableRefObject<{ x: number; y: number }>;

const CARD_W = 320;
const CARD_H = 420;
const MAX_TILT = 12;

/* ---- Mini voxel runner (Vision card): a tiny game that plays itself. ---- */
function VoxelRunner() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = 640;
    const H = 340;
    const GROUND = 262;
    canvas.width = W;
    canvas.height = H;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;

    const draw = () => {
      const scroll = t * 3;
      // sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#6ec1f5");
      sky.addColorStop(1, "#d8f0ff");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // sun
      ctx.fillStyle = "#ffd94d";
      ctx.beginPath();
      ctx.arc(560, 52, 26, 0, Math.PI * 2);
      ctx.fill();
      // clouds
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      for (let i = 0; i < 3; i++) {
        const cx = (((120 + i * 260 - t * 0.6) % 760) + 760) % 760 - 80;
        const cy = 44 + i * 26;
        ctx.beginPath();
        ctx.roundRect(cx, cy, 74, 22, 11);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + 18, cy + 4, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // floating voxel cubes
      for (let i = 0; i < 3; i++) {
        const bx = 90 + i * 210;
        const by = 96 + Math.sin(t * 0.05 + i * 2) * 8;
        ctx.fillStyle = "#5da83c";
        ctx.fillRect(bx, by, 26, 26);
        ctx.fillStyle = "#8a5a2b";
        ctx.fillRect(bx, by + 20, 26, 6);
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(bx, by, 26, 6);
      }
      // ground (scrolling voxel columns)
      for (let x = -40; x < W + 40; x += 40) {
        const gx = x - (scroll % 40);
        ctx.fillStyle = "#5da83c";
        ctx.fillRect(gx, GROUND, 40, 18);
        ctx.fillStyle = "#8a5a2b";
        ctx.fillRect(gx, GROUND + 18, 40, H - GROUND - 18);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(gx + 38, GROUND, 2, H - GROUND);
        ctx.fillStyle = "#6fbf45";
        ctx.fillRect(gx + 6, GROUND + 4, 8, 4);
        ctx.fillRect(gx + 24, GROUND + 8, 8, 4);
      }
      // obstacles (blocks) — one every 380 world px
      let nearestObsX = Infinity;
      for (let k = 0; k < 4; k++) {
        const ox = (((k * 380 - scroll) % 760) + 760) % 760 - 60;
        ctx.fillStyle = "#3c3c46";
        ctx.fillRect(ox, GROUND - 40, 40, 40);
        ctx.fillStyle = "#55555f";
        ctx.fillRect(ox, GROUND - 40, 40, 8);
        ctx.fillStyle = "#e2574c";
        ctx.fillRect(ox + 6, GROUND - 34, 10, 10);
        if (ox > 60 && ox < nearestObsX) nearestObsX = ox;
      }
      // coins
      for (let k = 0; k < 4; k++) {
        const cx = (((k * 380 + 170 - scroll) % 760) + 760) % 760 - 60;
        if (Math.abs(cx - 120) < 24) continue; // collected
        ctx.fillStyle = "#ffd94d";
        ctx.fillRect(cx, GROUND - 64, 18, 18);
        ctx.fillStyle = "#f5b90d";
        ctx.fillRect(cx + 4, GROUND - 60, 10, 10);
      }
      // character jump: driven by the nearest obstacle
      let jumpH = 0;
      if (nearestObsX < 280) {
        const p = Math.max(0, Math.min(1, (280 - nearestObsX) / 180));
        jumpH = Math.sin(p * Math.PI) * 78;
      }
      const charX = 120;
      const feetY = GROUND - jumpH;
      // shadow
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(charX + 14, GROUND + 6, 20 - jumpH * 0.12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // legs (running swing, tucked while jumping)
      const swing = jumpH > 4 ? 0 : Math.sin(t * 0.35) * 5;
      ctx.fillStyle = "#2b2b33";
      ctx.fillRect(charX + 4, feetY - 12, 8, 12 + (swing > 0 ? swing : 0));
      ctx.fillRect(charX + 16, feetY - 12, 8, 12 + (swing < 0 ? -swing : 0));
      // body
      ctx.fillStyle = "#2f7fe0";
      ctx.fillRect(charX + 2, feetY - 30, 24, 18);
      // head
      ctx.fillStyle = "#ffcf9e";
      ctx.fillRect(charX + 4, feetY - 48, 20, 18);
      ctx.fillStyle = "#3c2a1a";
      ctx.fillRect(charX + 4, feetY - 48, 20, 6);
      ctx.fillStyle = "#1c1c22";
      ctx.fillRect(charX + 18, feetY - 40, 3, 3);
      // score
      ctx.fillStyle = "rgba(12,12,12,0.55)";
      ctx.beginPath();
      ctx.roundRect(12, 12, 132, 30, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px system-ui, sans-serif";
      ctx.fillText(`SCORE ${String(Math.floor(t / 10)).padStart(4, "0")}`, 22, 32);
    };

    const loop = () => {
      t++;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="h-[170px] w-full" aria-hidden="true" />;
}

/* ---- AI typewriter (AI card): types a question, then the AI's answer. ---- */
const AI_PAIRS: [string, string][] = [
  ["What can AI do for my business?", "Automate replies, analyse docs, save hours."],
  ["Write a tagline for a coffee shop", "Brewed for slow mornings."],
  ["Give me 3 app ideas for farmers", "Mandi prices, crop doctor, weather alerts."],
];

function AiTypewriter() {
  const [pair, setPair] = useState(0);
  const [phase, setPhase] = useState<"q" | "a">("q");
  const [n, setN] = useState(0);

  useEffect(() => {
    const text = phase === "q" ? AI_PAIRS[pair][0] : AI_PAIRS[pair][1];
    if (n < text.length) {
      const timer = setTimeout(() => setN(n + 1), phase === "q" ? 45 : 28);
      return () => clearTimeout(timer);
    }
    if (phase === "q") {
      const timer = setTimeout(() => {
        setPhase("a");
        setN(0);
      }, 500);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setPair((pair + 1) % AI_PAIRS.length);
      setPhase("q");
      setN(0);
    }, 2400);
    return () => clearTimeout(timer);
  }, [pair, phase, n]);

  const text = (phase === "q" ? AI_PAIRS[pair][0] : AI_PAIRS[pair][1]).slice(0, n);
  return (
    <p className="mt-3 flex items-center gap-2 rounded-lg bg-[#0C0C0C] px-3 py-2 text-xs text-[#D7E2EA]">
      <span className="shrink-0 font-bold" style={{ color: "#62c8d4" }}>
        {phase === "q" ? "You ›" : "AI ›"}
      </span>
      <span className="min-w-0 flex-1 truncate">
        {text}
        <span className="animate-pulse">▍</span>
      </span>
    </p>
  );
}

const AUTO_TASKS: [string, string][] = [
  ["Invoice #1042", "Filed"],
  ["New lead: Sara", "Replied"],
  ["Support ticket #87", "Replied"],
  ["Sales data", "Filed"],
  ["Follow-up email", "Scheduled"],
  ["Weekly report", "Scheduled"],
];

const PREVIEWS: Record<
  HoverService,
  {
    wordmark: string;
    tint: string;
    dark: string;
    title: string;
    line: string;
    img?: string;
    live?: "ai" | "vision";
    ticker?: boolean;
  }
> = {
  ai: {
    wordmark: "MediLens",
    tint: "#62c8d4",
    dark: "#0e7490",
    title: "AI Integration & Web Apps",
    line: "AI that reads medical documents in seconds.",
    img: medilensHero,
    live: "ai",
  },
  vision: {
    wordmark: "Voxel",
    tint: "#8bc34a",
    dark: "#4a7a1f",
    title: "Computer Vision Solutions",
    line: "A living 3D Paris, rendered in real time.",
    live: "vision",
  },
  automation: {
    wordmark: "Fajr",
    tint: "#e2574c",
    dark: "#b03a2e",
    title: "Intelligent Automation",
    line: "Orders & payments, handled automatically.",
    img: alfjrImg,
    ticker: true,
  },
};

export default function ServiceHoverPreview({
  service,
  mouse,
}: {
  service: HoverService | null;
  mouse: MouseRef;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, rx: 0, ry: 0 });
  const [shown, setShown] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (service !== "automation") return;
    const timer = setInterval(() => setTick((v) => (v + 1) % AUTO_TASKS.length), 1400);
    return () => clearInterval(timer);
  }, [service]);

  useEffect(() => {
    let raf = 0;
    const tickFrame = () => {
      const el = cardRef.current;
      if (el && service) {
        const tx = mouse.current.x;
        const ty = mouse.current.y;
        const dx = tx - pos.current.x;
        const dy = ty - pos.current.y;
        pos.current.x += dx * 0.18;
        pos.current.y += dy * 0.18;
        const flip = tx > window.innerWidth - (CARD_W + 40);
        const left = pos.current.x + (flip ? -(CARD_W + 24) : 24);
        const top = Math.max(8, Math.min(window.innerHeight - CARD_H - 8, pos.current.y - CARD_H / 2));
        const cx = left + CARD_W / 2;
        const cy = top + CARD_H / 2;
        const targetRy = Math.max(-MAX_TILT, Math.min(MAX_TILT, ((tx - cx) / (CARD_W / 2)) * MAX_TILT));
        const targetRx = Math.max(-MAX_TILT, Math.min(MAX_TILT, -((ty - cy) / (CARD_H / 2)) * MAX_TILT));
        pos.current.rx += (targetRx - pos.current.rx) * 0.2;
        pos.current.ry += (targetRy - pos.current.ry) * 0.2;
        el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) perspective(900px) rotateX(${pos.current.rx.toFixed(2)}deg) rotateY(${pos.current.ry.toFixed(2)}deg)`;
        const g = glareRef.current;
        if (g) {
          const gx = Math.max(0, Math.min(100, ((tx - left) / CARD_W) * 100));
          const gy = Math.max(0, Math.min(100, ((ty - top) / CARD_H) * 100));
          g.style.background = `radial-gradient(circle at ${gx.toFixed(0)}% ${gy.toFixed(0)}%, rgba(255,255,255,0.45), rgba(255,255,255,0) 60%)`;
        }
      }
      raf = requestAnimationFrame(tickFrame);
    };
    raf = requestAnimationFrame(tickFrame);
    return () => cancelAnimationFrame(raf);
  }, [service, mouse]);

  useEffect(() => {
    if (service) {
      pos.current.x = mouse.current.x;
      pos.current.y = mouse.current.y;
      pos.current.rx = 0;
      pos.current.ry = 0;
      setTick(0);
      setShown(true);
    } else {
      setShown(false);
    }
  }, [service, mouse]);

  if (!service) return null;
  const p = PREVIEWS[service];
  const [task, done] = AUTO_TASKS[tick % AUTO_TASKS.length];
  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60] w-[320px] transition-opacity duration-200"
      style={{ opacity: shown ? 1 : 0, willChange: "transform" }}
    >
      <style>{`
        .svc-preview-in { transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
        @keyframes svc-tick-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .svc-tick-in { animation: svc-tick-in 0.35s ease; }
      `}</style>
      {/* binder-clip tab, like the project folder covers — sticks out above the card */}
      <div
        className="absolute -top-[10px] left-5 z-10 h-5 w-11 rounded-lg shadow"
        style={{ background: p.tint, transform: "rotate(-4deg)", filter: "brightness(0.85)" }}
      />
      <div
        className="svc-preview-in relative overflow-hidden rounded-2xl border border-black/10 bg-white text-[#0C0C0C] shadow-2xl"
        style={{ transform: shown ? "scale(1)" : "scale(0.92)" }}
      >
        {/* tint accent bar */}
        <div className="h-1.5 w-full" style={{ background: p.tint }} />
        {p.live === "vision" ? (
          <VoxelRunner />
        ) : (
          <img src={p.img} alt="" className="h-[170px] w-full object-cover" />
        )}
        <div className="p-4 pt-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: p.dark }}>
            {p.wordmark}
          </p>
          <p className="mt-1 text-base font-black uppercase leading-tight">{p.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#0C0C0C]/60">{p.line}</p>
          {p.live === "ai" && <AiTypewriter />}
          {p.ticker && (
            <p key={tick} className="svc-tick-in mt-3 flex items-center justify-between rounded-lg bg-[#0C0C0C] px-3 py-2 text-xs text-[#D7E2EA]">
              <span className="opacity-80">{task}</span>
              <span className="font-bold" style={{ color: "#62c8d4" }}>{done} ✓</span>
            </p>
          )}
        </div>
        {/* moving glare, follows the cursor across the card */}
        <div ref={glareRef} className="pointer-events-none absolute inset-0" />
        {/* frosted sheen */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 40%)" }}
        />
      </div>
    </div>
  );
}
