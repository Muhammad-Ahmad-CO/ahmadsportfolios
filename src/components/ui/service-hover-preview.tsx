/* Hover preview card for the Services section.
   On desktop (fine pointer only), hovering a service row shows a small
   tilted card that follows the cursor with that service's real work:
   AI + Vision use real MediLens screenshots; Automation has no separate
   project photo, so its card shows the real result of the automation
   demo on this same page (6 tasks done, 2h 24m saved). The card hides
   while a demo panel is open and never appears on touch devices. */

"use client";

import { useEffect, useRef, useState } from "react";
import medilensHero from "@/assets/proj-medilens.jpg";
import medilensVerdict from "@/assets/medilens-s3.jpg";

export type HoverService = "ai" | "vision" | "automation";

export type MouseRef = React.MutableRefObject<{ x: number; y: number }>;

const CARD_W = 260;
const CARD_H = 300;

function AutomationMini() {
  const rows = [
    ["Invoice #1042", "Filed"],
    ["New lead: Sara", "Replied"],
    ["Weekly report", "Scheduled"],
  ];
  return (
    <div className="bg-[#0C0C0C] px-4 py-3 text-[#D7E2EA]">
      {rows.map(([task, done]) => (
        <div key={task} className="flex items-center justify-between py-1 text-xs">
          <span className="opacity-80">{task}</span>
          <span className="font-bold" style={{ color: "#62c8d4" }}>{done} ✓</span>
        </div>
      ))}
      <p className="mt-1 border-t border-white/10 pt-2 text-xs font-bold">
        +3 more · <span style={{ color: "#62c8d4" }}>2h 24m saved</span>
      </p>
    </div>
  );
}

const PREVIEWS: Record<HoverService, { tag: string; title: string; line: string; img?: string; mini?: boolean }> = {
  ai: {
    tag: "MediLens",
    title: "AI Integration & Web Apps",
    line: "AI that reads medical documents in seconds.",
    img: medilensHero,
  },
  vision: {
    tag: "MediLens · Scan",
    title: "Computer Vision Solutions",
    line: "Camera scan, AI verdict — no typing.",
    img: medilensVerdict,
  },
  automation: {
    tag: "Live demo result",
    title: "Intelligent Automation",
    line: "Repetitive work, done by AI while you watch.",
    mini: true,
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
  const pos = useRef({ x: 0, y: 0, rot: 0 });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = cardRef.current;
      if (el && service) {
        const tx = mouse.current.x;
        const ty = mouse.current.y;
        const dx = tx - pos.current.x;
        const dy = ty - pos.current.y;
        pos.current.x += dx * 0.18;
        pos.current.y += dy * 0.18;
        const targetRot = Math.max(-10, Math.min(10, dx * 0.35));
        pos.current.rot += (targetRot - pos.current.rot) * 0.2;
        const flip = tx > window.innerWidth - (CARD_W + 40);
        const left = pos.current.x + (flip ? -(CARD_W + 24) : 24);
        const top = Math.max(8, Math.min(window.innerHeight - CARD_H - 8, pos.current.y - CARD_H / 2));
        el.style.transform = `translate(${left}px, ${top}px) rotate(${pos.current.rot.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [service, mouse]);

  useEffect(() => {
    if (service) {
      pos.current.x = mouse.current.x;
      pos.current.y = mouse.current.y;
      pos.current.rot = 0;
      setShown(true);
    } else {
      setShown(false);
    }
  }, [service, mouse]);

  if (!service) return null;
  const p = PREVIEWS[service];
  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60] w-[260px] overflow-hidden rounded-2xl border border-black/10 bg-white text-[#0C0C0C] shadow-2xl transition-opacity duration-200"
      style={{ opacity: shown ? 1 : 0, willChange: "transform" }}
    >
      {p.img ? (
        <img src={p.img} alt="" className="h-[150px] w-full object-cover" />
      ) : (
        <AutomationMini />
      )}
      <div className="p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#0e7490" }}>
          {p.tag}
        </p>
        <p className="mt-1 text-sm font-black uppercase leading-tight">{p.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#0C0C0C]/60">{p.line}</p>
      </div>
    </div>
  );
}
