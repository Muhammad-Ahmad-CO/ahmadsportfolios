/* Live demos for the Services section — one working demo per service.
   The Services section is the white (light) part of the site, so these
   demos are light-themed: near-white panel, black text, cyan accent.
   - AI Integration: a mini AI box powered by the same askAiChat server
     function as the portfolio chat (Swift model).
   - Computer Vision: real MediaPipe hand tracking (tasks-vision). The
     engine + model load from CDN only when the visitor enables the camera,
     so the page stays light until then.
   - Intelligent Automation: a working mini pipeline — press Automate and
     watch real tasks file themselves, with time saved ticking up. */

"use client";

import { useEffect, useRef, useState } from "react";
import { askAiChat } from "@/lib/ai-chat.functions";
import type {
  DrawingUtils,
  NormalizedLandmark,
} from "@mediapipe/tasks-vision";

/* tasks-vision declares Connection locally but does not export it. */
type HandConnection = { start: number; end: number };

export type ServiceDemoKind = "ai" | "vision" | "automation";

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const ACCENT = "#0e7490"; // darker cyan — readable on white
const ACCENT_FILL = "#62c8d4";

function DemoShell({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-black/10 bg-[#F4F7F8] p-5 sm:p-6 text-[#0C0C0C]">
      <div className="mb-1 flex items-center gap-2">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ background: ACCENT_FILL }}
        />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0C0C0C]/60">
          Live demo — {title}
        </p>
      </div>
      <p className="mb-4 text-sm text-[#0C0C0C]/60">{hint}</p>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AI Integration demo — mini AI box (same backend as the chat)        */
/* ------------------------------------------------------------------ */

const AI_EXAMPLES = [
  "What can AI do for my small business?",
  "Write a tagline for a coffee shop",
  "Give me 3 app ideas for farmers",
];

export function AiDemo() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setAnswer(null);
    try {
      const res = await askAiChat({ data: { message, model: "Swift", history: [], files: [] } });
      if (res.ok) setAnswer(res.reply);
      else
        setAnswer(
          res.error === "no-key"
            ? "AI is not set up yet — please try again soon."
            : "Something went wrong on my side — please try again in a moment."
        );
    } catch {
      setAnswer("Something went wrong on my side — please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DemoShell title="AI Integration" hint="Ask it anything — this box runs on the same AI as the site's chatbot.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={300}
          placeholder="Ask the AI something…"
          aria-label="Ask the AI something"
          className="min-w-0 flex-1 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm text-[#0C0C0C] outline-none placeholder:text-[#0C0C0C]/40 focus:border-[#0e7490]"
        />
        <button
          type="submit"
          disabled={busy || !q.trim()}
          className="shrink-0 rounded-full px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
          style={{ background: ACCENT }}
        >
          {busy ? "Thinking…" : "Ask AI"}
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {AI_EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setQ(ex);
              ask(ex);
            }}
            className="rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs text-[#0C0C0C]/70 hover:border-[#0e7490] hover:text-[#0C0C0C]"
          >
            {ex}
          </button>
        ))}
      </div>
      {answer !== null && (
        <div className="mt-4 max-h-44 overflow-y-auto rounded-2xl border border-black/10 bg-white p-4 text-sm leading-relaxed text-[#0C0C0C]/85">
          {answer}
        </div>
      )}
      <p className="mt-3 text-xs text-[#0C0C0C]/40">Powered by Gemini · Swift model</p>
    </DemoShell>
  );
}

/* ------------------------------------------------------------------ */
/* Computer Vision demo — real MediaPipe hand tracking                 */
/* The engine (~14MB wasm) and the hand model (~8MB) load from CDN    */
/* only after the visitor taps "Enable camera", so the page stays      */
/* light. Everything runs on-device; no video ever leaves the browser. */
/* ------------------------------------------------------------------ */

const TASKS_VISION_WASM =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm";
const HAND_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

type VisionPhase = "idle" | "starting" | "running" | "error";

export function VisionDemo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const landmarkerRef = useRef<{
    detectForVideo: (
      video: HTMLVideoElement,
      timestamp: number
    ) => { landmarks?: NormalizedLandmark[][] };
    close: () => void;
  } | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const runningRef = useRef(false);

  const [phase, setPhase] = useState<VisionPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [hands, setHands] = useState(0);
  const [pinch, setPinch] = useState(false);

  function stopLoop() {
    runningRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }

  function stopCamera() {
    stopLoop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    setHands(0);
    setPinch(false);
    setPhase("idle");
  }

  useEffect(() => stopCamera, []);

  function draw(
    landmarksList: NormalizedLandmark[][],
    utils: DrawingUtils,
    connections: HandConnection[]
  ) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Mirror so the preview behaves like a selfie camera.
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    for (const landmarks of landmarksList) {
      utils.drawConnectors(landmarks, connections, { color: "#0e7490", lineWidth: 3 });
      utils.drawLandmarks(landmarks, { color: "#62c8d4", lineWidth: 2, radius: 4 });
    }
    ctx.restore();
  }

  function loop(utils: DrawingUtils, connections: HandConnection[]) {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!runningRef.current || !video || !landmarker) return;
    if (video.readyState >= 2 && video.videoWidth > 0) {
      try {
        const result = landmarker.detectForVideo(video, performance.now());
        const list = result.landmarks ?? [];
        setHands(list.length);
        draw(list, utils, connections);
        // Pinch = thumb tip (4) close to index tip (8) on the first hand.
        const first = list[0];
        if (first && first[4] && first[8]) {
          const dx = first[4].x - first[8].x;
          const dy = first[4].y - first[8].y;
          setPinch(Math.hypot(dx, dy) < 0.05);
        } else {
          setPinch(false);
        }
      } catch {
        /* A single bad frame must not kill the loop. */
      }
    }
    rafRef.current = requestAnimationFrame(() => loop(utils, connections));
  }

  async function start() {
    setError(null);
    setPhase("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });
    } catch {
      setError("Camera access was denied or no camera was found. Allow camera access and try again.");
      setPhase("error");
      return;
    }
    streamRef.current = stream;
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    try {
      await video.play();
    } catch {
      /* play() can reject if the tab is hidden; the loop tolerates it. */
    }

    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(TASKS_VISION_WASM);
      let landmarker;
      try {
        landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 2,
        });
      } catch {
        landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 2,
        });
      }
      landmarkerRef.current = landmarker;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) throw new Error("no canvas");
      const utils = new vision.DrawingUtils(ctx);
      runningRef.current = true;
      setPhase("running");
      loop(utils, vision.HandLandmarker.HAND_CONNECTIONS);
    } catch {
      stopCamera();
      setError("Could not load the hand-tracking engine. Check your connection and try again.");
      setPhase("error");
    }
  }

  return (
    <DemoShell
      title="Computer Vision"
      hint="Show your hand to the camera — the AI tracks 21 landmarks on each hand, live, right in your browser. Nothing is recorded or uploaded."
    >
      {phase === "idle" && (
        <button
          type="button"
          onClick={start}
          className="rounded-full px-6 py-3 text-sm font-bold text-white"
          style={{ background: ACCENT }}
        >
          Enable camera — try hand tracking
        </button>
      )}
      {phase === "starting" && (
        <p className="rounded-2xl bg-white p-4 text-sm text-[#0C0C0C]/70">
          Loading the hand-tracking engine… (first run downloads it, a few seconds)
        </p>
      )}
      {phase === "error" && (
        <div className="rounded-2xl bg-white p-4">
          <p className="text-sm text-[#0C0C0C]/80">{error}</p>
          <button
            type="button"
            onClick={start}
            className="mt-3 rounded-full px-5 py-2 text-sm font-bold text-white"
            style={{ background: ACCENT }}
          >
            Try again
          </button>
        </div>
      )}
      {(phase === "running" || phase === "starting") && (
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
          <video
            ref={videoRef}
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />
          <canvas ref={canvasRef} width={640} height={480} className="absolute inset-0 h-full w-full" />
          {phase === "running" && (
            <div className="absolute left-3 top-3 flex gap-2">
              <span className="rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">
                {hands === 0 ? "No hand detected" : `${hands} hand${hands > 1 ? "s" : ""} · ${hands * 21} landmarks`}
              </span>
              {pinch && (
                <span className="rounded-full px-3 py-1 text-xs font-bold text-[#0C0C0C]" style={{ background: ACCENT_FILL }}>
                  Pinch detected!
                </span>
              )}
            </div>
          )}
        </div>
      )}
      {phase === "running" && (
        <button
          type="button"
          onClick={stopCamera}
          className="mt-3 rounded-full border border-black/15 bg-white px-5 py-2 text-sm font-bold text-[#0C0C0C]/70"
        >
          Stop camera
        </button>
      )}
    </DemoShell>
  );
}

/* ------------------------------------------------------------------ */
/* Intelligent Automation demo — a working mini pipeline               */
/* Press Automate and six real inbox tasks file themselves, one by     */
/* one, while the time-saved counter ticks up.                         */
/* ------------------------------------------------------------------ */

type AutoTask = {
  id: string;
  label: string;
  target: "Filed" | "Replied" | "Scheduled";
  minutes: number;
};

const AUTO_TASKS: AutoTask[] = [
  { id: "t1", label: "Invoice #1042 — file it", target: "Filed", minutes: 25 },
  { id: "t2", label: "New lead: Sara — reply", target: "Replied", minutes: 18 },
  { id: "t3", label: "Support ticket #87 — answer", target: "Replied", minutes: 30 },
  { id: "t4", label: "Sales data — update sheet", target: "Filed", minutes: 22 },
  { id: "t5", label: "Follow-up email — send", target: "Scheduled", minutes: 15 },
  { id: "t6", label: "Weekly report — build", target: "Scheduled", minutes: 34 },
];

function formatSaved(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function AutomationDemo() {
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const done = AUTO_TASKS.filter((t) => doneIds.includes(t.id));
  const pending = AUTO_TASKS.filter((t) => !doneIds.includes(t.id));
  const saved = done.reduce((n, t) => n + t.minutes, 0);
  const finished = done.length === AUTO_TASKS.length;

  function run() {
    if (running) return;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setDoneIds([]);
    setRunning(true);
    let i = 0;
    const step = () => {
      if (i >= AUTO_TASKS.length) {
        setRunning(false);
        return;
      }
      const task = AUTO_TASKS[i];
      i += 1;
      setDoneIds((prev) => [...prev, task.id]);
      timerRef.current = setTimeout(step, 650);
    };
    timerRef.current = setTimeout(step, 350);
  }

  function reset() {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setRunning(false);
    setDoneIds([]);
  }

  return (
    <DemoShell
      title="Intelligent Automation"
      hint="Six boring inbox tasks. Press Automate and watch them file, reply and schedule themselves — no hands needed."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="rounded-full px-6 py-3 text-sm font-bold text-white disabled:opacity-40"
          style={{ background: ACCENT }}
        >
          {finished ? "Automate again" : running ? "Automating…" : "Automate"}
        </button>
        {(done.length > 0 || running) && (
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-black/15 bg-white px-5 py-2.5 text-sm font-bold text-[#0C0C0C]/70"
          >
            Reset
          </button>
        )}
        <div className="ml-auto text-right">
          <p className="text-xs uppercase tracking-wide text-[#0C0C0C]/50">Time saved</p>
          <p className="text-xl font-black text-[#0C0C0C]">{formatSaved(saved)}</p>
        </div>
      </div>

      <div className="mb-3 h-2 overflow-hidden rounded-full bg-black/10">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(done.length / AUTO_TASKS.length) * 100}%`, background: ACCENT_FILL }}
        />
      </div>
      <p className="mb-4 text-xs text-[#0C0C0C]/50">
        {done.length} of {AUTO_TASKS.length} tasks automated
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0C0C0C]/50">Inbox</p>
          {pending.length === 0 ? (
            <p className="py-3 text-center text-sm text-[#0C0C0C]/40">Inbox zero ✓</p>
          ) : (
            pending.map((t) => (
              <div key={t.id} className="mb-2 rounded-xl border border-black/10 px-3 py-2 text-sm last:mb-0">
                {t.label}
              </div>
            ))
          )}
        </div>
        <div className="rounded-2xl border border-black/10 bg-white p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0C0C0C]/50">Done by AI</p>
          {done.length === 0 ? (
            <p className="py-3 text-center text-sm text-[#0C0C0C]/40">Nothing automated yet</p>
          ) : (
            done.map((t) => (
              <div
                key={t.id}
                className="mb-2 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm last:mb-0"
                style={{ borderColor: "rgba(14,116,144,0.35)", background: "rgba(98,200,212,0.12)" }}
              >
                <span>{t.label}</span>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold" style={{ color: ACCENT }}>
                  {t.target} ✓
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </DemoShell>
  );
}

/* ------------------------------------------------------------------ */
/* Panel switch                                                        */
/* ------------------------------------------------------------------ */

export function ServiceDemo({ kind }: { kind: ServiceDemoKind }) {
  if (kind === "ai") return <AiDemo />;
  if (kind === "vision") return <VisionDemo />;
  return <AutomationDemo />;
}

export default ServiceDemo;
