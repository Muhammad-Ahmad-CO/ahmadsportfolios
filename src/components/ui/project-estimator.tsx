/* Project estimator for the Services section.
   Three controls (service, features, timeline) instantly produce a price
   range + time estimate. "Start this project" pre-fills the footer contact
   form's message with the estimate summary and scrolls down to it.
   The numbers are rough estimates, never a quote — the panel says so. */

"use client";

import { useMemo, useState } from "react";

type ServiceKey = "ai" | "vision" | "automation" | "websites" | "design";
type TimelineKey = "standard" | "fast" | "urgent";

const SERVICES: { key: ServiceKey; label: string; base: number; weeks: number }[] = [
  { key: "ai", label: "AI Integration & Web Apps", base: 800, weeks: 3 },
  { key: "vision", label: "Computer Vision Solutions", base: 1200, weeks: 4 },
  { key: "automation", label: "Intelligent Automation", base: 600, weeks: 2 },
  { key: "websites", label: "Websites", base: 800, weeks: 3 },
  { key: "design", label: "Product Design", base: 500, weeks: 2 },
];

const TIMELINES: { key: TimelineKey; label: string; hint: string; mult: number; time: number }[] = [
  { key: "standard", label: "Standard", hint: "No rush", mult: 1.0, time: 1 },
  { key: "fast", label: "Fast", hint: "Need it soon", mult: 1.4, time: 0.6 },
  { key: "urgent", label: "Urgent", hint: "ASAP", mult: 1.8, time: 0.35 },
];

const PER_FEATURE = 150;

function round50(n: number) {
  return Math.round(n / 50) * 50;
}

function fmt(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

function formatWeeks(w: number) {
  const rounded = Math.max(1, Math.round(w * 2) / 2);
  return rounded === 1 ? "about 1 week" : `about ${rounded} weeks`;
}

export default function ProjectEstimator() {
  const [service, setService] = useState<ServiceKey>("ai");
  const [features, setFeatures] = useState(4);
  const [timeline, setTimeline] = useState<TimelineKey>("standard");

  const estimate = useMemo(() => {
    const svc = SERVICES.find((s) => s.key === service)!;
    const tl = TIMELINES.find((t) => t.key === timeline)!;
    const price = (svc.base + features * PER_FEATURE) * tl.mult;
    const low = round50(price * 0.85);
    const high = round50(price * 1.2);
    const weeks = (svc.weeks + (features - 1) * 0.5) * tl.time;
    return { svc, tl, low, high, weeks };
  }, [service, features, timeline]);

  function startProject() {
    const summary =
      `Hi Ahmed, I'd like to start a project: ${estimate.svc.label}, ` +
      `${features} feature${features > 1 ? "s" : ""}, ${estimate.tl.label} delivery. ` +
      `Estimated ${fmt(estimate.low)} – ${fmt(estimate.high)}, ${formatWeeks(estimate.weeks)}. ` +
      `Please send me a quote.`;
    const footer = document.querySelector("#footer");
    const box = document.querySelector<HTMLTextAreaElement>('#footer textarea[name="message"]');
    if (box) {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value"
      )?.set;
      if (setter) setter.call(box, summary);
      else box.value = summary;
      box.dispatchEvent(new Event("input", { bubbles: true }));
    }
    footer?.scrollIntoView({ behavior: "smooth" });
    if (box) setTimeout(() => box.focus({ preventScroll: true }), 600);
  }

  return (
    <div className="mt-14 rounded-3xl border border-black/10 bg-[#F4F7F8] p-5 sm:p-8 text-[#0C0C0C]">
      <div className="mb-1 flex items-center gap-2">
        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#62c8d4" }} />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0C0C0C]/60">
          Project estimator
        </p>
      </div>
      <h3 className="mb-1 text-2xl font-black uppercase tracking-tight sm:text-3xl">
        What will it cost?
      </h3>
      <p className="mb-6 text-sm text-[#0C0C0C]/60">
        Pick a service, drag the features, choose a timeline — the estimate updates instantly.
      </p>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0C0C0C]/50">
              1 · Which service?
            </p>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setService(s.key)}
                  aria-pressed={service === s.key}
                  className="rounded-full border px-4 py-2 text-sm font-bold transition-colors"
                  style={{
                    borderColor: service === s.key ? "#0e7490" : "rgba(12,12,12,0.2)",
                    background: service === s.key ? "#0e7490" : "#fff",
                    color: service === s.key ? "#fff" : "#0C0C0C",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[#0C0C0C]/50">
              <span>2 · How many features?</span>
              <span className="text-sm normal-case tracking-normal" style={{ color: "#0e7490" }}>
                {features} feature{features > 1 ? "s" : ""}
              </span>
            </p>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={features}
              onChange={(e) => setFeatures(Number(e.target.value))}
              aria-label="Number of features"
              className="w-full"
              style={{ accentColor: "#0e7490" }}
            />
            <div className="flex justify-between text-xs text-[#0C0C0C]/40">
              <span>1 · Simple</span>
              <span>10 · Complex</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0C0C0C]/50">
              3 · When do you need it?
            </p>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTimeline(t.key)}
                  aria-pressed={timeline === t.key}
                  className="rounded-full border px-4 py-2 text-sm font-bold transition-colors"
                  style={{
                    borderColor: timeline === t.key ? "#0e7490" : "rgba(12,12,12,0.2)",
                    background: timeline === t.key ? "#0e7490" : "#fff",
                    color: timeline === t.key ? "#fff" : "#0C0C0C",
                  }}
                >
                  {t.label} <span className="font-normal opacity-70">· {t.hint}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#0C0C0C] p-6 text-[#D7E2EA]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D7E2EA]/50">
              Estimated price
            </p>
            <p className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
              {fmt(estimate.low)} – {fmt(estimate.high)}
            </p>
            <p className="mt-3 text-sm text-[#D7E2EA]/70">
              {formatWeeks(estimate.weeks)} · {estimate.svc.label} · {features} feature
              {features > 1 ? "s" : ""} · {estimate.tl.label}
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={startProject}
              className="w-full rounded-full py-3 text-sm font-bold text-[#0C0C0C] transition-opacity hover:opacity-90"
              style={{ background: "#62c8d4" }}
            >
              Start this project →
            </button>
            <p className="mt-3 text-center text-xs text-[#D7E2EA]/40">
              Rough estimate — final quote after a short call.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
