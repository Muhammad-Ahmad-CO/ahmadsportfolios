import projMedilens from "@/assets/proj-medilens.jpg";
import projMolten from "@/assets/proj-molten.jpg";
import projMonolith from "@/assets/proj-monolith.jpg";
import projMehndi from "@/assets/proj-mehndi.jpg";
import projCement from "@/assets/proj-cement.jpg";
import projDrakon from "@/assets/proj-drakon.jpg";
import projBloom from "@/assets/proj-bloom.jpg";
import projAlfjr from "@/assets/proj-alfjr.jpg";
import projTraptower from "@/assets/proj-traptower.jpg";
import projVoxelcraft from "@/assets/proj-voxelcraft.jpg";

import moltenG1 from "@/assets/molten-g1.jpg";
import moltenG2 from "@/assets/molten-g2.jpg";
import monolithG1 from "@/assets/monolith-g1.jpg";
import monolithG2 from "@/assets/monolith-g2.jpg";
import mehndiG1 from "@/assets/mehndi-g1.jpg";
import mehndiG2 from "@/assets/mehndi-g2.jpg";
import cementG1 from "@/assets/cement-g1.jpg";
import cementG2 from "@/assets/cement-g2.jpg";
import drakonG1 from "@/assets/drakon-g1.jpg";
import drakonG2 from "@/assets/drakon-g2.jpg";
import bloomG1 from "@/assets/bloom-g1.jpg";
import bloomG2 from "@/assets/bloom-g2.jpg";
import alfjrG1 from "@/assets/alfjr-g1.jpg";
import alfjrG2 from "@/assets/alfjr-g2.jpg";
import traptowerG1 from "@/assets/traptower-g1.jpg";
import traptowerG2 from "@/assets/traptower-g2.jpg";

export type Project = {
  n: string;
  slug: string;
  name: string;
  category: string;
  url: string;
  repo?: string;
  // Optional: a project with no verified screenshot omits its image
  // instead of showing another project's screenshot.
  img?: string;
  gallery: string[];
  desc: string;
  overview: string;
  highlights: string[];
  stack: string[];
  year: string;
  role: string;
  tags: string[];
};

export const PROJECTS: Project[] = [
  {
    n: "01",
    slug: "medilens",
    name: "MediLens",
    category: "AI Web App",
    url: "https://medilens-ruddy.vercel.app/",
    repo: "https://github.com/Muhammad-Ahmad-CO/medilens",
    img: projMedilens,
    gallery: [],
    desc: "Point a phone camera at a medicine pack and MediLens reads the label, checks it against a drug index, and gives an explained green, amber or red verdict. A screening helper, not a medical device.",
    overview:
      "Built solo as a Web Engineering course project, MediLens answers one question before you take a medicine: is this pack real? Point a phone camera at the pack and it reads the label, checks it against a local index of 230 medicines, and gives an explained red, amber or green safety verdict. It is a screening assistant, not a medical device, and every verdict explains itself in plain words.",
    highlights: [
      "Phone-camera label reading with explained red, amber and green verdicts",
      "Local drug index of 230 medicines behind every check",
      "Screening assistant, not a medical device: every verdict explains itself",
    ],
    stack: ["Next.js", "TypeScript", "AI vision", "Supabase"],
    year: "2026",
    role: "Solo build",
    tags: ["AI Vision", "Medicine", "Web App"],
  },
  {
    n: "02",
    slug: "trap-tower",
    name: "Trap Tower",
    category: "Android Game",
    url: "https://github.com/Muhammad-Ahmad-CO/trap-tower/releases/download/v1.0.6/trap-tower.apk",
    repo: "https://github.com/Muhammad-Ahmad-CO/trap-tower",
    img: projTraptower,
    gallery: [traptowerG1, traptowerG2],
    desc: "A fast 2D platformer for Android: 215 levels across 44 doors — spikes, saws and falling floors, hidden stars, 6 hero skins, daily challenge and nightmare mode. Built in Godot, free to download.",
    overview:
      "Trap Tower is a 2D platformer built solo in Godot: 215 levels across 44 doors, where each door ramps one obstacle type from stage 1 to 5 — spikes, saws, moving floors, falling floors and more. Hidden stars wait in every level, with 6 hero skins, a daily challenge, nightmare mode, ghost runs and achievements on top. All art and physics are original, built for smooth play on low-end Android phones.",
    highlights: [
      "215 levels across 44 doors, each door ramping one obstacle type 1 to 5",
      "Hidden stars, 6 hero skins, daily challenge, nightmare mode and ghost runs",
      "Original art and physics, built in Godot for low-end Android phones",
    ],
    stack: ["Godot 4.3", "GDScript", "Android"],
    year: "2026",
    role: "Solo build",
    tags: ["Android Game", "Godot", "215 Levels"],
  },
  {
    n: "03",
    slug: "voxelcraft",
    name: "VoxelCraft",
    category: "Web Game",
    url: "https://muse.ai/s/minecraft-jesa-game-ad6xb0xndxqxvxpi/jmfrIGbXPmIH6cacbQdysVvalRLfvgLPgl9jovmxR14",
    img: projVoxelcraft,
    gallery: [],
    desc: "A Minecraft-style voxel sandbox that runs in the browser: a seed-based infinite world with 4 biomes, villages, animals and missions. Break blocks, build, craft and trade — on phone or laptop.",
    overview:
      "VoxelCraft is a Minecraft-style voxel sandbox that runs entirely in the browser: a seed-based infinite world built from 16x16 chunks as you walk, with 4 biomes, mountains, rivers, villages, animals and caves. Break and place blocks, craft items, trade with villagers and finish missions, with a day-night cycle, hearts and hunger, and a third-person view. Only the blocks you change are saved, so the world stays light on any phone or laptop.",
    highlights: [
      "Seed-based infinite world with 4 biomes, villages, animals and caves",
      "Break and place blocks, craft items and trade with villagers",
      "Missions, trophies and day-night cycle — plays on phone and laptop",
    ],
    stack: ["Three.js", "JavaScript", "WebGL"],
    year: "2026",
    role: "Solo build",
    tags: ["Voxel", "Sandbox", "Infinite World"],
  },
  {
    n: "04",
    slug: "molten-studio",
    name: "Molten Studio",
    category: "Creative Agency",
    url: "https://moltenstudio.vercel.app/",
    repo: "https://github.com/Muhammad-Ahmad-CO/molten-studio",
    img: projMolten,
    gallery: [moltenG1, moltenG2],
    desc: "A loud 3D creative-agency site on a molten-yellow canvas: giant typography, a leather-glove cursor, a 12-second showreel and a work grid of transparent gadgets for 12 clients.",
    overview:
      "Molten Studio is a 3D creative-agency site rebuilt from a 21st.dev template and rebranded end to end. A giant yellow hero, a leather-glove cursor, a 12-second showreel and a work grid of transparent gadgets carry the studio's voice — 'things that melt' — across 12 client projects, from interfaces to brand identities.",
    highlights: [
      "Giant yellow hero with glove cursor and 12-second showreel",
      "Work grid of transparent gadgets across 12 client projects",
      "Full rebrand and 7 wow effects on a 21st.dev template base",
    ],
    stack: ["React", "Vite", "Tailwind CSS"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["3D", "Agency", "Motion"],
  },
  {
    n: "05",
    slug: "monolith-studio",
    name: "Monolith Studio",
    category: "Brand Site",
    url: "https://monolithstudio.lovable.app",
    img: projMonolith,
    gallery: [monolithG1, monolithG2],
    desc: "A contemporary Brooklyn tattoo studio site: 25 resident artists with individual booking, a live local clock, editorial typography and a stark black-and-white identity.",
    overview:
      "A studio with 25 resident artists needed every artist to feel like their own brand while the studio still reads as one identity. The layout is editorial and strictly black and white, with per-artist pages, individual booking entry points and a live local clock that grounds the studio in its neighbourhood.",
    highlights: [
      "Per-artist profiles with independent booking flow",
      "Editorial black-and-white type system",
      "Live local time and studio hours",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["Editorial", "Booking", "Dark UI"],
  },
  {
    n: "06",
    slug: "mehndi-house",
    name: "Mehndi House",
    category: "E-commerce",
    url: "https://mehndi-house.vercel.app/",
    img: projMehndi,
    gallery: [mehndiG1, mehndiG2],
    desc: "Online henna shop from Lahore — hand-rolled bridal cones, henna powder and mehndi kits with PKR prices, cash on delivery across Pakistan and bridal design bookings.",
    overview:
      "A Lahore henna atelier wanted its shop online the way its brides know it: warm maroon and gold, real henna photography, and prices in rupees. The site sells powder, cones and kits with a working cart and demo checkout, takes bridal bookings by design, and explains delivery and payment — COD, JazzCash and Easypaisa — in plain words.",
    highlights: [
      "Working cart with demo checkout (no real payment)",
      "Bridal mehndi bookings by design and duration",
      "PKR prices with COD, JazzCash and Easypaisa",
    ],
    stack: ["React", "Vite", "TypeScript", "GSAP"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["Shop", "Bridal", "Henna"],
  },
  {
    n: "07",
    slug: "cura-climate",
    name: "CURA Climate",
    category: "Climate Tech",
    url: "https://cement-zen.lovable.app",
    img: projCement,
    gallery: [cementG1, cementG2],
    desc: "A climate-tech landing page for decarbonized cement technology, translating heavy industrial data into a sharp scroll narrative with clear proof points and a strong CTA.",
    overview:
      "Decarbonized cement is a hard sell in a single scroll. The page turns dense industrial figures into a paced narrative: the problem, the process, the emissions maths, then the proof points — each block sized so an investor or plant operator can skim it and still land on the same call to action.",
    highlights: [
      "Data-led scroll narrative with animated figures",
      "Emissions comparison and proof-point blocks",
      "Single conversion path for enterprise enquiries",
    ],
    stack: ["React", "Framer Motion", "Tailwind CSS"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["Landing", "Data Story", "Scroll"],
  },
  {
    n: "08",
    slug: "dragon-type-specimen",
    name: "DRAKON",
    category: "Type Foundry",
    url: "https://dragon-type-specimen.vercel.app/",
    repo: "dragon-type-specimen",
    img: projDrakon,
    gallery: [drakonG1, drakonG2],
    desc: "A scroll-driven type-foundry specimen book: a glossy black WebGL dragon lives in seven pages of an original angular slab-serif face, with three themes, a live type tester and a roar.",
    overview:
      "A typeface needs a stage, so the specimen is a book you scroll through — seven pages in one pinned stage, the dragon coiling around the letterforms as you go. Three themes (Ember, Onyx, Emerald), a type tester that sets any word in the real DRAKON face, a roar with sound, and pricing from $49 a weight to the $298 Premium Limited Edition.",
    highlights: [
      "Black WebGL dragon across 7 scroll-driven pages",
      "Original DRAKON slab-serif face in 4 weights + alternates",
      "Live type tester, 3 themes, roar with sound",
    ],
    stack: ["React", "Vite", "TypeScript", "Three.js"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["Typography", "WebGL", "Scroll"],
  },
  {
    n: "09",
    slug: "verdant-studio",
    name: "Verdant Studio",
    category: "Agency",
    url: "https://cinematic-bloom-design.lovable.app",
    img: projBloom,
    gallery: [bloomG1, bloomG2],
    desc: "A cinematic agency portfolio blending nature and technology — philosophy, capabilities and process sections composed with restrained motion and generous space.",
    overview:
      "An agency positioned between nature and technology needed a site that felt cinematic without shouting. Wide margins, slow reveals and a restrained palette carry the philosophy, capabilities and process sections, letting the imagery do the persuading.",
    highlights: [
      "Cinematic section reveals with restrained motion",
      "Philosophy, capabilities and process narrative",
      "Generous spatial rhythm across breakpoints",
    ],
    stack: ["React", "Framer Motion", "Tailwind CSS"],
    year: "2026",
    role: "Design & Front-end",
    tags: ["Cinematic", "Portfolio", "Brand"],
  },
  {
    n: "10",
    slug: "al-fajr-foods",
    name: "Al Fajr Foods",
    category: "Restaurant",
    url: "https://al-fjrfoods.lovable.app",
    img: projAlfjr,
    gallery: [alfjrG1, alfjrG2],
    desc: "A restaurant site for a Latifabad favourite — full menu by category, cart and sign-in, opening hours and location, built for hungry visitors on mobile.",
    overview:
      "Most visitors arrive hungry and on a phone, so the menu is the homepage. Categories load fast, items go straight into a cart, and hours plus location sit where a first-time customer looks for them instead of behind another tap.",
    highlights: [
      "Full menu browsing by category",
      "Cart and sign-in for repeat orders",
      "Hours, location and contact above the fold on mobile",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS"],
    year: "2025",
    role: "Design & Front-end",
    tags: ["Menu", "Cart", "Local SEO"],
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);
