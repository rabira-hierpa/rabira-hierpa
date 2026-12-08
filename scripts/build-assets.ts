/**
 * Generates the SVG assets used by README.md (banner, buttons, project cards,
 * stack chips), each in a light and a dark variant.
 *
 * Run:  node scripts/build-assets.ts
 *
 * Brand tokens are copied from rz-codes.com (tailwind.config.ts / globals.css):
 * red primary, yellow secondary, #f3f3f3 / #1a1a1a backgrounds, #2d2d2d surface.
 *
 * GitHub renders README images through <img>, which cannot load web fonts, so
 * Poppins is first in the stack but the fallbacks do the work for most viewers.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Mode = "light" | "dark";

interface Theme {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  chipBg: string;
  chipText: string;
}

const THEMES: Record<Mode, Theme> = {
  light: {
    bg: "#f3f3f3",
    surface: "#ffffff",
    border: "#e5e7eb",
    text: "#1a1a1a",
    muted: "#4b5563",
    primary: "#dc2626",
    primaryHover: "#b91c1c",
    secondary: "#facc15",
    chipBg: "#fef9c3",
    chipText: "#713f12",
  },
  dark: {
    bg: "#1a1a1a",
    surface: "#2d2d2d",
    border: "#404040",
    text: "#f3f3f3",
    muted: "#d1d5db",
    primary: "#ef4444",
    primaryHover: "#f87171",
    secondary: "#facc15",
    chipBg: "#3b3320",
    chipText: "#fde047",
  },
};

const FONT = "Poppins, 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif";
const MONO = "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const svg = (w: number, h: number, body: string, title: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">\n<title>${esc(title)}</title>\n${body}\n</svg>\n`;

/** Rough text width for Poppins-ish sans at a given size. */
const textWidth = (s: string, size: number): number => Math.ceil(s.length * size * 0.58);

// ---------------------------------------------------------------- banner

function banner(mode: Mode): string {
  const t = THEMES[mode];
  const W = 1000;
  const H = 260;
  const body = `
<defs>
  <linearGradient id="brand" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#dc2626"/>
    <stop offset="0.55" stop-color="#f97316"/>
    <stop offset="1" stop-color="#facc15"/>
  </linearGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="${t.text}" stroke-opacity="${mode === "dark" ? 0.06 : 0.07}" stroke-width="1"/>
  </pattern>
</defs>
<rect width="${W}" height="${H}" rx="16" fill="${t.bg}"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#grid)"/>
<rect width="${W}" height="6" rx="3" y="0" fill="url(#brand)"/>
<!-- route-line motif: a transit line with stops, nodding to the GIS / maps work -->
<path d="M560 200 H650 L700 150 H790 L840 100 H960" fill="none" stroke="url(#brand)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>
<g fill="${t.bg}" stroke="${t.primary}" stroke-width="4">
  <circle cx="650" cy="200" r="9"/><circle cx="700" cy="150" r="9"/><circle cx="790" cy="150" r="9"/><circle cx="840" cy="100" r="9"/>
</g>
<circle cx="960" cy="100" r="12" fill="${t.secondary}" stroke="${t.primary}" stroke-width="4"/>
<text x="56" y="92" font-family="${FONT}" font-size="20" font-weight="500" fill="${t.primary}">rz-codes</text>
<text x="56" y="150" font-family="${FONT}" font-size="52" font-weight="700" fill="${t.text}">Rabira Hierpa</text>
<text x="56" y="188" font-family="${FONT}" font-size="20" fill="${t.muted}">GIS &amp; full-stack developer building with TypeScript</text>
<g transform="translate(56 208)">
  <rect width="236" height="30" rx="15" fill="${t.chipBg}"/>
  <circle cx="18" cy="15" r="5" fill="#22c55e"/>
  <text x="32" y="20" font-family="${FONT}" font-size="13" font-weight="600" fill="${t.chipText}">Open to work &amp; collaboration</text>
</g>`;
  return svg(W, H, body, "Rabira Hierpa — GIS and full-stack developer");
}

// --------------------------------------------------------------- buttons

interface Btn {
  file: string;
  label: string;
  icon: string; // 16x16 path, drawn in currentColor-equivalent
}

// Simple 16x16 glyphs (kept deliberately minimal rather than trademarked logos).
const ICONS = {
  globe:
    '<circle cx="8" cy="8" r="6.2" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" fill="none" stroke="#fff" stroke-width="1.3"/>',
  pen: '<path d="M2 14l1-3.6L11.2 2.2a1.5 1.5 0 0 1 2.1 0l.5.5a1.5 1.5 0 0 1 0 2.1L5.6 13 2 14z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
  send: '<path d="M14.5 1.5L1.5 6.6l4.2 1.7 1.7 4.2L14.5 1.5zM5.7 8.3l4.1-2.9" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
  link: '<path d="M6.5 9.5l3-3M5.2 7.3L3.6 8.9a2.4 2.4 0 0 0 3.4 3.4l1.6-1.6M10.8 8.7l1.6-1.6A2.4 2.4 0 0 0 9 3.7L7.4 5.3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
  code: '<path d="M5.5 4L1.8 8l3.7 4M10.5 4L14.2 8l-3.7 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
} as const;

const BUTTONS: Btn[] = [
  { file: "btn-site", label: "rz-codes.com", icon: ICONS.globe },
  { file: "btn-blog", label: "Blog", icon: ICONS.pen },
  { file: "btn-telegram", label: "Telegram", icon: ICONS.send },
  { file: "btn-linkedin", label: "LinkedIn", icon: ICONS.link },
];

function button(b: Btn, mode: Mode): string {
  const t = THEMES[mode];
  const H = 40;
  const W = 52 + textWidth(b.label, 14);
  const body = `
<rect width="${W}" height="${H}" rx="${H / 2}" fill="${t.primary}"/>
<g transform="translate(16 12)">${b.icon}</g>
<text x="40" y="25" font-family="${FONT}" font-size="14" font-weight="600" fill="#ffffff">${esc(b.label)}</text>`;
  return svg(W, H, body, b.label);
}

// ----------------------------------------------------------- project cards

interface Project {
  file: string;
  name: string;
  tagline: string[]; // pre-wrapped lines, max ~44 chars
  tags: string[];
  url: string; // display text
}

const PROJECTS: Project[] = [
  {
    file: "card-nota",
    name: "Nota · ማስታወሻ",
    tagline: ["Offline Amharic notes you can write or speak.", "Markdown + local speech-to-text on your machine."],
    tags: ["Electron", "TypeScript", "Tiptap"],
    url: "nota.et",
  },
  {
    file: "card-nightshift",
    name: "nightshift",
    tagline: ["Self-hosted overnight coding agents: Notion tasks,", "Claude Code plans, Cursor codes, you merge."],
    tags: ["TypeScript", "Claude Code", "Cursor"],
    url: "nightshift.rzcodes.com",
  },
  {
    file: "card-dandii",
    name: "Dandii",
    tagline: ["Transit route management for Addis Ababa, built", "on the GTFS 2026 feed (447 routes)."],
    tags: ["Next.js", "MapLibre", "PostGIS", "OTP"],
    url: "dandii.app",
  },
  {
    file: "card-rearc",
    name: "ReArc",
    tagline: ["Google-Maps-style transport network analysis,", "built as a blog series."],
    tags: ["Next.js 16", "ArcGIS SDK 5", "Tailwind v4"],
    url: "blog.rz-codes.com",
  },
  {
    file: "card-rz-codes",
    name: "rz-codes.com",
    tagline: ["My portfolio and blog: every page editable", "from a CMS, ported from Gatsby."],
    tags: ["Next.js 16", "Payload CMS 3", "Postgres"],
    url: "rz-codes.com",
  },
];

const CARD_W = 480;
const CARD_H = 168;

function chips(tags: string[], x: number, y: number, t: Theme): string {
  let cx = x;
  return tags
    .map((tag) => {
      const w = textWidth(tag, 12) + 20;
      const out = `<g transform="translate(${cx} ${y})"><rect width="${w}" height="24" rx="12" fill="${t.chipBg}"/><text x="${w / 2}" y="16" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="500" fill="${t.chipText}">${esc(tag)}</text></g>`;
      cx += w + 8;
      return out;
    })
    .join("\n");
}

function card(p: Project, mode: Mode): string {
  const t = THEMES[mode];
  const body = `
<rect x="0.5" y="0.5" width="${CARD_W - 1}" height="${CARD_H - 1}" rx="14" fill="${t.surface}" stroke="${t.border}"/>
<rect x="0.5" y="24" width="5" height="40" fill="${t.primary}"/>
<text x="28" y="46" font-family="${FONT}" font-size="20" font-weight="700" fill="${t.text}">${esc(p.name)}</text>
<text x="${CARD_W - 24}" y="46" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.primary}">${esc(p.url)} ↗</text>
${p.tagline.map((l, i) => `<text x="28" y="${78 + i * 21}" font-family="${FONT}" font-size="13.5" fill="${t.muted}">${esc(l)}</text>`).join("\n")}
${chips(p.tags, 28, 126, t)}`;
  return svg(CARD_W, CARD_H, body, `${p.name}: ${p.tagline.join(" ")}`);
}

function moreCard(mode: Mode): string {
  const t = THEMES[mode];
  const body = `
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dc2626"/><stop offset="0.6" stop-color="#f97316"/><stop offset="1" stop-color="#facc15"/></linearGradient></defs>
<rect x="0.5" y="0.5" width="${CARD_W - 1}" height="${CARD_H - 1}" rx="14" fill="url(#g)"/>
<text x="28" y="76" font-family="${FONT}" font-size="22" font-weight="700" fill="#ffffff">More on GitHub</text>
<text x="28" y="104" font-family="${FONT}" font-size="14" fill="#ffffff" fill-opacity="0.95">GIS, transit, tooling and open-source experiments.</text>
<text x="28" y="134" font-family="${FONT}" font-size="14" font-weight="600" fill="#ffffff">Browse all repositories →</text>`;
  void t;
  return svg(CARD_W, CARD_H, body, "More projects on GitHub");
}

// ------------------------------------------------------------------ stack

const STACK: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL", "Java"] },
  { label: "Web", items: ["React", "Next.js", "Node.js", "Tailwind CSS", "Payload CMS"] },
  { label: "Maps & GIS", items: ["ArcGIS Maps SDK", "MapLibre GL", "PostGIS", "GTFS", "OpenTripPlanner"] },
  { label: "Data & infra", items: ["PostgreSQL", "Prisma", "Docker", "Linux", "AWS EC2"] },
  { label: "Desktop & AI", items: ["Electron", "Claude Code", "Cursor"] },
];

function stack(mode: Mode): string {
  const t = THEMES[mode];
  const W = 980;
  const rowH = 44;
  const H = STACK.length * rowH + 16;
  let rows = "";
  STACK.forEach((row, i) => {
    const y = 8 + i * rowH;
    rows += `<text x="8" y="${y + 24}" font-family="${FONT}" font-size="13" font-weight="600" fill="${t.primary}">${esc(row.label)}</text>\n`;
    rows += chips(row.items, 150, y + 6, t) + "\n";
  });
  return svg(W, H, rows, "Tech stack");
}

// ------------------------------------------------------------------ write

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "assets");
mkdirSync(out, { recursive: true });

const write = (name: string, content: string): void => {
  writeFileSync(join(out, name), content);
};

for (const mode of ["light", "dark"] as const) {
  write(`banner-${mode}.svg`, banner(mode));
  write(`stack-${mode}.svg`, stack(mode));
  write(`card-more-${mode}.svg`, moreCard(mode));
  for (const p of PROJECTS) write(`${p.file}-${mode}.svg`, card(p, mode));
  for (const b of BUTTONS) write(`${b.file}-${mode}.svg`, button(b, mode));
}
console.log(`Wrote assets to ${out}`);
