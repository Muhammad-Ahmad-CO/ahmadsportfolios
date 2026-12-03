/* Hover preview card for the Services section — animated edition.
   On desktop (fine pointer only), hovering a service row shows a bigger
   folder-cover card that follows the cursor with real 3D tilt (rotateX/Y
   from the cursor's offset to the card centre) plus a moving glare, and
   springs in on appear. Each service shows a DIFFERENT real project AND
   something alive: AI -> MediLens photo + a typewriter that types a
   question and the AI's answer on a loop; Vision -> a mini voxel runner
   game playing live on canvas (VoxelCraft-style); Automation -> Al Fajr
   Foods photo + a task ticker cycling the automation demo's 6 tasks.
   Websites -> Molten Studio photo + a site-status ticker (pages going
   live); Product Design -> Mehndi House photo + a typewriter that
   answers design questions on a loop.
   The card hides while a demo panel is open and never appears on touch. */

"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip } from "lucide-react";
import medilensHero from "@/assets/proj-medilens.jpg";
import alfjrImg from "@/assets/proj-alfjr.jpg";
import moltenImg from "@/assets/proj-molten.jpg";
import mehndiImg from "@/assets/proj-mehndi.jpg";
import voxelVideo from "@/assets/voxelcraft-recording.mp4";

export type HoverService = "ai" | "vision" | "automation" | "websites" | "design";

export type MouseRef = React.MutableRefObject<{ x: number; y: number }>;

const CARD_W = 320;
const CARD_H = 420;
const MAX_TILT = 12;

/* ---- AI typewriter (AI card): types a question, then the AI's answer. ---- */
const AI_PAIRS: [string, string][] = [
  ["What can AI do for my business?", "Automate replies, analyse docs, save hours."],
  ["Write a tagline for a coffee shop", "Brewed for slow mornings."],
  ["Give me 3 app ideas for farmers", "Mandi prices, crop doctor, weather alerts."],
];

function AiTypewriter({ pairs = AI_PAIRS }: { pairs?: [string, string][] }) {
  const [pair, setPair] = useState(0);
  const [phase, setPhase] = useState<"q" | "a">("q");
  const [n, setN] = useState(0);

  useEffect(() => {
    const text = phase === "q" ? pairs[pair][0] : pairs[pair][1];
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
      setPair((pair + 1) % pairs.length);
      setPhase("q");
      setN(0);
    }, 2400);
    return () => clearTimeout(timer);
  }, [pair, phase, n, pairs]);

  const text = (phase === "q" ? pairs[pair][0] : pairs[pair][1]).slice(0, n);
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

/* Design typewriter pairs (Product Design card). */
const DESIGN_PAIRS: [string, string][] = [
  ["What does product design include?", "Research, UX, UI — end to end."],
  ["How do you start a new product?", "Research first, then wireframes."],
  ["What is a design system?", "One source of truth for every screen."],
];

/* Site-status ticker rows (Websites card). */
const SITE_TASKS: [string, string][] = [
  ["Landing page", "Live"],
  ["Web app", "Live"],
  ["SEO audit", "Done"],
  ["Redesign", "Done"],
  ["Monthly care", "Active"],
];

const PREVIEWS: Record<
  HoverService,
  {
    wordmark: string;
    tint: string;
    dark: string;
    title: string;
    line: string;
    img: string;
    pairs?: [string, string][];
    video?: boolean;
    tasks?: [string, string][];
  }
> = {
  ai: {
    wordmark: "MediLens",
    tint: "#62c8d4",
    dark: "#0e7490",
    title: "AI Integration & Web Apps",
    line: "AI that reads medical documents in seconds.",
    img: medilensHero,
    pairs: AI_PAIRS,
  },
  vision: {
    wordmark: "Voxel",
    tint: "#8bc34a",
    dark: "#4a7a1f",
    title: "Computer Vision Solutions",
    line: "A living 3D Paris, rendered in real time.",
    img: voxelVideo,
    video: true,
  },
  automation: {
    wordmark: "Fajr",
    tint: "#e2574c",
    dark: "#b03a2e",
    title: "Intelligent Automation",
    line: "Orders & payments, handled automatically.",
    img: alfjrImg,
    tasks: AUTO_TASKS,
  },
  websites: {
    wordmark: "Molten",
    tint: "#f6d400",
    dark: "#8a7500",
    title: "Websites",
    line: "Interfaces, motion and identities for ambitious brands.",
    img: moltenImg,
    tasks: SITE_TASKS,
  },
  design: {
    wordmark: "Mehndi",
    tint: "#ddbd7f",
    dark: "#8a6d2f",
    title: "Product Design",
    line: "An online henna shop, designed end to end.",
    img: mehndiImg,
    pairs: DESIGN_PAIRS,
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
    const tasks = service ? PREVIEWS[service].tasks : undefined;
    if (!tasks) return;
    const timer = setInterval(() => setTick((v) => (v + 1) % tasks.length), 1400);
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
  const tasks = p.tasks ?? AUTO_TASKS;
  const [task, done] = tasks[tick % tasks.length];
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
      {/* paperclip pin, like the pin on a file — sticks out above the card */}
      <Paperclip
        className="absolute -top-[13px] left-5 z-10 h-7 w-7"
        style={{ color: p.dark, transform: "rotate(-8deg)", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))" }}
        strokeWidth={2.5}
      />
      <div
        className="svc-preview-in relative overflow-hidden rounded-2xl border border-black/10 bg-white text-[#0C0C0C] shadow-2xl"
        style={{ transform: shown ? "scale(1)" : "scale(0.92)" }}
      >
        {/* tint accent bar */}
        <div className="h-1.5 w-full" style={{ background: p.tint }} />
        {p.video ? (
          <video
            ref={(el) => {
              // Force playback on mount: the autoplay attribute alone is not
              // enough in every browser (muted autoplay can still stall).
              if (el) el.play().catch(() => {});
            }}
            src={p.img}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="h-[170px] w-full object-cover"
          />
        ) : (
          <img src={p.img} alt="" className="h-[170px] w-full object-cover" />
        )}
        <div className="p-4 pt-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: p.dark }}>
            {p.wordmark}
          </p>
          <p className="mt-1 text-base font-black uppercase leading-tight">{p.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#0C0C0C]/60">{p.line}</p>
          {p.pairs && <AiTypewriter pairs={p.pairs} />}
          {p.tasks && (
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
