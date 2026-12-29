import type { BrandName } from "@/lib/brand-icons";
import type { SpriteName } from "@/lib/pixel-sprites";

/** Everything the page says that changes from time to time lives here. */

export type Accent = "gold" | "coral" | "pink" | "violet" | "green";

export const email = "lordpipon@gmail.com";
export const discord = "@piponidlo";
export const studio = "https://studio.lordpipon.com";
export const radio = "https://radio.lordpipon.com";
export const github = "https://github.com/lordpipon";

export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "tools", label: "Tools" },
  { id: "servers", label: "Servers" },
  { id: "now", label: "Now" },
  { id: "socials", label: "Socials" },
  { id: "contact", label: "Contact" },
] as const;

export type Social = {
  name: string;
  brand: BrandName;
  handle: string;
  line: string;
  /** Left out when the handle is something to copy instead of a page. */
  href?: string;
};

export const socials: Social[] = [
  {
    name: "YouTube",
    brand: "youtube",
    handle: "@lordpipon",
    line: "Streams and computer videos.",
    href: "https://www.youtube.com/@lordpipon",
  },
  {
    name: "TikTok",
    brand: "tiktok",
    handle: "@lordpipon",
    line: "The short ones.",
    href: "https://www.tiktok.com/@lordpipon",
  },
  {
    name: "Bluesky",
    brand: "bluesky",
    handle: "@lordpipon.com",
    line: "Small posts, blue sky.",
    href: "https://bsky.app/profile/lordpipon.com",
  },
  {
    name: "GitHub",
    brand: "github",
    handle: "@lordpipon",
    line: "Where my code ends up.",
    href: github,
  },
  {
    name: "Steam",
    brand: "steam",
    handle: "@lordpipon",
    line: "What I play.",
    href: "https://steamcommunity.com/id/lordpipon/",
  },
  {
    name: "Discord",
    brand: "discord",
    handle: discord,
    line: "Copy it and add me.",
  },
];

export const topics: {
  title: string;
  line: string;
  sprite: SpriteName;
  accent: Accent;
  href: string;
}[] = [
  {
    title: "Minecraft servers",
    line: "Eight of them since 2023.",
    sprite: "block",
    accent: "green",
    href: "#servers",
  },
  {
    title: "Linux",
    line: "My own Sway setup, and a distro called Darkian.",
    sprite: "penguin",
    accent: "gold",
    href: "#sway",
  },
  {
    title: "AI tools",
    line: "Like GoDucky, a coding agent for the terminal.",
    sprite: "terminal",
    accent: "green",
    href: "#goducky",
  },
  {
    title: "Websites",
    line: "Catplay, a search engine, this page.",
    sprite: "browser",
    accent: "violet",
    href: "#catplay",
  },
  {
    title: "Radio",
    line: "Random songs, kinda vibe tho.",
    sprite: "radio",
    accent: "pink",
    href: "#radio",
  },
  {
    title: "Videos",
    line: "On YouTube and TikTok.",
    sprite: "camera",
    accent: "coral",
    href: "#socials",
  },
];

export type Project = {
  id: string;
  title: string;
  description: string;
  accent: Accent;
  size: "full" | "wide" | "narrow";
  live: string;
  liveLabel?: string;
  source?: string;
  image?: string;
  alt?: string;
  stack: { brand: BrandName; name: string }[];
};

export const projects: Project[] = [
  {
    id: "catplay",
    title: "Catplay",
    description: "A cryptocurrency market simulator forked from outpoot/rugplay.",
    accent: "green",
    size: "full",
    live: "https://catplay.org",
    source: "https://github.com/lordpipon/catplay",
    image: "/projects/catplay-home.webp",
    alt: "Catplay market simulator interface",
    stack: [
      { brand: "svelte", name: "Svelte" },
      { brand: "typescript", name: "TypeScript" },
      { brand: "tailwind", name: "Tailwind CSS" },
    ],
  },
  {
    id: "goducky",
    title: "GoDucky",
    description: "An open-source AI coding agent for your terminal or browser.",
    accent: "gold",
    size: "wide",
    live: "https://goducky.lordpipon.com",
    source: "https://github.com/go-ducky/cli",
    image: "/projects/goducky-site.webp",
    alt: "GoDucky website introducing the open source AI coding agent",
    stack: [{ brand: "go", name: "Go" }],
  },
  {
    id: "sway",
    title: "Sway Dotfiles",
    description: "A minimal black Sway setup for servers and server laptops.",
    accent: "violet",
    size: "narrow",
    live: "https://lordpipon.github.io/serverswaydots/",
    liveLabel: "Read the docs",
    source: "https://github.com/lordpipon/server-swaydots",
    stack: [
      { brand: "sway", name: "Sway" },
      { brand: "bash", name: "Shell" },
    ],
  },
  {
    id: "radio",
    title: "lordpipon's radio café",
    description: "Random songs, kinda vibe tho. With a public chat.",
    accent: "pink",
    size: "full",
    live: radio,
    liveLabel: "Listen live",
    image: "/projects/radio-cafe.webp",
    alt: "lordpipon's radio café with recently played songs and the player",
    stack: [],
  },
  {
    id: "darkian-search",
    title: "Darkian Search",
    description: "A search engine by Darkian Linux.",
    accent: "coral",
    size: "narrow",
    live: "https://search.darkian.xyz",
    source: "https://github.com/Darkian-Linux/DarkianSearch",
    image: "/projects/darkian-search.png",
    alt: "Darkian Search homepage with its search bar",
    stack: [
      { brand: "nextjs", name: "Next.js" },
      { brand: "typescript", name: "TypeScript" },
    ],
  },
  {
    id: "darkian-linux",
    title: "Darkian Linux",
    description: "A Linux distro for gamers, built on Debian stable.",
    accent: "coral",
    size: "wide",
    live: "https://darkian.xyz",
    source: "https://github.com/Darkian-Linux/",
    image: "/projects/darkian-linux.webp",
    alt: "Darkian Linux homepage: a Linux distro for true gamers",
    stack: [
      { brand: "debian", name: "Debian" },
      { brand: "bash", name: "Shell" },
    ],
  },
];

export type Tool = {
  name: string;
  line: string;
  /** The letter on the key, which also presses it on a real keyboard. */
  letter: string;
} & ({ brand: BrandName } | { sprite: SpriteName });

export const tools: Tool[] = [
  { name: "HTML", brand: "html", letter: "H", line: "Every page starts with it." },
  { name: "CSS", brand: "css", letter: "C", line: "Makes the page look like something." },
  { name: "TypeScript", brand: "typescript", letter: "T", line: "JavaScript that tells me when I'm wrong." },
  { name: "React", brand: "react", letter: "R", line: "This page is built with it." },
  { name: "Next.js", brand: "nextjs", letter: "N", line: "This page runs on it." },
  { name: "Tailwind CSS", brand: "tailwind", letter: "W", line: "For styling things fast." },
  { name: "Python", brand: "python", letter: "P", line: "For scripts and quick ideas." },
  { name: "C++", brand: "cpp", letter: "+", line: "For when it has to be fast." },
  { name: "Linux", brand: "linux", letter: "L", line: "I use it, I tweak it, I put it on servers." },
  { name: "Sway", brand: "sway", letter: "S", line: "My desktop. The dotfiles are on GitHub." },
  { name: "Git", brand: "git", letter: "G", line: "So I can undo anything." },
  { name: "GitHub", brand: "github", letter: "B", line: "Where the code ends up." },
  { name: "Docker", brand: "docker", letter: "D", line: "Pack it once, run it anywhere." },
  { name: "Podman", brand: "podman", letter: "O", line: "Containers without the daemon." },
  { name: "Nginx", brand: "nginx", letter: "X", line: "Stands in front of the websites." },
  { name: "Apache", brand: "apache", letter: "A", line: "The older one. Still works." },
  { name: "Minecraft servers", sprite: "block", letter: "M", line: "Eight of them since 2023." },
];

export const servers: { year: string; names: string[]; accent: Accent }[] = [
  { year: "2023", names: ["Pipoooonio"], accent: "coral" },
  { year: "2024", names: ["Minefishing"], accent: "gold" },
  { year: "2025", names: ["ForgeSMP", "SentinelSMP"], accent: "green" },
  {
    year: "2026",
    names: ["FishieSMP", "PrismPractice", "LushVanilla", "CatplayMC"],
    accent: "violet",
  },
];
