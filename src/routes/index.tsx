import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { motion, useScroll, useTransform, useMotionValue, useSpring, useInView } from "framer-motion";

import { AppWindow, ArrowUpRight, Mail, Home, Sparkles, Instagram } from "lucide-react";
import portrait from "@/assets/portrait.png";
import { PROJECTS } from "@/data/projects";
import type { LookbookSheet } from "@/components/ui/frosted-folder-lookbook";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";
import medilensS2 from "@/assets/medilens-s2.jpg";
import medilensS3 from "@/assets/medilens-s3.jpg";
import medilensS4 from "@/assets/medilens-s4.jpg";
import traptowerS4 from "@/assets/traptower-s4.jpg";
import voxelcraftS2 from "@/assets/voxelcraft-s2.jpg";
import voxelcraftS3 from "@/assets/voxelcraft-s3.jpg";
import voxelcraftS4 from "@/assets/voxelcraft-s4.jpg";
import moltenS4 from "@/assets/molten-s4.jpg";
import monolithS4 from "@/assets/monolith-s4.jpg";
import mehndiS4 from "@/assets/mehndi-s4.jpg";
import curaS4 from "@/assets/cura-s4.jpg";
import drakonS4 from "@/assets/drakon-s4.jpg";
import verdantS4 from "@/assets/verdant-s4.jpg";
import alfjrS4 from "@/assets/alfjr-s4.jpg";
import diwanayDilPoster from "@/assets/diwanay-dil-poster.jpg";
import sandsOfTimePoster from "@/assets/sands-of-time-poster.jpg";
import safarnamaPoster from "@/assets/safarnama-poster.jpg";
import alfaazPoster from "@/assets/alfaaz-poster.jpg";
import tumPoster from "@/assets/tum-poster.jpg";
import chaloDoorKahinPoster from "@/assets/chalo-door-kahin-poster.jpg";
import timeOutPoster from "@/assets/time-out-poster.jpg";

import { CrowdCanvas } from "@/components/CrowdCanvas";
import { BlastPortrait } from "@/components/ui/blast-portrait";
import FrostedDigitalClock from "@/components/ui/frosted-digital-clock";
import { LensClock } from "@/components/ui/lens-clock";
import { ClockSwitch, type ClockMode } from "@/components/ui/clock-switch";

import GlassCard from "@/components/ui/glass-card";
import HangingIdCard from "@/components/ui/hanging-id-card";

import Preloader from "@/components/ui/preloader";
import { GlyphMatrix } from "@/components/ui/glyph-matrix";
import { IntegrationTicker } from "@/components/ui/integration-ticker";
import { ContributionGraph } from "@/components/ui/contribution-graph";
import { Dock, DockIcon } from "@/components/ui/dock";
import { CodeBlast } from "@/components/ui/code-blast";
import { GlyphBackground } from "@/components/ui/backgrounds-glyph";
import { DecodeText } from "@/components/ui/decode-text";
import ProjectEstimator from "@/components/ui/project-estimator";
import ServiceHoverPreview, { type HoverService } from "@/components/ui/service-hover-preview";
import KeycapOrb, { type Keycap } from "@/components/ui/keycap-orb";
import { ParticleText } from "@/components/ui/particle-text";
import { ThemeSwitch, type ThemeMode } from "@/components/ui/theme-switch";
import { FaqBuildOverlay } from "@/components/ui/faq-build-animation";
import { Turntable, type DiscTrack } from "@/components/ui/turntable";
import DiscCascadeCarousel, { type DiscCascadeItem } from "@/components/ui/disc-cascade-carousel";
import { notifyNowPlaying } from "@/lib/mascot-events";

const FloatingStar = lazy(() => import("@/components/floating-star"));
const FrostedFolderLookbook = lazy(() => import("@/components/ui/frosted-folder-lookbook"));

// OS Dock Popup: the whole os-dock folder is one lazy chunk — it loads
// only after the dock button is used, so first paint is untouched.
const OsDockPopup = lazy(() => import("@/components/os-dock/os-popup"));

const OG_IMAGE =
  "https://ahmadsportfolios.lovable.app/__l5e/assets-v1/aa312427-1156-4d89-b0c4-deef4309bf2d/og-portfolio.jpg";
const HOME_DESC =
  "Muhammad Ahmed, AI specialist and web developer in Pakistan, delivering AI integration, computer vision and modern websites. Explore services and live projects.";

const FAQS = [
  { q: "What services do you offer?", a: "AI integration (chatbots, LLM features, speech and automation), computer vision solutions, custom fast websites and web apps, and product design (user research, UX audits, UI design and prototyping) — from landing pages to full multi-page products." },
  { q: "Are you available for freelance or full-time work?", a: "Yes. I take on freelance projects and I'm open to remote contract or full-time roles. Send a message through the contact form with a short brief." },
  { q: "What are typical project timelines?", a: "A landing page usually takes 1–2 weeks, a multi-page website 2–4 weeks, and AI-powered features or apps 3–8 weeks depending on scope." },
  { q: "What is your tech stack?", a: "React, TypeScript, Tailwind CSS, Framer Motion and Three.js/WebGL on the front-end, plus LLM APIs, MediaPipe and Supabase for AI work." },
  { q: "How does the collaboration process work?", a: "Discovery call → written scope and timeline → design and build with regular previews → feedback rounds → launch and handover with support." },
  { q: "How can I request a quote?", a: "Use the “Get in touch” form below with your goals, timeline and budget range. I'll reply by email with an estimate, usually within 1–2 days." },
];

// TODO(owner): Add 2–3 REAL client testimonials (quote, full name, role/company).
// Leave this empty until you have real ones — the section stays hidden while empty.
const TESTIMONIALS: { quote: string; name: string; role: string }[] = [];

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Muhammad Ahmed — AI Specialist & Web Developer" },
      {
        name: "description",
        content: HOME_DESC,
      },
      { property: "og:title", content: "Muhammad Ahmed — AI Specialist & Web Developer" },
      { property: "og:description", content: HOME_DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://ahmadsportfolios.lovable.app/" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Muhammad Ahmed — AI Specialist & Web Developer" },
      { name: "twitter:description", content: HOME_DESC },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: "https://ahmadsportfolios.lovable.app/" }],
  }),
});


const EMAIL = "ahmadkaimkhani40@gmail.com";
const EMAIL_URL = `mailto:${EMAIL}?subject=Project%20Inquiry`;
const PHONE = "0314-1241710";
const GITHUB = "https://github.com/Muhammad-Ahmad-CO";
const INSTAGRAM = "https://www.instagram.com/ahmadkaimkhanii/";

/* ---------------- Reusable ---------------- */
function FadeIn({
  children,
  delay = 0,
  y = 30,
  x = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ContactButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={EMAIL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Send an email to Muhammad Ahmed"
      role="button"
      className={`group inline-flex items-center gap-2 rounded-full px-5 py-2.5 md:px-7 md:py-3 text-sm md:text-base uppercase tracking-wider text-[#0C0C0C] font-medium transition-transform hover:scale-105 ${className}`}
      style={{ background: "linear-gradient(180deg, #BBCCD7 0%, #D7E2EA 100%)" }}
    >
      Contact Me
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
    </a>
  );
}

function LiveProjectButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-4 py-2 md:px-5 md:py-2.5 text-xs md:text-sm uppercase tracking-wider text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA] hover:text-[#0C0C0C]"
    >
      Live Project
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
    </a>
  );
}

function Magnet({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15 });
  const sy = useSpring(y, { stiffness: 150, damping: 15 });

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - (rect.left + rect.width / 2);
    const my = e.clientY - (rect.top + rect.height / 2);
    x.set(mx * strength);
    y.set(my * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx, y: sy }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.2"],
  });
  const chars = text.split("");
  return (
    <p
      ref={ref}
      className="text-center font-medium leading-relaxed mx-auto max-w-[640px] flex flex-wrap justify-center"
      style={{
        color: "#D7E2EA",
        fontSize: "clamp(1rem, 2vw, 1.35rem)",
      }}
    >
      {chars.map((c, i) => {
        const start = i / chars.length;
        const end = start + 1 / chars.length;
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const opacity = useTransform(scrollYProgress, [start, end], [0.15, 1]);
        return (
          <motion.span key={i} style={{ opacity }}>
            {c === " " ? "\u00A0" : c}
          </motion.span>
        );
      })}
    </p>
  );
}

/* ---------------- TextRoll ---------------- */
const STAGGER = 0.035;
function TextRoll({ children, center = true }: { children: string; center?: boolean }) {
  const letters = children.split("");
  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className="relative block overflow-hidden whitespace-nowrap"
      style={{ lineHeight: 1 }}
    >
      <span className="block">
        {letters.map((l, i) => {
          const delay = center ? STAGGER * Math.abs(i - (letters.length - 1) / 2) : STAGGER * i;
          return (
            <motion.span
              key={i}
              variants={{ initial: { y: 0 }, hovered: { y: "-100%" } }}
              transition={{ duration: 0.35, ease: "easeInOut", delay }}
              className="inline-block"
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </span>
      <span className="absolute inset-0 block" aria-hidden="true">
        {letters.map((l, i) => {
          const delay = center ? STAGGER * Math.abs(i - (letters.length - 1) / 2) : STAGGER * i;
          return (
            <motion.span
              key={i}
              variants={{ initial: { y: "100%" }, hovered: { y: 0 } }}
              transition={{ duration: 0.35, ease: "easeInOut", delay }}
              className="inline-block"
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </span>
    </motion.span>
  );
}

/* ---------------- Sections ---------------- */
function Hero() {
  return (
    <section
      id="hero"
      className="relative flex h-screen min-h-[700px] flex-col"
      style={{ overflowX: "clip" }}
    >
      {/* Navbar */}
      <FadeIn y={-20} delay={0}>
        <nav className="flex items-center justify-end gap-3 px-4 sm:px-6 md:px-10 pt-6 md:pt-8">
          <ul className="flex min-w-0 flex-wrap justify-end gap-x-2 gap-y-1 sm:gap-x-4 md:gap-x-6 text-[0.7rem] sm:text-sm lg:text-[1.1rem] uppercase tracking-wider text-[#D7E2EA]">
            {[
              { l: "About", h: "#about" },
              { l: "Projects", h: "#projects" },
              { l: "Now Playing", h: "#now-playing" },
              { l: "FAQ", h: "#faq" },
              { l: "Contact", h: "#footer" },
            ].map((n) => (
              <li key={n.l}>
                {n.l === "Contact" ? (
                  <CodeBlast enabled density={95}>
                    <a
                      href={n.h}
                      className="inline-block rounded-full border border-transparent px-2 py-1 sm:px-3 sm:py-1.5 transition-colors duration-300 hover:border-white/10 hover:bg-[#0C0C0C] hover:text-[#D7E2EA]"
                    >
                      <TextRoll>{n.l}</TextRoll>
                    </a>
                  </CodeBlast>
                ) : (
                  <a
                    href={n.h}
                    className="inline-block rounded-full border border-transparent px-2 py-1 sm:px-3 sm:py-1.5 transition-colors duration-300 hover:border-white/10 hover:bg-[#0C0C0C] hover:text-[#D7E2EA]"
                  >
                    <TextRoll>{n.l}</TextRoll>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </FadeIn>

      {/* Heading */}
      <div className="mt-20 sm:mt-8 md:-mt-5">
        <FadeIn y={40} delay={0.15}>
          <h1 className="hero-heading sr-only">Hi, I&rsquo;m Muhammad Ahmed</h1>
          <div className="w-full">
            <ParticleText text="HI, I'M" className="particle-heading h-[18vw] max-h-[185px] w-full" cursorRadius={45} />
            {/* Single line, as wide as the viewport allows, so the name renders
                as big as one line can be — the full width plus a wider fit
                (0.98) is what makes it bigger than before. */}
            <ParticleText text="MUHAMMAD AHMED" className="particle-heading hidden h-[18vw] max-h-[185px] w-full sm:block" cursorRadius={55} fitRatio={0.98} letterSpacing={-0.1} />
            <div className="sm:hidden">
              <ParticleText text="MUHAMMAD" className="particle-heading h-[18vw] max-h-[185px] w-full" cursorRadius={55} />
              <ParticleText text="AHMED" className="particle-heading h-[18vw] max-h-[185px] w-full" cursorRadius={55} />
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Bottom bar — pb-24 at sm/md so the row clears the fixed dock
          (dock top sits ~80px above the viewport bottom; pb-12 left the
          CONTACT ME button tucked under the dock at tablet widths). */}
      <div className="relative z-20 mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 px-4 sm:px-6 md:px-10 pb-24 sm:pb-24 md:pb-24 lg:pb-12">
        <FadeIn y={20} delay={0.35} className="min-w-0 max-w-[150px] sm:max-w-[260px] md:max-w-[120px] lg:max-w-[260px]">
          <p
            className="font-light uppercase tracking-wide"
            style={{
              color: "#D7E2EA",
              fontSize: "clamp(0.65rem, 1.4vw, 1.5rem)",
            }}
          >
            Driving the Future with AI &amp; Code
          </p>
        </FadeIn>
        <FadeIn y={20} delay={0.5} className="relative flex flex-col items-end gap-1">
          <CodeBlast enabled density={85}>
            <ContactButton />
          </CodeBlast>
        </FadeIn>
      </div>


      {/* Portrait (passport-style avatar frame) */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-0 bottom-40 sm:bottom-24 z-10 flex items-end justify-center"
      >
        <Magnet strength={0.1}>
          <div
            className="keep-color portrait-shadow pointer-events-auto relative mx-auto"
          >
            {/* Soft radial glow behind subject */}
            <div
              aria-hidden
              className="absolute -inset-6 -z-10"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(187,204,215,0.28) 0%, rgba(187,204,215,0.08) 45%, transparent 75%)",
                filter: "blur(8px)",
              }}
            />
            <PortraitAvatar />
          </div>
        </Magnet>
      </motion.div>
    </section>
  );
}

function PortraitAvatar() {
  const [blasted, setBlasted] = useState(false);

  return (
    <div
      className="group relative rounded-[28px] h-[210px] w-[170px] sm:h-[300px] sm:w-[245px] md:h-[380px] md:w-[310px] lg:h-[440px] lg:w-[360px] transition-[background,border-color,box-shadow] duration-500 ease-out"
      // Blast only when the pointer genuinely MOVES over the frame.
      // mouseenter also fires when scrolling slides the portrait under a
      // stationary cursor, which left the photo "vanished" (blasted) after
      // a jump back to the top until the mouse moved. A mousemove with
      // nonzero movement means the user actually moved onto the photo.
      onMouseMove={(e) => {
        if (e.movementX !== 0 || e.movementY !== 0) setBlasted(true);
      }}
      onMouseLeave={() => setBlasted(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") setBlasted((v) => !v);
      }}
      style={{
        touchAction: "manipulation",
        border: `1px solid ${blasted ? "transparent" : "rgba(215,226,234,0.22)"}`,
        padding: "10px",
        background: blasted
          ? "transparent"
          : "linear-gradient(160deg, rgba(215,226,234,0.10) 0%, rgba(187,204,215,0.04) 60%, rgba(12,12,12,0.35) 100%)",
        boxShadow: blasted
          ? "none"
          : "inset 0 1px 0 rgba(255,255,255,0.08), 0 30px 60px -20px rgba(0,0,0,0.6)",
      }}
    >
      <BlastPortrait
        src={portrait}
        alt="Muhammad Ahmed portrait"
        rows={9}
        cols={7}
        radius="20px"
        blasted={blasted}
        className="h-full w-full grayscale transition-[filter] duration-700 ease-out group-hover:grayscale-0"
      />
      <GlyphMatrix
        color="#D7E2EA"
        cellSize={12}
        mutationRate={0.05}
        interval={100}
        fadeBottom={0.5}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[10px] rounded-[20px] mix-blend-screen transition-opacity duration-500 ease-out ${
          blasted ? "opacity-0" : "opacity-40"
        }`}
      />
    </div>
  );
}



function Marquee() {
  return (
    <section className="py-16 md:py-24">
      <IntegrationTicker />
    </section>
  );
}


const ABOUT_PARAS = [
  "I'm Muhammad Ahmed, a Software Engineering student at Sindh Agriculture University, Tandojam, and a passionate AI Specialist. I don't just write code; I orchestrate AI.",
  "I build AI-driven automation and intelligent solutions — using LLMs to scaffold complex architectures, debug deeply and optimize algorithms, always following industry-standard clean code.",
];
// TODO: replace placeholder stats (AI integrations, years coding) with real numbers.
const ABOUT_STATS = [
  { n: `${PROJECTS.length}+`, l: "Live projects" },
  { n: "5+", l: "AI integrations" },
  { n: "3+", l: "Years coding" },
];
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Keycap Orb keys for the About panel — centre first. The first 12 are the
 * same tools the old logo cloud showed (as short text labels: the orb draws
 * legends, not logo images); the rest are coding glyphs (terminal, braces,
 * </> …), so not every cap carries a tool name.
 */
const ORB_KEYS: Keycap[] = [
  { label: "AI", finish: "cobalt", hotkey: "a" },
  { label: "React", finish: "ash", hotkey: "r" },
  { label: "TS", finish: "ink", hotkey: "t" },
  { label: "JS", finish: "ink", hotkey: "j" },
  { label: "Next", finish: "ash" },
  { label: "TW", finish: "ink" },
  { label: "HF", finish: "glass" },
  { label: "LC", finish: "ink" },
  { label: "n8n", finish: "ash" },
  { label: "Git", finish: "ink" },
  { label: "Docker", finish: "ink" },
  { label: "SK", finish: "glass" },
  { icon: "terminal", finish: "ink" },
  { icon: "braces", finish: "ash" },
  { icon: "code", finish: "ink" },
  { icon: "slash", finish: "cobalt" },
  { icon: "hash", finish: "ink" },
  { icon: "bolt", finish: "ash" },
  { icon: "search", finish: "ink" },
  { icon: "gear", finish: "ink" },
  { icon: "check", finish: "lime" },
  { icon: "chevrons", finish: "ash" },
  { icon: "layers", finish: "glass" },
  { icon: "cube", finish: "glass" },
  { label: "Esc", finish: "lime" },
  { icon: "star", finish: "ink" },
  { icon: "heart", finish: "glass" },
  { icon: "cursor", finish: "ash" },
  { icon: "folder", finish: "ash" },
  { icon: "shield", finish: "ink" },
  { icon: "quote", finish: "ink" },
  { icon: "at", finish: "glass" },
];

/** Site-theme palette for the orb — dark caps, light #D7E2EA caps like the
 * site's buttons, cyan #62c8d4 glow and cyan caps instead of cobalt blue. */
const ORB_PALETTE = {
  ink: { cap: "#17181d", legend: "#d7e2ea" },
  ash: { cap: "#d7e2ea", legend: "#0c0c0c" },
  glass: { cap: "#9fd8e8", legend: "#0e7490" },
  cobalt: { cap: "#62c8d4", legend: "#0c0c0c" },
  lime: { cap: "#0f6b7a", legend: "#d7e2ea" },
} as const;

function About() {
  const targetRef = useRef<HTMLDivElement>(null);
  const inView = useInView(targetRef, { once: true, amount: 0.2 });
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  // Fade the floating star out while About is on screen, so it never
  // covers the keycap orb; the star itself is untouched (body class + CSS,
  // same pattern as the folder-open fade).
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => document.body.classList.toggle("about-in-view", entry.isIntersecting),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      document.body.classList.remove("about-in-view");
    };
  }, []);
  const show = inView || reduce;
  const fade = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease: EASE, delay: 0.35 + i * 0.08 },
  });
  const lines: ReactNode[] = [
    <>I build intelligent</>,
    <>systems with <em className="about-accent">AI</em> &amp; code.</>,
  ];

  return (
    <section
      id="about"
      ref={targetRef}
      className="relative w-full px-5 pt-24 pb-36 sm:px-8 sm:pt-28 md:px-10 md:pt-36 md:pb-44"
    >
      <div className="about-panel mx-auto grid w-full max-w-[1100px] items-center gap-10 rounded-3xl p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_360px] md:gap-14 md:p-14">
        <div className="order-2 text-center md:order-1 md:text-left">
          <p className="about-eyebrow inline-flex items-center gap-3 text-xs uppercase sm:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-current" />
            <DecodeText text="About" active={show} />
          </p>
          <h2 className="about-heading mt-5 font-bold" style={{ fontSize: "clamp(2rem, 5vw, 60px)", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            {lines.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block"
                  initial={reduce ? false : { y: "110%" }}
                  animate={show ? { y: "0%" } : undefined}
                  transition={{ duration: 0.9, ease: EASE, delay: i * 0.09 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h2>
          <div className="mt-8 space-y-5">
            {ABOUT_PARAS.map((p, i) => (
              <motion.p key={i} {...fade(i)} className="about-description mx-auto max-w-[560px] text-base leading-[1.7] sm:text-[17px] md:mx-0 md:text-lg">
                {p}
              </motion.p>
            ))}
          </div>
          <dl className="mt-10 grid grid-cols-[1fr_1.8fr_1fr] gap-4 border-t border-white/10 pt-8 lg:grid-cols-3">
            {ABOUT_STATS.map((s, i) => (
              <motion.div key={s.l} {...fade(i + 2)}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="about-heading font-bold" style={{ fontSize: "clamp(1.75rem, 4vw, 44px)", lineHeight: 1 }}>{s.n}</dd>
                <dd className="about-eyebrow about-stat-label mt-2 text-[10px] uppercase lg:text-xs" aria-hidden="true">{s.l}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
        <motion.div {...fade(0)} className="order-1 mx-auto w-48 sm:w-60 md:order-2 md:w-full">
          <KeycapOrb
            keys={ORB_KEYS}
            palette={ORB_PALETTE}
            background="#0c0c0c"
            glow="#62c8d4"
            scale={0.92}
            height="clamp(240px, 62vw, 375px)"
            className="keep-color"
            aria-label="Tools and code keys as a spinning keycap ball. Drag to spin it, press a cap, or focus it and type."
          />
        </motion.div>
      </div>
    </section>
  );
}


const SERVICES: { n: string; name: string; d: string; preview: HoverService }[] = [
  { n: "01", name: "AI Integration & Web Apps", d: "Seamlessly embedding intelligent models and third-party AI services into existing systems — and building responsive, modern web apps that leverage AI on the frontend and backend.", preview: "ai" },
  { n: "02", name: "Computer Vision Solutions", d: "Real-time hand tracking, object detection, and MediaPipe-powered interactive experiences.", preview: "vision" },
  { n: "03", name: "Intelligent Automation", d: "Automating repetitive coding tasks, data pipelines, and workflow optimisation using LLMs and scripting.", preview: "automation" },
  { n: "04", name: "Websites", d: "Modern, fast websites and web apps — from landing pages to full multi-page products, plus redesigns, SEO basics and ongoing care.", preview: "websites" },
  { n: "05", name: "Product Design", d: "User research, UX audits and MVP planning, with UI design, prototyping and design systems that turn ideas into products people enjoy using.", preview: "design" },
];

function Services() {
  const [hovered, setHovered] = useState<HoverService | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);
  return (
    <section
      id="services"
      className="keep-color bg-white rounded-t-[40px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 md:py-28"
      onMouseMove={(e) => {
        mouseRef.current = { x: e.clientX, y: e.clientY };
      }}
    >
      <FadeIn>
        <h2
          className="font-black uppercase tracking-tight text-[#0C0C0C] mb-16 sm:mb-20 md:mb-28"
          style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
        >
          Services
        </h2>
      </FadeIn>
      <div onMouseLeave={() => setHovered(null)}>
        {SERVICES.map((s, i) => (
          <FadeIn key={s.n} delay={i * 0.08}>
            <div
              onMouseEnter={() => setHovered(s.preview)}
              className="flex flex-col md:flex-row md:items-center gap-3 md:gap-10 py-8 md:py-10 select-none"
              style={{ borderTop: "1px solid rgba(12,12,12,0.15)" }}
            >
              <span
                className="font-light text-[#0C0C0C]/80"
                style={{ fontSize: "clamp(2rem, 6vw, 4.5rem)" }}
              >
                {s.n}
              </span>
              <h3
                className="uppercase font-medium text-[#0C0C0C] md:w-1/3"
                style={{ fontSize: "clamp(1.25rem, 2.5vw, 2rem)" }}
              >
                {s.name}
              </h3>
              <p className="text-[#0C0C0C]/60 md:flex-1 md:text-right text-base md:text-lg max-w-2xl md:ml-auto">
                {s.d}
              </p>
            </div>
          </FadeIn>
        ))}
        <div style={{ borderTop: "1px solid rgba(12,12,12,0.15)" }} />
      </div>
      <ProjectEstimator />
      {canHover && <ServiceHoverPreview service={hovered} mouse={mouseRef} />}
    </section>
  );
}




const FOLDER_WORDMARK: Record<string, string> = {
  medilens: "MediLens",
  "trap-tower": "Trap",
  voxelcraft: "Voxel",
  "molten-studio": "Molten",
  "monolith-studio": "Monolith",
  "mehndi-house": "Mehndi",
  "cura-climate": "CURA",
  "dragon-type-specimen": "Drakon",
  "verdant-studio": "Verdant",
  "al-fajr-foods": "Fajr",
};

/* One folder colour per project, so the 10 files don't all look alike. */
const FOLDER_TINT: Record<string, string> = {
  medilens: "#62c8d4",
  "trap-tower": "#f08a1d",
  voxelcraft: "#8bc34a",
  "molten-studio": "#f6d400",
  "monolith-studio": "#8a7cf5",
  "mehndi-house": "#ddbd7f",
  "cura-climate": "#9aa5ad",
  "dragon-type-specimen": "#de0902",
  "verdant-studio": "#2f9e6e",
  "al-fajr-foods": "#e2574c",
};

/* The 4 polaroid pages inside each project's folder: image + caption.
   All 40 images are real screenshots of the project itself. */
function sheetsFor(p: (typeof PROJECTS)[number]): LookbookSheet[] {
  const images: Record<string, string[]> = {
    medilens: [p.img ?? "", medilensS2, medilensS3, medilensS4],
    "trap-tower": [p.img ?? "", p.gallery[0], p.gallery[1], traptowerS4],
    voxelcraft: [p.img ?? "", voxelcraftS2, voxelcraftS3, voxelcraftS4],
    "molten-studio": [p.img ?? "", p.gallery[0], p.gallery[1], moltenS4],
    "monolith-studio": [p.img ?? "", p.gallery[0], p.gallery[1], monolithS4],
    "mehndi-house": [p.img ?? "", p.gallery[0], p.gallery[1], mehndiS4],
    "cura-climate": [p.img ?? "", p.gallery[0], p.gallery[1], curaS4],
    "dragon-type-specimen": [p.img ?? "", p.gallery[0], p.gallery[1], drakonS4],
    "verdant-studio": [p.img ?? "", p.gallery[0], p.gallery[1], verdantS4],
    "al-fajr-foods": [p.img ?? "", p.gallery[0], p.gallery[1], alfjrS4],
  };
  const labels: Record<string, { title: string; code: string; detail: string }[]> = {
    medilens: [
      { title: "Home hero", code: "01 · Hero", detail: "Know your medicine is real" },
      { title: "How it works", code: "02 · Steps", detail: "Capture, verify, verdict" },
      { title: "Green verdict", code: "03 · Genuine", detail: "Explained green verdict" },
      { title: "Red verdict", code: "04 · Risk", detail: "Explained red verdict" },
    ],
    "trap-tower": [
      { title: "Logo", code: "01 · Logo", detail: "Pixel logo, hero over spikes" },
      { title: "World map", code: "02 · Map", detail: "44 doors, 215 levels" },
      { title: "Gameplay", code: "03 · Level", detail: "Saws, spikes, moving floors" },
      { title: "Main menu", code: "04 · Menu", detail: "Play, levels, made by Ahmed" },
    ],
    voxelcraft: [
      { title: "In game", code: "01 · World", detail: "Third-person voxel world" },
      { title: "Metro Station", code: "02 · Seed 7", detail: "Tramway Invalides, red car" },
      { title: "City plaza", code: "03 · Seed 123", detail: "Billboards, church, crowd" },
      { title: "Metro Station", code: "04 · Seed 2026", detail: "Yellow taxi, villagers" },
    ],
    "molten-studio": [
      { title: "Hero", code: "01 · Hero", detail: "Moltenstudio in giant yellow type" },
      { title: "Manifesto", code: "02 · Craft", detail: "We make them liquid" },
      { title: "Work grid", code: "03 · Work", detail: "Transparent gadgets, 12 clients" },
      { title: "Reach out", code: "04 · Contact", detail: "Black footer, glove peace sign" },
    ],
    "monolith-studio": [
      { title: "Hero", code: "01 · Hero", detail: "Statue, Brooklyn NYC" },
      { title: "About", code: "02 · About", detail: "Contemporary tattoo studio" },
      { title: "About text", code: "03 · Story", detail: "Between drawing, sculpture, skin" },
      { title: "Artists", code: "04 · Artists", detail: "25 resident artists" },
    ],
    "mehndi-house": [
      { title: "Hero", code: "01 · Hero", detail: "Organic Henna, Est. 2012 Lahore" },
      { title: "The Mehndi Edit", code: "02 · Shop", detail: "Bridal trousseau, cones, designs" },
      { title: "Delivery & studio", code: "03 · Visit", detail: "TCS delivery, Liberty Market Lahore" },
      { title: "Henna hand", code: "04 · Craft", detail: "Hand in the Mughal arch" },
    ],
    "cura-climate": [
      { title: "Hero", code: "01 · Hero", detail: "8% of global CO2 emissions" },
      { title: "Our approach", code: "02 · Process", detail: "Separates process CO2 at source" },
      { title: "Proof points", code: "03 · Proof", detail: "84% reduction, 99 TPA pilot" },
      { title: "Collaborators", code: "04 · Partners", detail: "Validating with industry leaders" },
    ],
    "dragon-type-specimen": [
      { title: "Cover", code: "01 · Cover", detail: "Black dragon, red Ember cover" },
      { title: "Alphabet", code: "02 · A–Z", detail: "Uppercase, alternates, numerals" },
      { title: "Type Tester", code: "03 · Tester", detail: "AHMED in the real DRAKON face" },
      { title: "Dragon", code: "04 · Dragon", detail: "Black WebGL dragon, open jaw" },
    ],
    "verdant-studio": [
      { title: "Hero", code: "01 · Hero", detail: "Design, reimagined" },
      { title: "Philosophy", code: "02 · Ideas", detail: "Ideas that grow beyond expected" },
      { title: "Capabilities", code: "03 · Craft", detail: "Creative direction, field study" },
      { title: "Services", code: "04 · Services", detail: "Interactive dev, visual strategy" },
    ],
    "al-fajr-foods": [
      { title: "Hero", code: "01 · Home", detail: "Latifabad's home of biryani, BBQ" },
      { title: "Menu", code: "02 · Menu", detail: "A whole kitchen, one address" },
      { title: "Instagram", code: "03 · Social", detail: "Fresh from our kitchen, daily" },
      { title: "Intro", code: "04 · Intro", detail: "Taste that feels like home" },
    ],
  };
  const imgs = images[p.slug] ?? [];
  return (labels[p.slug] ?? []).map((l, i) => ({ image: imgs[i] ?? "", ...l }));
}

/* The warp ring's cards: the same 10 real projects. Each card is its
   project's file — name + category on top, file number as the big numeral,
   year + role at the bottom, and a mesh gradient through the project's
   folder tint (the card casts that tint's glow on the top/bottom edges).
   Clicking the front card opens that folder — its 4 pictures — in an
   overlay, and closing it returns to the ring. The live-project button
   stays in the caption below the ring. */
function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a: string, b: string, t: number): string {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
/* 42 mesh colours sampled from a gradient through the project tint, with a
   deterministic per-cell wobble so the B-spline mesh reads organic instead
   of a flat gradient. */
function meshFor(tint: string): string[] {
  const anchors = [
    mixHex(tint, "#000000", 0.88),
    mixHex(tint, "#000000", 0.55),
    tint,
    mixHex(tint, "#ffffff", 0.35),
    mixHex(tint, "#ffffff", 0.72),
  ];
  const out: string[] = [];
  for (let k = 0; k < 42; k++) {
    const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
    const wob = x - Math.floor(x); // 0..1, deterministic per cell
    const t = Math.min(1, Math.max(0, k / 41 + (wob - 0.5) * 0.22));
    const seg = Math.min(3, Math.floor(t * 4));
    out.push(mixHex(anchors[seg], anchors[seg + 1], t * 4 - seg));
  }
  return out;
}
const WARP_CARDS: WarpCard[] = PROJECTS.map((p) => {
  const tint = FOLDER_TINT[p.slug] ?? "#62c8d4";
  return {
    title: `${p.name}\n${p.category}`,
    value: p.n,
    footer: `${p.year} · ${p.role}`,
    mesh: meshFor(tint),
    numeral: [tint, "#ffffff"],
    glow: tint,
    accent: tint,
    detail: "none",
  };
});

function Projects() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const p = PROJECTS[activeIdx] ?? PROJECTS[0]!;
  const openProject = openSlug
    ? (PROJECTS.find((x) => x.slug === openSlug) ?? null)
    : null;

  // Fade the decorative star out while a folder overlay is open.
  useEffect(() => {
    document.body.classList.toggle("ffl-open-any", openSlug !== null);
    return () => document.body.classList.remove("ffl-open-any");
  }, [openSlug]);

  return (
    <>
      <section
        id="projects"
        className="relative z-10 bg-[#0C0C0C] -mt-10 md:-mt-14 rounded-t-[40px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-16 md:pt-20 pb-20"
      >
        <FadeIn>
          <h2
            className="hero-heading font-black uppercase tracking-tight mb-10 md:mb-16"
            style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
          >
            Project
          </h2>
        </FadeIn>
        <div className="overflow-hidden rounded-[28px] border border-white/10 h-[74svh] min-h-[480px]">
          <WarpCarousel
            cards={WARP_CARDS}
            background="#0C0C0C"
            ariaLabel="Projects"
            interval={6}
            onIndexChange={setActiveIdx}
            onCardClick={(index) => {
              const hit = PROJECTS[index];
              if (hit) setOpenSlug(hit.slug);
            }}
          />
        </div>
        <p className="mt-4 text-xs uppercase tracking-wider opacity-50">Click the front card to open its file — drag or use arrow keys to spin</p>
        <div className="mt-6 flex flex-col gap-3 text-[#D7E2EA]">
          <p className="text-sm md:text-base leading-relaxed opacity-80 max-w-3xl">{p.desc}</p>
          <div className="flex flex-wrap items-center gap-3">
            <LiveProjectButton href={p.url} />
            <Link
              to="/portfolio/$slug"
              params={{ slug: p.slug }}
              className="inline-flex w-fit items-center gap-2 text-sm uppercase tracking-wider underline-offset-4 hover:underline"
            >
              View case study <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/15 px-3 py-1 text-[0.65rem] md:text-xs uppercase tracking-wider opacity-70"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-16 flex justify-center">
          <Link
            to="/portfolio"
            className="group inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-6 py-3 text-sm md:text-base uppercase tracking-wider text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA] hover:text-[#0C0C0C]"
          >
            View full portfolio
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
          </Link>
        </div>
      </section>
      {openProject && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 md:p-8"
          onClick={() => setOpenSlug(null)}
          role="dialog"
          aria-label={`${openProject.name} file`}
        >
          <div
            className="relative w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close file"
              onClick={() => setOpenSlug(null)}
              className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#D7E2EA] text-lg font-bold text-[#0C0C0C] shadow-lg"
            >
              ×
            </button>
            <ClientOnly fallback={<div className="aspect-[16/10] w-full bg-[#090a08]" />}>
              <Suspense fallback={<div className="aspect-[16/10] w-full bg-[#090a08]" />}>
                <FrostedFolderLookbook
                  title={`File ${openProject.n}`}
                  subtitle={openProject.name}
                  line={`${openProject.category} · ${openProject.year}`}
                  footer="Handle with care"
                  wordmark={FOLDER_WORDMARK[openProject.slug] ?? openProject.name}
                  tint={FOLDER_TINT[openProject.slug] ?? "#62c8d4"}
                  sheets={sheetsFor(openProject)}
                  height="min(80svh, 660px)"
                  defaultOpen
                  onOpenChange={(isOpen) => {
                    if (!isOpen) setOpenSlug(null);
                  }}
                />
              </Suspense>
            </ClientOnly>
          </div>
        </div>
      )}
    </>
  );
}

function Footer() {
  return (
    <footer id="footer" className="relative overflow-hidden bg-[#0C0C0C] border-t border-white/10">
      <GlyphBackground
        className="px-6 pt-16 md:pt-24 pb-44 sm:pb-40 md:pb-48"
        glowColor="#D7E2EA"
        shapeColor="#62c8d4"
      >
      <div className="relative z-10 max-w-5xl mx-auto grid gap-12 md:grid-cols-2 items-center text-[#D7E2EA]">
        <div className="text-center md:text-left space-y-4">
          <h2
            className="hero-heading font-black uppercase break-words"
            style={{ fontSize: "clamp(1.9rem, 5.5vw, 3rem)", lineHeight: 1.15 }}
          >
            Let&rsquo;s build with AI
          </h2>
          <p className="text-sm md:text-base text-[#D7E2EA]/60 max-w-md mx-auto md:mx-0">
            Reach out for collaborations, projects, or just to say hi.
          </p>
          <a
            href={EMAIL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-heading inline-block font-bold break-all transition-opacity hover:opacity-80"
            style={{ fontSize: "clamp(1.25rem, 4vw, 1.5rem)", lineHeight: 1.2 }}
          >
            {EMAIL}
          </a>
          <div className="pt-8 flex justify-center md:justify-start">
            <HangingIdCard />
          </div>
        </div>
        <div className="flex w-full max-w-[680px] md:max-w-none justify-center md:justify-end">
          <GlassCard
            email={EMAIL}
            emailUrl={EMAIL_URL}
            phone={PHONE}
            github={GITHUB}
            instagram={INSTAGRAM}
          />
        </div>
      </div>
      <nav aria-label="Footer" className="relative z-10 mt-14 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-wider text-[#D7E2EA]/60">
        <a href="#about" className="hover:text-[#D7E2EA]">About</a>
        <a href="#services" className="hover:text-[#D7E2EA]">Services</a>
        <a href="#projects" className="hover:text-[#D7E2EA]">Projects</a>
        <Link to="/portfolio" className="hover:text-[#D7E2EA]">Portfolio</Link>
        <a href="#faq" className="hover:text-[#D7E2EA]">FAQ</a>
        <Link to="/privacy" className="hover:text-[#D7E2EA]">Privacy Policy</Link>
      </nav>
      <p className="relative z-10 mt-6 text-center text-xs text-[#D7E2EA]/40">
        © 2026 Muhammad Ahmed. All rights reserved.
      </p>
      </GlyphBackground>
    </footer>
  );
}

function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section id="testimonials" className="relative bg-[#0C0C0C] px-6 py-24 text-[#D7E2EA]">
      <h2 className="hero-heading mb-12 text-center font-black uppercase" style={{ fontSize: "clamp(2.5rem, 8vw, 6rem)" }}>Testimonials</h2>
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="rounded-3xl border border-white/10 p-6">
            <blockquote className="opacity-85">“{t.quote}”</blockquote>
            <figcaption className="mt-4 text-sm"><strong>{t.name}</strong><span className="opacity-60"> — {t.role}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ records (disc prompt) --------------------- */
/* The Disc Cascade Carousel from the user's disc prompt: a record catalogue
   told in discs. The 7 demo records are gone — these are the user's 7 real
   songs, in the order he sent them. Each record's poster is its `src` (the
   cover cut circular on the disc), its credits carry the real song facts
   (Side A = song name, Year = release year, Length = real length), and its
   reviews are SONG (the song's name) and ARTIST (who sang / composed it).
   These ARE the player's discs: the cascade sits inside Now Playing and the
   disc you pick there loads straight onto the turntable below, and the song
   file behind it (DISC_AUDIO) plays. */
const RECORDS: DiscCascadeItem[] = [
  { title: "Diwanay Dil", src: diwanayDilPoster, credits: [{ label: "Side A", value: "Diwanay Dil" }, { label: "Year", value: "2026" }, { label: "Length", value: "4:45" }], reviews: [{ source: "Song", quote: "Diwanay Dil" }, { source: "Artist", quote: "Young Stunners & Sabaat Batin · Prod. Jokhay" }] },
  { title: "Sands of Time", src: sandsOfTimePoster, credits: [{ label: "Side A", value: "Sands of Time" }, { label: "Year", value: "2026" }, { label: "Length", value: "4:34" }], reviews: [{ source: "Song", quote: "Sands of Time" }, { source: "Artist", quote: "Jokhay, Shareh, JJ47 & Talha Anjum" }] },
  { title: "Safarnama", src: safarnamaPoster, credits: [{ label: "Side A", value: "Safarnama" }, { label: "Year", value: "2026" }, { label: "Length", value: "3:43" }], reviews: [{ source: "Song", quote: "Safarnama" }, { source: "Artist", quote: "AUR · Music: Raffey Anwar" }] },
  { title: "Alfaaz", src: alfaazPoster, credits: [{ label: "Side A", value: "Alfaaz" }, { label: "Year", value: "2026" }, { label: "Length", value: "3:04" }], reviews: [{ source: "Song", quote: "Alfaaz" }, { source: "Artist", quote: "Hamza Malik & Zain Zohaib" }] },
  { title: "Tum", src: tumPoster, credits: [{ label: "Side A", value: "Tum" }, { label: "Year", value: "2025" }, { label: "Length", value: "4:19" }], reviews: [{ source: "Song", quote: "Tum" }, { source: "Artist", quote: "Murtaza Qizilbash" }] },
  { title: "Chalo Door Kahin (Reprise)", src: chaloDoorKahinPoster, labelStyle: "block", credits: [{ label: "Side A", value: "Chalo Door Kahin (Reprise)" }, { label: "Year", value: "2026" }, { label: "Length", value: "1:39" }], reviews: [{ source: "Song", quote: "Chalo Door Kahin (Reprise)" }, { source: "Artist", quote: "Samar Jafri" }] },
  { title: "Time Out", src: timeOutPoster, credits: [{ label: "Side A", value: "Time Out" }, { label: "Year", value: "2026" }, { label: "Length", value: "3:50" }], reviews: [{ source: "Song", quote: "Time Out" }, { source: "Artist", quote: "Talhah Yunus, Hasan Raheem & Shareh · Prod. Umair" }] },
];

/* ------------------------------ discs (Task 23) --------------------------- */
/* One entry per record on the player, derived from RECORDS above: the disc's
   look is its photo (labelImage — the poster, printed across the whole
   record face as a picture disc, Task 24 fix) and its name is the record
   title. `tracks` carries the disc's real song file (DISC_AUDIO), so the
   side plays the actual song instead of the synth lo-fi. */
type Disc = {
  id: string;
  name: string;
  artist: string;
  labelColor: string;
  recordColor: string;
  labelImage?: string;
  tracks?: DiscTrack[];
  /** Fine print round the picture disc's bottom rim (the record's credits). */
  fine?: string;
  /** How the title prints on the picture disc — same as the cascade. */
  labelStyle?: "arc" | "block";
};
/** The real song file behind each disc — exact durations from the files. */
const DISC_AUDIO: Record<string, { audio: string; seconds: number; artist: string }> = {
  "Diwanay Dil": { audio: "/diwanay-dil.mp3", seconds: 284.784, artist: "Young Stunners ft. Sabaat Batin" },
  "Sands of Time": { audio: "/sands-of-time.mp3", seconds: 274.008, artist: "Jokhay ft. Shareh, JJ47 & Talha Anjum" },
  Safarnama: { audio: "/safarnama.mp3", seconds: 223.68, artist: "AUR" },
  Alfaaz: { audio: "/alfaaz.mp3", seconds: 185.064, artist: "Hamza Malik & Zain Zohaib" },
  Tum: { audio: "/tum.mp3", seconds: 258.769, artist: "Murtaza Qizilbash" },
  "Chalo Door Kahin (Reprise)": { audio: "/chalo-door-kahin-reprise.mp3", seconds: 99.216, artist: "Samar Jafri" },
  "Time Out": { audio: "/time-out.mp3", seconds: 230.4, artist: "Talhah Yunus ft. Hasan Raheem & Shareh" },
};
const DISCS: Disc[] = RECORDS.map((r) => {
  const audio = DISC_AUDIO[r.title];
  return {
    id: r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: r.title,
    artist: audio?.artist ?? r.title,
    labelColor: "#EFE6D2",
    recordColor: "#111113",
    labelImage: r.src,
    tracks: audio ? [{ title: r.title, bpm: 120, audioSrc: audio.audio, duration: audio.seconds }] : undefined,
    fine: (r.credits ?? []).map((c) => c.label + " " + (Array.isArray(c.value) ? c.value.join(", ") : c.value)).join("  ·  "),
    labelStyle: r.labelStyle ?? "arc",
  };
});

function NowPlaying() {
  /* Sands of Time (index 1) is the disc the cascade opens on, so it is the disc
     on the player at first load too. */
  const [discId, setDiscId] = useState(DISCS[1].id);
  /* A disc picked from the shelf starts playing by itself (autoPlay) —
     the song must be audible within 2 seconds of loading it. Only the
     first load (Sands of Time) waits for START. */
  const [autoStart, setAutoStart] = useState(false);
  const disc = DISCS.find((d) => d.id === discId) ?? DISCS[0];
  return (
    <section id="now-playing" className="relative z-[45] bg-[#0C0C0C] px-6 py-24 text-[#D7E2EA]">
      <h2 className="hero-heading mb-4 text-center font-black uppercase" style={{ fontSize: "clamp(2.5rem, 8vw, 6rem)" }}>Now Playing</h2>
      <p className="mx-auto mb-10 max-w-xl text-center leading-relaxed opacity-75">
        A real record player, in 3D. Pick a record from the shelf — it loads onto the player and starts playing. Drag the tonearm, ride the pitch, flip 33/45.
      </p>
      {/* The disc shelf lives ON the player: whichever disc is chosen here
          loads onto the turntable below (onIndexChange) and starts playing
          by itself within 2 seconds (autoPlay), and clicking the disc
          that's already chosen jumps down to the player (onSelect). The
          shelf itself never cycles on its own (autoplay 0) — otherwise
          the loaded record would keep changing by itself while it plays. */}
      <DiscCascadeCarousel
        items={RECORDS}
        brand="side/b"
        nav={[{ label: "Records" }, { label: "Sessions" }]}
        indexLabel="Catalogue"
        defaultIndex={1}
        loop
        autoplay={0}
        background="radial-gradient(120% 90% at 50% 40%, #1d1d21, #0b0b0d)"
        color="#ecebe7"
        fontHref="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400;600;800&family=Oswald:wght@600;700&display=swap"
        hint="Drag · ← →"
        ariaLabel="Record catalogue"
        className="-mx-6"
        onIndexChange={(i) => {
          setAutoStart(true);
          setDiscId(DISCS[i].id);
        }}
        onSelect={() => document.querySelector("#turntable")?.scrollIntoView({ behavior: "smooth", block: "center" })}
      />
      <div id="turntable" className="mx-auto max-w-[820px]">
        <Turntable
          key={disc.id}
          brandName="AHMED"
          modelName="TT-1"
          artistName={disc.artist}
          labelColor={disc.labelColor}
          recordColor={disc.recordColor}
          labelImage={disc.labelImage}
          discBrand="side/b"
          discFine={disc.fine}
          discLabelStyle={disc.labelStyle}
          tracks={disc.tracks}
          trackTitle={disc.tracks?.[0]?.title ?? "Slow Sunday"}
          bpm={disc.tracks?.[0]?.bpm ?? 86}
          accentColor="#62c8d4"
          backgroundColor="transparent"
          size={720}
          showLid
          lidOpen
          autoReturn
          autoPlay={autoStart}
          sound
          onPlayingChange={(playing) => notifyNowPlaying(playing)}
          className="keep-color"
        />
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="relative bg-[#0C0C0C] px-6 py-24 text-[#D7E2EA]">
      <FaqBuildOverlay />
      <h2 className="hero-heading mb-12 text-center font-black uppercase" style={{ fontSize: "clamp(2.5rem, 8vw, 6rem)" }}>FAQ</h2>
      <div className="mx-auto max-w-3xl divide-y divide-white/10 border-y border-white/10">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg md:text-xl font-medium">
              {f.q}
              <span className="text-2xl transition-transform group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-3 leading-relaxed opacity-75">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}


function Index() {
  const [showClock, setShowClock] = useState(true);
  const [osOpen, setOsOpen] = useState(false);
  const [clockMode, setClockMode] = useState<ClockMode>("analog");
  const toggleClock = () => setClockMode((m) => (m === "digital" ? "analog" : "digital"));
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem("portfolio-theme");
      if (saved === "light" || saved === "dark" || saved === "eye") return saved;
    } catch {
      /* storage unavailable — fall through to the default */
    }
    return "dark";
  });
  // Reel-style theme change: diagonal ink wipe from the top-right corner
  // (View Transitions API + theme-ink-wipe in styles.css, 1400ms with an
  // ink rim on the moving edge). Where the API is missing (e.g. some
  // preview iframes) a solid ink band sweeps across instead — the theme
  // flips while the page is covered — so the change is never an instant
  // flip. Reduced motion stays an instant switch.
  const changeTheme = (next: ThemeMode) => {
    if (next === theme) return;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(() => {
        flushSync(() => setTheme(next));
      });
      return;
    }
    if (reduceMotion) {
      setTheme(next);
      return;
    }
    const overlay = document.getElementById("theme-wipe-overlay");
    if (!overlay) {
      setTheme(next);
      return;
    }
    overlay.style.background =
      next === "light" ? "#F6F3EC" : next === "eye" ? "#241C12" : "#0C0C0C";
    overlay.classList.remove("theme-wipe-run");
    void overlay.offsetWidth;
    overlay.classList.add("theme-wipe-run");
    window.setTimeout(() => setTheme(next), 700);
    window.setTimeout(() => overlay.classList.remove("theme-wipe-run"), 1450);
  };
  useEffect(() => {
    const onScroll = () => setShowClock(window.scrollY < window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("eye-mode", theme === "eye");
    root.classList.toggle("light-mode", theme === "light");
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      /* storage unavailable — theme still applies for this visit */
    }
  }, [theme]);
  const [showStar, setShowStar] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("floating-star") === "off") setShowStar(false);
  }, []);
  const updateStar = (on: boolean) => {
    setShowStar(on);
    localStorage.setItem("floating-star", on ? "on" : "off");
  };
  return (
    <>
    {showStar && (
      <ClientOnly fallback={null}>
        <Suspense fallback={null}><FloatingStar /></Suspense>
      </ClientOnly>
    )}
    <main className="relative bg-[#0C0C0C]">
      <div id="theme-wipe-overlay" aria-hidden="true" className="theme-wipe-overlay" />
      <Preloader duration={1800} fadeDuration={700} routeDebounce={150} showOnRouteChange={false} />
      <div
        className={`hidden sm:block fixed sm:top-4 sm:left-5 md:top-5 md:left-6 z-50 w-[165px] sm:scale-90 transition-opacity duration-300 ${
          showClock ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Corner clock: analog by default; the dock switch swaps in the frosted digital clock. */}
        {clockMode === "digital" ? (
          <FrostedDigitalClock
            width={160}
            faceColor="#0C0C0C"
            frameColor="#0C0C0C"
            digitColor="#62c8d4"
            glow
            frost={0}
            showFrostControl={false}
            showFocus={false}
            hour12={false}
            showSeconds
            showDate
            blinkColon
            clearOnHover
            shadow
            backgroundColor="transparent"
            compact
          />
        ) : (
          <LensClock size={150} ink="#D7E2EA" accent="#62c8d4" className="mx-auto" />
        )}
      </div>
      
      <div className="keep-color pointer-events-none fixed inset-0 z-0 opacity-30">
        <CrowdCanvas />
      </div>
      <div className="relative z-10">
        <Hero />
        <Marquee />
        <ContributionGraph />
        <About />
        <Services />
        <Projects />
      </div>
      {/* Now Playing sits OUTSIDE the z-10 content wrapper, at z-[45] (above
          the z-40 star, below the z-50 dock/clock), so the star scrolls
          BEHIND the player instead of floating over it. It cannot live
          inside the wrapper: that stacking context would cap it at z-10. */}
      <NowPlaying />
      <div className="relative z-10">
        <Testimonials />
        <Faq />
        <Footer />
      </div>
      <div className="fixed bottom-3 sm:bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-3 max-w-[calc(100vw-1.5rem)]">
        <Dock>
          <DockIcon href="#hero" label="Home">
            <Home className="h-4 w-4 sm:h-5 sm:w-5" />
          </DockIcon>
          <DockIcon href={EMAIL_URL} label="Email">
            <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
          </DockIcon>
          <DockIcon href={INSTAGRAM} label="Instagram">
            <Instagram className="h-4 w-4 sm:h-5 sm:w-5" />
          </DockIcon>
          <DockIcon label="Operating Systems" onClick={() => setOsOpen((v) => !v)}>
            <span
              onMouseEnter={() => setOsOpen(true)}
              className="flex items-center justify-center"
            >
              <AppWindow className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
          </DockIcon>
          <div className="mx-0.5 sm:mx-1 h-6 sm:h-8 w-px self-center bg-white/10" />
          <div className="self-center flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateStar(!showStar)}
              aria-pressed={showStar}
              aria-label={showStar ? "Hide floating star" : "Show floating star"}
              title={showStar ? "Hide floating star" : "Show floating star"}
              className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/10 ${showStar ? "text-[#D7E2EA]" : "text-[#D7E2EA]/40"}`}
            >
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
          <div className="self-center">
            <ClockSwitch value={clockMode} onChange={setClockMode} />
          </div>
          <div className="self-center pl-1">
            <ThemeSwitch value={theme} onChange={changeTheme} />
          </div>
        </Dock>
      </div>
      {osOpen ? (
        <Suspense fallback={null}>
          <OsDockPopup onClose={() => setOsOpen(false)} />
        </Suspense>
      ) : null}
    </main>
    </>
  );
}
