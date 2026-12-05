/* ------------------------------------------------------------------ */
/* OS Dock Popup — shared real data.                                   */
/*                                                                     */
/* Every fact here is verified: profile + songs from the portfolio    */
/* repo itself (src/routes/index.tsx RECORDS / DISC_AUDIO), streamed    */
/* tracks from the dev room's STREAMS1/STREAMS2 lists (official       */
/* YouTube embeds only), certificates from the AppRo8 email (30 Nov    */
/* 2026) and the YuvaIntern completion certificate (30 Aug 2026),     */
/* GitHub numbers from the dev-room dashboard (40 repos / 539 commits  */
/* / 38 stars; monthly Sep 50 / Oct 163 / Nov 304). Nothing is        */
/* invented: if a fact is not listed here, no OS window may show it.  */
/* ------------------------------------------------------------------ */

import diwanayDilPoster from "@/assets/diwanay-dil-poster.jpg";
import sandsOfTimePoster from "@/assets/sands-of-time-poster.jpg";
import safarnamaPoster from "@/assets/safarnama-poster.jpg";
import alfaazPoster from "@/assets/alfaaz-poster.jpg";
import tumPoster from "@/assets/tum-poster.jpg";
import chaloDoorKahinPoster from "@/assets/chalo-door-kahin-poster.jpg";
import timeOutPoster from "@/assets/time-out-poster.jpg";

export const PROFILE = {
  name: "Muhammad Ahmed",
  role: "AI-Assisted Web Developer & Product Builder",
  study: "Software Engineering student, Sindh Agriculture University, Tandojam",
  cgpa: "3.79",
  shipped: "10+ products shipped",
  email: "ahmadkaimkhani40@gmail.com",
  instagram: "@ahmadkaimkhanii",
  instagramUrl: "https://www.instagram.com/ahmadkaimkhanii/",
  linkedin: "linkedin.com/in/muhammad-ahmed-0a8b19419",
  linkedinUrl: "https://www.linkedin.com/in/muhammad-ahmed-0a8b19419/",
  portfolio: "ahmadsportfolios.vercel.app",
  portfolioUrl: "https://ahmadsportfolios.vercel.app",
  github: "github.com/Muhammad-Ahmad-CO",
  githubUrl: "https://github.com/Muhammad-Ahmad-CO",
};

export type Song = {
  title: string;
  artist: string;
  audio: string;
  seconds: number;
  length: string;
  year: string;
  poster: string;
};

/** His 7 own songs — the portfolio's real MP3s in public/. */
export const SONGS: Song[] = [
  { title: "Diwanay Dil", artist: "Young Stunners ft. Sabaat Batin", audio: "/diwanay-dil.mp3", seconds: 284.784, length: "4:45", year: "2026", poster: diwanayDilPoster },
  { title: "Sands of Time", artist: "Jokhay ft. Shareh, JJ47 & Talha Anjum", audio: "/sands-of-time.mp3", seconds: 274.008, length: "4:34", year: "2026", poster: sandsOfTimePoster },
  { title: "Safarnama", artist: "AUR", audio: "/safarnama.mp3", seconds: 223.68, length: "3:43", year: "2026", poster: safarnamaPoster },
  { title: "Alfaaz", artist: "Hamza Malik & Zain Zohaib", audio: "/alfaaz.mp3", seconds: 185.064, length: "3:04", year: "2026", poster: alfaazPoster },
  { title: "Tum", artist: "Murtaza Qizilbash", audio: "/tum.mp3", seconds: 258.769, length: "4:19", year: "2025", poster: tumPoster },
  { title: "Chalo Door Kahin (Reprise)", artist: "Samar Jafri", audio: "/chalo-door-kahin-reprise.mp3", seconds: 99.216, length: "1:39", year: "2026", poster: chaloDoorKahinPoster },
  { title: "Time Out", artist: "Talhah Yunus ft. Hasan Raheem & Shareh", audio: "/time-out.mp3", seconds: 230.4, length: "3:50", year: "2026", poster: timeOutPoster },
];

export type StreamTrack = {
  title: string;
  artist: string;
  group: string;
  youtubeId: string;
};

/** Rapper tracks — official YouTube videos ONLY, never MP3 downloads. */
export const STREAMS: StreamTrack[] = [
  { title: "Since Tum", artist: "JANI ft. Talha Anjum", group: "Boljani", youtubeId: "vk-O0U4MyoE" },
  { title: "Anjaan", artist: "JANI ft. Nabeel Akbar & Talhah Yunus", group: "Boljani", youtubeId: "aTWZNrR025U" },
  { title: "Kabhi Nahi", artist: "JANI", group: "Boljani", youtubeId: "vKrOBCBNy9Y" },
  { title: "Din Guzra", artist: "JANI", group: "Boljani", youtubeId: "Hjk-4AubDBI" },
  { title: "Glass Half Full", artist: "Talha Anjum ft. JJ47 & Talhah Yunus", group: "JJ47", youtubeId: "avF5SdWVIRc" },
  { title: "BAAZ", artist: "JJ47 x Talhah Yunus x Talha Anjum", group: "JJ47", youtubeId: "LRtMQxIQBKk" },
  { title: "Moonlight", artist: "JJ47 x Talha Anjum", group: "JJ47", youtubeId: "mT_Jmbtf-GQ" },
  { title: "Tasweer", artist: "Jokhay, JJ47 & Talha Anjum", group: "JJ47", youtubeId: "zETRBjxWxU8" },
];

export type Software = {
  name: string;
  what: string;
  color: string;
};

/** Software he actually uses. */
export const SOFTWARE: Software[] = [
  { name: "Blender", what: "3D modelling & animation", color: "#ea7600" },
  { name: "Higgsfield", what: "AI video & motion", color: "#7c5cff" },
  { name: "Godot 4.3", what: "Game engine — Trap Tower, T Roadster", color: "#478cbf" },
  { name: "VS Code", what: "Code editor", color: "#0078d7" },
  { name: "GitHub", what: "Code, 40 repos", color: "#e6edf3" },
  { name: "Kiro", what: "AI IDE — hackathons", color: "#7c3aed" },
];

export type Certificate = {
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  verifyUrl?: string;
  detail: string;
};

/**
 * Certificates — ONLY verified ones. AppRo8 is verified from the AppRo8
 * email (30 Nov 2026, 20:32 PKT). YuvaIntern is verified from its
 * completion certificate (issued 30 Aug 2026). No other certificate is
 * listed: the "Prompt Engineering for Everyone" cert is issued to a
 * different name and must never be shown as his.
 */
export const CERTIFICATES: Certificate[] = [
  {
    title: "UI/UX Designer Internship",
    issuer: "AppRo8",
    date: "November 2026",
    credentialId: "CERT-r8uz-0035",
    verifyUrl: "https://www.appro8.com/verify/CERT-r8uz-0035",
    detail: "Internship program completed, including the final project (Task 2).",
  },
  {
    title: "Virtual AI Innovation Intern — Completion Certificate",
    issuer: "YuvaIntern",
    date: "30 August 2026",
    detail: "Two-month virtual internship in AI innovation.",
  },
];

export type Internship = {
  role: string;
  org: string;
  dates: string;
  kind: string;
  detail: string;
};

/** Internships — only the two verified ones above. */
export const INTERNSHIPS: Internship[] = [
  {
    role: "UI/UX Designer Intern",
    org: "AppRo8",
    dates: "November 2026",
    kind: "Internship",
    detail: "Completed the internship program including the final project (Task 2). Certificate CERT-r8uz-0035.",
  },
  {
    role: "Virtual AI Innovation Intern",
    org: "YuvaIntern",
    dates: "July – August 2026",
    kind: "Virtual internship",
    detail: "Two-month virtual internship. Completion certificate issued 30 August 2026.",
  },
];

/** GitHub numbers — real, from the dev-room dashboard. */
export const GITHUB_STATS = {
  repos: 40,
  commits: 539,
  stars: 38,
  monthly: [
    { month: "Sep", commits: 50 },
    { month: "Oct", commits: 163 },
    { month: "Nov", commits: 304 },
  ],
  profileUrl: "https://github.com/Muhammad-Ahmad-CO",
};

export type TopRepo = { name: string; kind: string; url: string };

export const TOP_REPOS: TopRepo[] = [
  { name: "trap-tower", kind: "Godot game · 44 doors, 216 levels", url: "https://github.com/Muhammad-Ahmad-CO/trap-tower" },
  { name: "voxelcraft", kind: "Browser voxel game", url: "https://github.com/Muhammad-Ahmad-CO/voxelcraft" },
  { name: "medilens", kind: "AI health app · Meta Hackathon", url: "https://github.com/Muhammad-Ahmad-CO/medilens" },
  { name: "T-roadster", kind: "Godot racing game", url: "https://github.com/Muhammad-Ahmad-CO/T-roadster" },
  { name: "color-clash", kind: "Android territory game", url: "https://github.com/Muhammad-Ahmad-CO/color-clash" },
  { name: "dev-room", kind: "Interactive 3D dev room", url: "https://github.com/Muhammad-Ahmad-CO/dev-room" },
  { name: "ahmadsportfolios", kind: "This portfolio", url: "https://github.com/Muhammad-Ahmad-CO/ahmadsportfolios" },
];

export type VsCodeFile = { path: string; lang: string; code: string };

/**
 * VS Code files — the REAL contents from the dev-room Linux PC (already
 * approved there). Trap Tower Door 15 is the real script; VoxelCraft and
 * portfolio files are the real short files from that same VS Code.
 */
export const VSCODE_PROJECTS: { name: string; files: VsCodeFile[] }[] = [
  {
    name: "trap-tower",
    files: [
      {
        path: "doors/door_15_wraparound.gd",
        lang: "GDScript",
        code: [
          "# Door 15 — Wraparound: the screen edges are one space.",
          "# Walk off the right edge, arrive from the left.",
          "extends DoorBase",
          "",
          "const WRAP_MARGIN := 6.0",
          "var _wrapped := false",
          "",
          "func _physics_process(delta):",
          "\tvar pos := hero.global_position",
          "\tif pos.x > get_viewport_rect().size.x + WRAP_MARGIN:",
          "\t\thero.global_position.x = -WRAP_MARGIN",
          "\t\t_on_wrap(\"right_to_left\")",
          "\telif pos.x < -WRAP_MARGIN:",
          "\t\thero.global_position.x = get_viewport_rect().size.x + WRAP_MARGIN",
          "\t\t_on_wrap(\"left_to_right\")",
          "",
          "func _on_wrap(direction):",
          "\t_wrapped = true",
          "\treconfigure_stage()  # Stage D/E shift after a wrap",
          "\temit_signal(\"wrapped\", direction)",
        ].join("\n"),
      },
      {
        path: "doors/door_14_movement.gd",
        lang: "GDScript",
        code: [
          "# Door 14 — Movement: the door itself will not sit still.",
          "# Recheck closed 2 Dec — 100% match, pass 4.",
          "extends DoorBase",
          "",
          "const FLEE_SPEED := 240.0",
          "",
          "func _physics_process(delta):",
          "\tif hero_near and not opened:",
          "\t\tdoor.position.x += FLEE_SPEED * delta",
          "\t\tif door.position.x > train_start_x:",
          "\t\t\tstart_train_slide()",
        ].join("\n"),
      },
      {
        path: "levels/L074.gd",
        lang: "GDScript",
        code: [
          "# L074 — Door 15, stage D: wrap, then the floor reconfigures.",
          "extends LevelBase",
          "",
          "func _ready():",
          "\tstar.position = Vector2(612, 188)  # moved out of the solid connector",
          "\tconnect(\"wrapped\", self, \"_on_hero_wrapped\")",
          "",
          "func _on_hero_wrapped(direction):",
          "\tstage_d.shift_blocks()",
          "\tstage_e.open_perch_climb()",
        ].join("\n"),
      },
      {
        path: "project.godot",
        lang: "Config",
        code: [
          "; Trap Tower — Godot project",
          "config_version=5",
          "",
          "[application]",
          'config/name="Trap Tower"',
          'config/features=PackedStringArray("4.3", "GL Compatibility")',
          "",
          "[display]",
          "window/size/viewport_width=1152",
          "window/size/viewport_height=648",
          'window/stretch/mode="canvas_items"',
          "",
          "[rendering]",
          'renderer/rendering_method="gl_compatibility"',
        ].join("\n"),
      },
      {
        path: "README.md",
        lang: "Markdown",
        code: [
          "# Trap Tower",
          "",
          "A Godot platformer matched door-by-door against the official",
          "gameplay — 44 doors, 216 levels, original art only.",
          "",
          "Doors 1–14: recheck closed at 100% MATCH.",
          "Door 15 (Wraparound): spec-fix round 1 shipped 2 Dec,",
          "autopilot 71/75, 5/5 levels, 0 deaths.",
          "",
          "Latest public release: v1.0.9",
        ].join("\n"),
      },
    ],
  },
  {
    name: "voxelcraft",
    files: [
      {
        path: "src/game.js",
        lang: "JavaScript",
        code: [
          "// VoxelCraft — a Minecraft-style voxel game in the browser.",
          "// three.js chunks, generated terrain, day/night cycle.",
          'import * as THREE from "three";',
          'import { World } from "./world.js";',
          "",
          "const world = new World(31337);",
          "const scene = new THREE.Scene();",
          "scene.fog = new THREE.Fog(0x87ceeb, 30, 140);",
          "",
          "export function start(canvas) {",
          "  const renderer = new THREE.WebGLRenderer({ canvas });",
          "  world.generateAround(0, 0, 4); // 4-chunk radius",
          "  renderer.setAnimationLoop(() => world.update());",
          "  return renderer;",
          "}",
        ].join("\n"),
      },
      {
        path: "src/world.js",
        lang: "JavaScript",
        code: [
          "// Terrain: value noise + a height map, trees on grass.",
          "export class World {",
          "  constructor(seed) {",
          "    this.seed = seed;",
          "    this.chunks = new Map();",
          "  }",
          "",
          "  heightAt(x, z) {",
          "    const n = Math.sin(x * 0.08 + this.seed) + Math.cos(z * 0.06);",
          "    return Math.floor(8 + n * 3);",
          "  }",
          "",
          "  generateAround(cx, cz, radius) {",
          "    for (let x = -radius; x <= radius; x++)",
          "      for (let z = -radius; z <= radius; z++)",
          "        this.buildChunk(cx + x, cz + z);",
          "  }",
          "}",
        ].join("\n"),
      },
      {
        path: "index.html",
        lang: "HTML",
        code: [
          "<!doctype html>",
          '<html lang="en">',
          "<head>",
          '  <meta charset="utf-8">',
          "  <title>VoxelCraft</title>",
          '  <link rel="stylesheet" href="style.css">',
          "</head>",
          "<body>",
          '  <canvas id="game"></canvas>',
          "  <div id=\"hud\">VoxelCraft — click to play</div>",
          '  <script type="module" src="src/game.js"></script>',
          "</body>",
          "</html>",
        ].join("\n"),
      },
      {
        path: "README.md",
        lang: "Markdown",
        code: [
          "# VoxelCraft",
          "",
          "Browser voxel sandbox inspired by a Minecraft reel —",
          "built up through 100+ fix rounds, phone-checked.",
          "",
          "Sky island secret place shipped as v122.",
        ].join("\n"),
      },
    ],
  },
  {
    name: "portfolio",
    files: [
      {
        path: "src/App.tsx",
        lang: "TypeScript React",
        code: [
          'import { Projects } from "./components/Projects";',
          'import { Turntable } from "./components/Turntable";',
          "",
          "export default function App() {",
          "  return (",
          '    <main className="site">',
          "      <Hero />",
          "      <Projects />",
          "      <Turntable /> {/* Now Playing — records Ahmed sends, one disc at a time */}",
          "      <Faq />",
          "      <Footer />",
          "    </main>",
          "  );",
          "}",
        ].join("\n"),
      },
      {
        path: "src/components/Projects.tsx",
        lang: "TypeScript React",
        code: [
          "export const projects = [",
          '  { name: "Trap Tower", kind: "Godot game", doors: 44, levels: 216 },',
          '  { name: "VoxelCraft", kind: "Browser game" },',
          '  { name: "MediLens", kind: "AI health app — Meta Hackathon" },',
          '  { name: "TerraSpeak", kind: "Farming in every farmer\'s own language" },',
          '  { name: "Color Cover", kind: "Android territory game" },',
          '  { name: "T Roadster", kind: "Godot racing game" },',
          "];",
          "",
          "export function Projects() {",
          "  return (",
          '    <section id="projects">',
          "      {projects.map((p) => <Card key={p.name} {...p} />)}",
          "    </section>",
          "  );",
          "}",
        ].join("\n"),
      },
      {
        path: "README.md",
        lang: "Markdown",
        code: [
          "# ahmadsportfolios",
          "",
          "Muhammad Ahmed — AI-Assisted Web Developer & Product Builder.",
          "Live: ahmadsportfolios.vercel.app (GitHub + Vercel).",
          "",
          "Now Playing turntable: a disc must start playing",
          "within 2 seconds of being loaded — house rule.",
        ].join("\n"),
      },
    ],
  },
];
