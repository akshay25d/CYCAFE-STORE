import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const iconsDir = path.join(rootDir, "public", "images", "icons");
const screenshotsDir = path.join(rootDir, "public", "images", "screenshots");

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(screenshotsDir, { recursive: true });

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FONT = "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif";
const MONO = "'JetBrains Mono', 'Fira Code', Consolas, monospace";

const APPS = [
  {
    slug: "cycafe-qr-manager",
    name: "QR Manager",
    category: "Tools",
    accent1: "#2563eb",
    accent2: "#06b6d4",
    accent3: "#38bdf8",
    bg1: "#07152f",
    bg2: "#0b2548",
    tagline: "Dynamic QR Codes & Scan Analytics",
    kind: "qr",
    nav: ["Dashboard", "Create QR", "Campaigns", "Analytics", "Templates", "Settings"],
    kpis: [
      { label: "Total Scans", value: "148.2K", delta: "+24.6%" },
      { label: "Active Codes", value: "412", delta: "+18" },
      { label: "Unique Devices", value: "91.4K", delta: "+19.2%" },
      { label: "Avg CTR", value: "68.5%", delta: "+4.1%" },
    ],
  },
  {
    slug: "cycafe-pdf-tools",
    name: "PDF Tools",
    category: "Productivity",
    accent1: "#ef4444",
    accent2: "#f97316",
    accent3: "#fb923c",
    bg1: "#260b10",
    bg2: "#3b1316",
    tagline: "Merge, Split, Compress & Sign PDFs",
    kind: "pdf",
    nav: ["Workspace", "Merge PDF", "Split Pages", "Compress", "Sign & Fill", "Settings"],
    kpis: [
      { label: "Files Processed", value: "2,840", delta: "+312" },
      { label: "Space Saved", value: "18.4 GB", delta: "62% avg" },
      { label: "Batch Jobs", value: "94", delta: "Active" },
      { label: "Avg Speed", value: "1.2s", delta: "Local" },
    ],
  },
  {
    slug: "cycafe-image-editor",
    name: "Image Editor",
    category: "Design",
    accent1: "#ec4899",
    accent2: "#8b5cf6",
    accent3: "#f472b6",
    bg1: "#210c2b",
    bg2: "#311240",
    tagline: "Layers, Filters & Non-Destructive Retouching",
    kind: "image",
    nav: ["Projects", "Canvas", "Layers", "Adjustments", "Presets", "Export"],
    kpis: [
      { label: "Canvas Size", value: "3840px", delta: "4K UHD" },
      { label: "Active Layers", value: "14", delta: "RGBA 16b" },
      { label: "Saved Presets", value: "64", delta: "+8 new" },
      { label: "GPU Render", value: "60 FPS", delta: "WebGL2" },
    ],
  },
  {
    slug: "cycafe-notes",
    name: "Cycafe Notes",
    category: "Productivity",
    accent1: "#10b981",
    accent2: "#06b6d4",
    accent3: "#34d399",
    bg1: "#071f1a",
    bg2: "#0b2e28",
    tagline: "Fast Markdown Notes & Knowledge Graph",
    kind: "notes",
    nav: ["All Notes", "Daily", "Projects", "Graph View", "Tags", "Sync"],
    kpis: [
      { label: "Total Notes", value: "1,284", delta: "+42 wk" },
      { label: "Linked Pages", value: "3,920", delta: "Connected" },
      { label: "Words Written", value: "194K", delta: "+8.2K" },
      { label: "Sync Status", value: "Live", delta: "Encrypted" },
    ],
  },
  {
    slug: "cycafe-music-player",
    name: "Music Player",
    category: "Media",
    accent1: "#8b5cf6",
    accent2: "#ec4899",
    accent3: "#a78bfa",
    bg1: "#170c30",
    bg2: "#261249",
    tagline: "Lossless Audio, Equalizer & Lyrics",
    kind: "music",
    nav: ["Listen Now", "Library", "Playlists", "Equalizer", "Queue", "Audio"],
    kpis: [
      { label: "Tracks", value: "4,610", delta: "FLAC / MP3" },
      { label: "Bitrate", value: "1411k", delta: "Lossless" },
      { label: "Playlists", value: "38", delta: "Curated" },
      { label: "Listening", value: "26.4h", delta: "This wk" },
    ],
  },
  {
    slug: "cycafe-calculator",
    name: "Smart Calc",
    category: "Utilities",
    accent1: "#3b82f6",
    accent2: "#6366f1",
    accent3: "#60a5fa",
    bg1: "#091532",
    bg2: "#10214a",
    tagline: "Scientific, Graphing & Unit Converter",
    kind: "calc",
    nav: ["Standard", "Scientific", "Graphing", "Converter", "History", "Prefs"],
    kpis: [
      { label: "Saved Formulas", value: "86", delta: "Synced" },
      { label: "Conversions", value: "240+", delta: "Units" },
      { label: "Precision", value: "64-bit", delta: "Decimal" },
      { label: "Plot Curves", value: "12", delta: "Real-time" },
    ],
  },
  {
    slug: "cycafe-racing",
    name: "Apex Racing",
    category: "Games",
    accent1: "#f59e0b",
    accent2: "#ef4444",
    accent3: "#fbbf24",
    bg1: "#241106",
    bg2: "#3b1709",
    tagline: "Neon Street Circuits & Online Time Trials",
    kind: "racing",
    nav: ["Garage", "Play Race", "Circuits", "Leaderboards", "Tuning", "Profile"],
    kpis: [
      { label: "Best Lap", value: "1:18.4", delta: "Record" },
      { label: "Win Rate", value: "74%", delta: "+6.2%" },
      { label: "Top Speed", value: "328", delta: "km/h" },
      { label: "Rank", value: "#142", delta: "Diamond" },
    ],
  },
  {
    slug: "cycafe-puzzle",
    name: "Block Puzzle",
    category: "Games",
    accent1: "#14b8a6",
    accent2: "#3b82f6",
    accent3: "#2dd4bf",
    bg1: "#071e26",
    bg2: "#0d303c",
    tagline: "Tactile Spatial Puzzles & Daily Challenges",
    kind: "puzzle",
    nav: ["Play", "Daily Mode", "Packs", "Stats", "Achievements", "Themes"],
    kpis: [
      { label: "High Score", value: "48,920", delta: "Top 3%" },
      { label: "Levels", value: "128/160", delta: "80%" },
      { label: "Streak", value: "21 days", delta: "Active" },
      { label: "Combo Max", value: "x14", delta: "Perfect" },
    ],
  },
  {
    slug: "cycafe-archer",
    name: "Shadow Archer",
    category: "Games",
    accent1: "#f97316",
    accent2: "#eab308",
    accent3: "#fb923c",
    bg1: "#221208",
    bg2: "#381c0a",
    tagline: "Precision Physics Archery & Wind Challenges",
    kind: "archer",
    nav: ["Range", "Campaign", "Quiver", "Tournaments", "Scores", "Controls"],
    kpis: [
      { label: "Bullseyes", value: "1,042", delta: "64% rate" },
      { label: "Distance", value: "120m", delta: "Master" },
      { label: "Wind Gust", value: "4.2 m/s", delta: "NW" },
      { label: "League", value: "Gold II", delta: "+120 pts" },
    ],
  },
  {
    slug: "cycafe-code-studio",
    name: "Code Studio",
    category: "Developer Tools",
    accent1: "#2563eb",
    accent2: "#7c3aed",
    accent3: "#60a5fa",
    bg1: "#060e26",
    bg2: "#101b42",
    tagline: "Lightweight Code Editor, Git & Terminal",
    kind: "code",
    nav: ["Explorer", "Search", "Git Diff", "Terminal", "Extensions", "Settings"],
    kpis: [
      { label: "Build Time", value: "420ms", delta: "Fast" },
      { label: "Open Files", value: "8", delta: "TS / TSX" },
      { label: "Tests Passed", value: "142/142", delta: "100%" },
      { label: "Memory", value: "184 MB", delta: "Lean" },
    ],
  },
  {
    slug: "cycafe-learn-hub",
    name: "Learn Hub",
    category: "Education",
    accent1: "#06b6d4",
    accent2: "#6366f1",
    accent3: "#22d3ee",
    bg1: "#061b2e",
    bg2: "#0d2b47",
    tagline: "Structured Tracks, Flashcards & Progress",
    kind: "learn",
    nav: ["Overview", "Courses", "Quizzes", "Flashcards", "Notes", "Badges"],
    kpis: [
      { label: "Completed", value: "18", delta: "Modules" },
      { label: "Study Streak", value: "34 days", delta: "Best" },
      { label: "Quiz Avg", value: "94%", delta: "+5%" },
      { label: "XP Earned", value: "12.4K", delta: "Lvl 14" },
    ],
  },
  {
    slug: "cycafe-game-hub",
    name: "Game Hub",
    category: "Games",
    accent1: "#7c3aed",
    accent2: "#2563eb",
    accent3: "#a78bfa",
    bg1: "#110b2e",
    bg2: "#1e154c",
    tagline: "Unified Launcher, Cloud Saves & FPS Overlay",
    kind: "gamehub",
    nav: ["Library", "Featured", "Friends", "Cloud Saves", "Overlay", "Downloads"],
    kpis: [
      { label: "Installed", value: "16", delta: "Up to date" },
      { label: "Playtime", value: "142h", delta: "This mo" },
      { label: "Cloud Sync", value: "100%", delta: "Healthy" },
      { label: "Friends", value: "9 Online", delta: "Active" },
    ],
  },
  {
    slug: "cycafe-video-trimmer",
    name: "Video Trimmer",
    category: "Media",
    accent1: "#0ea5e9",
    accent2: "#8b5cf6",
    accent3: "#38bdf8",
    bg1: "#08172c",
    bg2: "#11284c",
    tagline: "Frame-Accurate Cuts, Audio Sync & 4K Export",
    kind: "video",
    nav: ["Timeline", "Media Bin", "Subtitles", "Audio", "Filters", "Export"],
    kpis: [
      { label: "Resolution", value: "4K 60", delta: "HEVC" },
      { label: "Duration", value: "04:18", delta: "15.4K fr" },
      { label: "Export Size", value: "84 MB", delta: "-58%" },
      { label: "Audio Peak", value: "-1.4 dB", delta: "Balanced" },
    ],
  },
];

const DEFAULT_APP = {
  slug: "cycafe-default",
  name: "Cycafe App",
  category: "Cycafe Store",
  accent1: "#2563eb",
  accent2: "#7c3aed",
  accent3: "#60a5fa",
  bg1: "#06112b",
  bg2: "#141845",
  tagline: "Discover • Download • Install",
  kind: "default",
};

function iconGlyph(kind) {
  switch (kind) {
    case "qr":
      return `
        <g transform="translate(26,26)" fill="#ffffff">
          <rect x="0" y="0" width="28" height="28" rx="6" fill="none" stroke="#fff" stroke-width="6"/>
          <rect x="8" y="8" width="12" height="12" rx="2.5"/>
          <rect x="48" y="0" width="28" height="28" rx="6" fill="none" stroke="#fff" stroke-width="6"/>
          <rect x="56" y="8" width="12" height="12" rx="2.5"/>
          <rect x="0" y="48" width="28" height="28" rx="6" fill="none" stroke="#fff" stroke-width="6"/>
          <rect x="8" y="56" width="12" height="12" rx="2.5"/>
          <rect x="45" y="45" width="12" height="12" rx="3"/>
          <rect x="64" y="45" width="12" height="12" rx="3" opacity="0.85"/>
          <rect x="45" y="64" width="12" height="12" rx="3" opacity="0.85"/>
          <rect x="64" y="64" width="12" height="12" rx="3"/>
          <rect x="36" y="10" width="6" height="12" rx="2" opacity="0.8"/>
          <rect x="10" y="36" width="12" height="6" rx="2" opacity="0.8"/>
        </g>`;
    case "pdf":
      return `
        <g transform="translate(30,22)">
          <path d="M12 0h34l22 22v56a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M46 0v18a6 6 0 0 0 6 6h16z" fill="#ffd7cc"/>
          <rect x="16" y="36" width="38" height="6" rx="3" fill="#ef4444" opacity="0.85"/>
          <rect x="16" y="49" width="28" height="5" rx="2.5" fill="#f97316" opacity="0.65"/>
          <rect x="12" y="60" width="44" height="18" rx="5" fill="#dc2626"/>
          <text x="34" y="73" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="800" fill="#ffffff" letter-spacing="0.8">PDF</text>
        </g>`;
    case "image":
      return `
        <g transform="translate(24,26)">
          <rect x="0" y="0" width="80" height="76" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="5"/>
          <circle cx="24" cy="24" r="9" fill="#fde047"/>
          <path d="M8 62l22-24 14 15 11-11 17 20H8z" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M62 8l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffffff"/>
        </g>`;
    case "notes":
      return `
        <g transform="translate(26,22)">
          <rect x="4" y="0" width="68" height="84" rx="12" fill="#ffffff" fill-opacity="0.95"/>
          <rect x="16" y="18" width="30" height="7" rx="3.5" fill="#059669"/>
          <rect x="16" y="34" width="44" height="5" rx="2.5" fill="#94a3b8"/>
          <rect x="16" y="46" width="38" height="5" rx="2.5" fill="#cbd5e1"/>
          <rect x="16" y="58" width="28" height="5" rx="2.5" fill="#cbd5e1"/>
          <path d="M46 66l22-22 9 9-22 22-12 3z" fill="#0d9488" stroke="#ffffff" stroke-width="2.5"/>
        </g>`;
    case "music":
      return `
        <g transform="translate(22,22)">
          <circle cx="42" cy="42" r="38" fill="#ffffff" fill-opacity="0.14"/>
          <rect x="16" y="38" width="8" height="24" rx="4" fill="#ffffff"/>
          <rect x="30" y="20" width="8" height="50" rx="4" fill="#ffffff"/>
          <rect x="44" y="28" width="8" height="36" rx="4" fill="#f5d0fe"/>
          <rect x="58" y="14" width="8" height="56" rx="4" fill="#ffffff"/>
          <circle cx="42" cy="42" r="38" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/>
        </g>`;
    case "calc":
      return `
        <g transform="translate(26,20)">
          <rect x="0" y="0" width="76" height="88" rx="14" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-width="4.5"/>
          <rect x="11" y="12" width="54" height="20" rx="6" fill="#ffffff" fill-opacity="0.92"/>
          <circle cx="20" cy="48" r="6" fill="#fff"/>
          <circle cx="38" cy="48" r="6" fill="#fff"/>
          <circle cx="56" cy="48" r="6" fill="#93c5fd"/>
          <circle cx="20" cy="64" r="6" fill="#fff"/>
          <circle cx="38" cy="64" r="6" fill="#fff"/>
          <rect x="50" y="58" width="12" height="22" rx="6" fill="#ffffff"/>
          <circle cx="20" cy="78" r="4.5" fill="#fff" opacity="0.85"/>
          <circle cx="38" cy="78" r="4.5" fill="#fff" opacity="0.85"/>
        </g>`;
    case "racing":
      return `
        <g transform="translate(18,28)">
          <path d="M10 46c4-14 14-26 30-28h18c16 2 24 14 28 28H10z" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M26 24h28l8 12H20z" fill="#1e1b4b" fill-opacity="0.75"/>
          <rect x="4" y="42" width="84" height="14" rx="7" fill="#ffffff"/>
          <circle cx="24" cy="56" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="4"/>
          <circle cx="68" cy="56" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="4"/>
          <path d="M8 10h26M2 20h18" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="80" cy="48" r="3" fill="#ef4444"/>
        </g>`;
    case "puzzle":
      return `
        <g transform="translate(26,26)">
          <rect x="2" y="2" width="32" height="32" rx="8" fill="#ffffff"/>
          <rect x="42" y="2" width="32" height="32" rx="8" fill="#99f6e4" fill-opacity="0.95"/>
          <rect x="2" y="42" width="32" height="32" rx="8" fill="#bfdbfe" fill-opacity="0.95"/>
          <rect x="42" y="42" width="32" height="32" rx="8" fill="#ffffff" fill-opacity="0.35" stroke="#ffffff" stroke-width="4" stroke-dasharray="6 5"/>
          <path d="M32 14h12v10H32z" fill="#ffffff"/>
          <path d="M14 32h10v12H14z" fill="#ffffff"/>
        </g>`;
    case "archer":
      return `
        <g transform="translate(20,20)">
          <circle cx="44" cy="44" r="34" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.95"/>
          <circle cx="44" cy="44" r="21" fill="none" stroke="#fef08a" stroke-width="5.5"/>
          <circle cx="44" cy="44" r="9" fill="#ffffff"/>
          <path d="M44 44L78 10" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <path d="M68 8l12 2-2 12" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M10 78l10-10" stroke="#fef08a" stroke-width="5" stroke-linecap="round"/>
        </g>`;
    case "code":
      return `
        <g transform="translate(18,26)">
          <rect x="0" y="0" width="92" height="76" rx="14" fill="#0f172a" fill-opacity="0.35" stroke="#ffffff" stroke-width="4"/>
          <path d="M32 24L16 38l16 14" fill="none" stroke="#93c5fd" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M60 24l16 14-16 14" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M51 18L41 58" stroke="#c4b5fd" stroke-width="6" stroke-linecap="round"/>
        </g>`;
    case "learn":
      return `
        <g transform="translate(18,26)">
          <path d="M46 8L4 28l42 20 42-20L46 8z" fill="#ffffff"/>
          <path d="M22 40v20c0 8 11 16 24 16s24-8 24-16V40L46 52 22 40z" fill="#cffafe" fill-opacity="0.92"/>
          <path d="M84 30v26" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
          <circle cx="84" cy="58" r="5" fill="#fde047"/>
        </g>`;
    case "gamehub":
      return `
        <g transform="translate(18,28)">
          <path d="M22 14h48c14 0 22 12 22 26 0 18-10 30-20 30-8 0-12-8-18-8H38c-6 0-10 8-18 8-10 0-20-12-20-30 0-14 8-26 22-26z" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M28 30v18M19 39h18" stroke="#4f46e5" stroke-width="6" stroke-linecap="round"/>
          <circle cx="62" cy="34" r="4.5" fill="#7c3aed"/>
          <circle cx="72" cy="44" r="4.5" fill="#2563eb"/>
          <circle cx="58" cy="46" r="3.5" fill="#06b6d4"/>
        </g>`;
    case "video":
      return `
        <g transform="translate(20,24)">
          <rect x="0" y="6" width="88" height="68" rx="14" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-width="4.5"/>
          <path d="M36 24l26 16-26 16V24z" fill="#ffffff"/>
          <rect x="14" y="60" width="60" height="5" rx="2.5" fill="#ffffff" opacity="0.4"/>
          <rect x="14" y="60" width="32" height="5" rx="2.5" fill="#38bdf8"/>
          <circle cx="46" cy="62.5" r="4" fill="#fff"/>
        </g>`;
    default:
      return `
        <g transform="translate(22,22)">
          <path d="M62 24a28 28 0 1 0 0 36" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>
          <circle cx="66" cy="42" r="8" fill="#60a5fa"/>
        </g>`;
  }
}

function generateIcon(app) {
  const id = app.slug.replace(/[^a-z0-9]/gi, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${esc(app.name)} icon">
  <defs>
    <linearGradient id="bg-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${app.accent1}"/>
      <stop offset="100%" stop-color="${app.accent2}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="24%" cy="14%" r="72%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.22"/>
    </radialGradient>
    <linearGradient id="rim-${id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#bg-${id})"/>
  <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#glow-${id})"/>
  <rect x="5" y="5" width="118" height="118" rx="27" fill="none" stroke="url(#rim-${id})" stroke-width="2"/>
  ${iconGlyph(app.kind)}
</svg>
`;
}

function appFrame(app, variantIndex, titleText, activeNavIndex, bodySvg) {
  const id = `${app.slug.replace(/[^a-z0-9]/gi, "")}v${variantIndex}`;
  const navItems = app.nav
    .map((label, idx) => {
      const y = 132 + idx * 44;
      const active = idx === activeNavIndex;
      return `
        <g>
          ${active ? `<rect x="28" y="${y - 22}" width="184" height="34" rx="10" fill="${app.accent1}" fill-opacity="0.24" stroke="${app.accent3}" stroke-opacity="0.42" stroke-width="1"/>` : ""}
          <circle cx="48" cy="${y - 5}" r="4.5" fill="${active ? app.accent3 : "#475569"}"/>
          <text x="64" y="${y}" font-family="${FONT}" font-size="13.5" font-weight="${active ? "600" : "500"}" fill="${active ? "#f8fafc" : "#94a3b8"}">${esc(label)}</text>
        </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720" role="img" aria-label="${esc(app.name)} - ${esc(titleText)}">
  <defs>
    <linearGradient id="canvas-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050a18"/>
      <stop offset="52%" stop-color="${app.bg1}"/>
      <stop offset="100%" stop-color="#070c1e"/>
    </linearGradient>
    <linearGradient id="accent-${id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${app.accent1}"/>
      <stop offset="100%" stop-color="${app.accent2}"/>
    </linearGradient>
    <linearGradient id="area-${id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${app.accent1}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${app.accent1}" stop-opacity="0.02"/>
    </linearGradient>
    <radialGradient id="orb1-${id}" cx="15%" cy="15%" r="48%">
      <stop offset="0%" stop-color="${app.accent1}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${app.accent1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb2-${id}" cx="88%" cy="84%" r="52%">
      <stop offset="0%" stop-color="${app.accent2}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${app.accent2}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1280" height="720" fill="url(#canvas-${id})"/>
  <rect width="1280" height="720" fill="url(#orb1-${id})"/>
  <rect width="1280" height="720" fill="url(#orb2-${id})"/>

  <!-- Subtle dot grid -->
  <g fill="#ffffff" fill-opacity="0.045">
    ${Array.from({ length: 12 }, (_, r) =>
      Array.from({ length: 24 }, (_, c) => `<circle cx="${32 + c * 52}" cy="${28 + r * 60}" r="1"/>`).join("")
    ).join("")}
  </g>

  <!-- App window shell -->
  <rect x="20" y="20" width="1240" height="680" rx="20" fill="#091024" fill-opacity="0.88" stroke="#6384ff" stroke-opacity="0.2" stroke-width="1.2"/>

  <!-- Window top bar -->
  <rect x="20" y="20" width="1240" height="52" rx="20" fill="#0d1630" fill-opacity="0.92"/>
  <rect x="20" y="52" width="1240" height="20" fill="#0d1630" fill-opacity="0.92"/>
  <line x1="20" y1="72" x2="1260" y2="72" stroke="#6384ff" stroke-opacity="0.16" stroke-width="1"/>
  <circle cx="48" cy="46" r="6" fill="#ef4444" opacity="0.88"/>
  <circle cx="68" cy="46" r="6" fill="#f59e0b" opacity="0.88"/>
  <circle cx="88" cy="46" r="6" fill="#10b981" opacity="0.88"/>
  <text x="116" y="51" font-family="${FONT}" font-size="13.5" font-weight="600" fill="#e2e8f0">${esc(app.name)}</text>
  <text x="242" y="51" font-family="${FONT}" font-size="12.5" fill="#64748b">•  ${esc(titleText)}</text>

  <!-- Top bar search & status pill -->
  <rect x="860" y="34" width="248" height="26" rx="13" fill="#070d20" stroke="#6384ff" stroke-opacity="0.22" stroke-width="1"/>
  <text x="878" y="51" font-family="${FONT}" font-size="11.5" fill="#64748b">Search ${esc(app.name)}...  Ctrl+K</text>
  <rect x="1120" y="34" width="118" height="26" rx="13" fill="url(#accent-${id})"/>
  <text x="1179" y="51" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="600" fill="#ffffff">Cycafe Verified</text>

  <!-- Sidebar -->
  <rect x="20" y="72" width="212" height="628" fill="#070e21" fill-opacity="0.72"/>
  <line x1="232" y1="72" x2="232" y2="700" stroke="#6384ff" stroke-opacity="0.14" stroke-width="1"/>
  <text x="42" y="102" font-family="${FONT}" font-size="10.5" font-weight="700" fill="#64748b" letter-spacing="1.2">${esc(app.category.toUpperCase())}</text>
  ${navItems}

  <!-- Sidebar bottom card -->
  <rect x="34" y="592" width="184" height="86" rx="14" fill="#101b3a" stroke="#6384ff" stroke-opacity="0.2" stroke-width="1"/>
  <text x="48" y="618" font-family="${FONT}" font-size="11.5" font-weight="600" fill="#e2e8f0">Cloud Sync Active</text>
  <text x="48" y="636" font-family="${FONT}" font-size="10.5" fill="#94a3b8">cycafe.in • v2.4 Ready</text>
  <rect x="48" y="650" width="156" height="6" rx="3" fill="#1e293b"/>
  <rect x="48" y="650" width="116" height="6" rx="3" fill="url(#accent-${id})"/>

  <!-- Main workspace -->
  ${bodySvg(id)}
</svg>
`;
}

function screenDashboard(app) {
  return appFrame(app, 1, "Dashboard Overview", 0, (id) => {
    const kpiCards = app.kpis
      .map((kpi, idx) => {
        const x = 264 + idx * 246;
        return `
          <rect x="${x}" y="160" width="228" height="106" rx="16" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18" stroke-width="1"/>
          <text x="${x + 20}" y="190" font-family="${FONT}" font-size="12" fill="#94a3b8">${esc(kpi.label)}</text>
          <text x="${x + 20}" y="228" font-family="${FONT}" font-size="28" font-weight="700" fill="#f8fafc">${esc(kpi.value)}</text>
          <rect x="${x + 20}" y="238" width="68" height="18" rx="9" fill="${idx === 0 ? "#10b981" : app.accent1}" fill-opacity="0.18"/>
          <text x="${x + 54}" y="250.5" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="600" fill="${idx === 0 ? "#34d399" : app.accent3}">${esc(kpi.delta)}</text>`;
      })
      .join("");

    const bars = [44, 68, 52, 84, 70, 96, 76, 112, 92, 128, 108, 140];
    const barSvg = bars
      .map((h, i) => {
        const x = 304 + i * 44;
        return `<rect x="${x}" y="${516 - h}" width="26" height="${h}" rx="7" fill="${i >= 9 ? `url(#accent-${id})` : "#1e3264"}" opacity="${i >= 9 ? "1" : "0.85"}"/>`;
      })
      .join("");

    const listRows = [
      { name: `${app.name} Workspace #1`, meta: "Updated 4 min ago", badge: "Active" },
      { name: "Weekly Summary Bundle", meta: "Synced • 12.4 MB", badge: "Ready" },
      { name: "Production Preset v2", meta: "Verified checksum", badge: "Synced" },
      { name: "Archive Export Pack", meta: "Yesterday • 48.2 MB", badge: "Saved" },
    ]
      .map((row, idx) => {
        const y = 344 + idx * 72;
        return `
          <rect x="898" y="${y}" width="318" height="58" rx="12" fill="#101a3a" stroke="#6384ff" stroke-opacity="0.12" stroke-width="1"/>
          <circle cx="924" cy="${y + 29}" r="12" fill="url(#accent-${id})" opacity="0.28"/>
          <circle cx="924" cy="${y + 29}" r="5" fill="${app.accent3}"/>
          <text x="948" y="${y + 24}" font-family="${FONT}" font-size="13" font-weight="600" fill="#f1f5f9">${esc(row.name)}</text>
          <text x="948" y="${y + 42}" font-family="${FONT}" font-size="11" fill="#94a3b8">${esc(row.meta)}</text>
          <rect x="1144" y="${y + 18}" width="56" height="22" rx="11" fill="#10b981" fill-opacity="0.16"/>
          <text x="1172" y="${y + 33}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="600" fill="#34d399">${esc(row.badge)}</text>`;
      })
      .join("");

    return `
      <text x="264" y="114" font-family="${FONT}" font-size="25" font-weight="700" fill="#f8fafc">${esc(app.name)} Overview</text>
      <text x="264" y="138" font-family="${FONT}" font-size="13.5" fill="#94a3b8">${esc(app.tagline)}</text>
      <rect x="1084" y="98" width="146" height="38" rx="12" fill="url(#accent-${id})"/>
      <text x="1157" y="122" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="600" fill="#ffffff">+ Quick Action</text>

      ${kpiCards}

      <!-- Main Analytics Panel -->
      <rect x="264" y="288" width="596" height="378" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18" stroke-width="1"/>
      <text x="292" y="324" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">Performance &amp; Activity</text>
      <text x="292" y="344" font-family="${FONT}" font-size="12" fill="#94a3b8">Last 12 sessions — local telemetry &amp; sync</text>
      <rect x="742" y="308" width="90" height="26" rx="8" fill="#13224a" stroke="#6384ff" stroke-opacity="0.2"/>
      <text x="787" y="325" text-anchor="middle" font-family="${FONT}" font-size="11.5" fill="#cbd5e1">Last 30d</text>

      <!-- Chart grid -->
      <line x1="292" y1="384" x2="832" y2="384" stroke="#6384ff" stroke-opacity="0.12" stroke-dasharray="4 4"/>
      <line x1="292" y1="450" x2="832" y2="450" stroke="#6384ff" stroke-opacity="0.12" stroke-dasharray="4 4"/>
      <line x1="292" y1="516" x2="832" y2="516" stroke="#6384ff" stroke-opacity="0.18"/>
      ${barSvg}
      <path d="M304 492 C356 462, 412 478, 464 432 C516 390, 568 424, 620 398 C672 372, 728 364, 816 346" fill="none" stroke="${app.accent3}" stroke-width="3" stroke-linecap="round"/>

      <!-- Bottom mini highlight -->
      <rect x="292" y="544" width="540" height="96" rx="14" fill="#101b3d" stroke="#6384ff" stroke-opacity="0.16"/>
      <text x="314" y="574" font-family="${FONT}" font-size="13" font-weight="600" fill="#f8fafc">Optimized for Cycafe Store</text>
      <text x="314" y="596" font-family="${FONT}" font-size="12" fill="#94a3b8">Hardware accelerated rendering • Low memory footprint • Offline ready</text>
      <rect x="314" y="612" width="110" height="10" rx="5" fill="url(#accent-${id})"/>
      <rect x="436" y="612" width="84" height="10" rx="5" fill="#1e293b"/>
      <rect x="532" y="612" width="142" height="10" rx="5" fill="#1e293b"/>

      <!-- Recent items panel -->
      <rect x="880" y="288" width="352" height="378" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18" stroke-width="1"/>
      <text x="902" y="324" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">Recent Activity</text>
      ${listRows}
      <text x="1056" y="646" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="600" fill="${app.accent3}">View all items →</text>
    `;
  });
}

function customWorkspaceVisual(app, id) {
  if (app.kind === "code") {
    const lines = [
      ["#8b5cf6", "import", " { createStore } from ", "#34d399", "'@cycafe/sdk'"],
      ["#60a5fa", "export const ", "#f8fafc", "app = createStore({"],
      ["#94a3b8", "  name: ", "#fbbf24", "'cycafe-code-studio'"],
      ["#94a3b8", "  theme: ", "#fbbf24", "'midnight-electric'"],
      ["#94a3b8", "  shortcuts: ", "#38bdf8", "true"],
      ["#f8fafc", "});"],
      ["#64748b", "// Hot module replacement active (14ms)"],
      ["#8b5cf6", "await ", "#60a5fa", "app.mount(", "#fbbf24", "'#workspace'"],
    ];
    return `
      <rect x="284" y="182" width="584" height="320" rx="14" fill="#060b1c" stroke="#6384ff" stroke-opacity="0.22"/>
      <rect x="284" y="182" width="584" height="36" rx="14" fill="#0f1a3a"/>
      <text x="308" y="205" font-family="${MONO}" font-size="12" fill="#e2e8f0">index.ts</text>
      <text x="394" y="205" font-family="${MONO}" font-size="12" fill="#64748b">theme.css</text>
      <text x="488" y="205" font-family="${MONO}" font-size="12" fill="#64748b">api.ts</text>
      ${lines
        .map(
          (parts, idx) => `
          <text x="304" y="${248 + idx * 28}" font-family="${MONO}" font-size="12" fill="#475569">${String(idx + 1).padStart(2, "0")}</text>
          <text x="336" y="${248 + idx * 28}" font-family="${MONO}" font-size="13" fill="#e2e8f0">
            ${parts.map((p, pi) => (p.startsWith("#") ? "" : `<tspan fill="${parts[pi - 1]?.startsWith("#") ? parts[pi - 1] : "#cbd5e1"}">${esc(p)}</tspan>`)).join("")}
          </text>`
        )
        .join("")}
      <rect x="284" y="518" width="584" height="126" rx="14" fill="#040814" stroke="#6384ff" stroke-opacity="0.2"/>
      <text x="304" y="544" font-family="${MONO}" font-size="11.5" font-weight="700" fill="#34d399">TERMINAL</text>
      <text x="304" y="572" font-family="${MONO}" font-size="12.5" fill="#94a3b8">$ npm run build</text>
      <text x="304" y="596" font-family="${MONO}" font-size="12.5" fill="#60a5fa">✓ Compiled 42 modules in 420ms</text>
      <text x="304" y="620" font-family="${MONO}" font-size="12.5" fill="#34d399">✓ Ready on http://localhost:3000</text>
    `;
  }

  if (app.kind === "music") {
    const eq = [30, 52, 86, 118, 96, 140, 108, 72, 128, 154, 112, 84, 62, 104, 136, 98, 68, 44];
    return `
      <rect x="284" y="182" width="584" height="292" rx="16" fill="#080d22" stroke="#6384ff" stroke-opacity="0.22"/>
      <rect x="316" y="214" width="180" height="180" rx="22" fill="url(#accent-${id})"/>
      <circle cx="406" cy="304" r="56" fill="#050a18" fill-opacity="0.26"/>
      <circle cx="406" cy="304" r="18" fill="#ffffff" fill-opacity="0.9"/>
      <text x="524" y="266" font-family="${FONT}" font-size="24" font-weight="700" fill="#f8fafc">Midnight Drive</text>
      <text x="524" y="294" font-family="${FONT}" font-size="14" fill="#94a3b8">Synth Collective • Lossless 24-bit</text>
      <rect x="524" y="320" width="308" height="8" rx="4" fill="#1e293b"/>
      <rect x="524" y="320" width="194" height="8" rx="4" fill="url(#accent-${id})"/>
      <text x="524" y="346" font-family="${FONT}" font-size="11.5" fill="#94a3b8">02:41</text>
      <text x="802" y="346" font-family="${FONT}" font-size="11.5" fill="#94a3b8">04:16</text>
      <circle cx="678" cy="378" r="22" fill="url(#accent-${id})"/>
      <path d="M673 368l14 10-14 10z" fill="#fff"/>
      <rect x="284" y="492" width="584" height="152" rx="16" fill="#080d22" stroke="#6384ff" stroke-opacity="0.2"/>
      <text x="308" y="520" font-family="${FONT}" font-size="13" font-weight="600" fill="#e2e8f0">18-Band Live Spectrum</text>
      ${eq
        .map(
          (h, i) =>
            `<rect x="${308 + i * 30}" y="${624 - h * 0.56}" width="18" height="${h * 0.56}" rx="6" fill="url(#accent-${id})" opacity="${0.55 + (i % 3) * 0.16}"/>`
        )
        .join("")}
    `;
  }

  if (app.kind === "racing" || app.kind === "archer" || app.kind === "puzzle" || app.kind === "gamehub") {
    return `
      <rect x="284" y="182" width="584" height="462" rx="18" fill="#050814" stroke="${app.accent3}" stroke-opacity="0.32" stroke-width="1.5"/>
      <circle cx="576" cy="400" r="154" fill="${app.accent1}" fill-opacity="0.16"/>
      <circle cx="576" cy="400" r="110" fill="none" stroke="${app.accent3}" stroke-opacity="0.55" stroke-width="3"/>
      <circle cx="576" cy="400" r="68" fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="8 8"/>
      <circle cx="576" cy="400" r="26" fill="url(#accent-${id})"/>
      <path d="M320 550 Q460 440 576 470 T830 340" fill="none" stroke="url(#accent-${id})" stroke-width="5" stroke-linecap="round"/>
      <rect x="308" y="206" width="128" height="44" rx="12" fill="#0f1a36" fill-opacity="0.88" stroke="#6384ff" stroke-opacity="0.22"/>
      <text x="324" y="224" font-family="${FONT}" font-size="10" fill="#94a3b8">SCORE</text>
      <text x="324" y="242" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">48,920</text>
      <rect x="720" y="206" width="122" height="44" rx="12" fill="#0f1a36" fill-opacity="0.88" stroke="#6384ff" stroke-opacity="0.22"/>
      <text x="736" y="224" font-family="${FONT}" font-size="10" fill="#94a3b8">FRAME RATE</text>
      <text x="736" y="242" font-family="${FONT}" font-size="16" font-weight="700" fill="#34d399">120 FPS</text>
      <rect x="478" y="576" width="196" height="44" rx="22" fill="url(#accent-${id})"/>
      <text x="576" y="603" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="#ffffff">PLAY SESSION</text>
    `;
  }

  // Default rich canvas/editor view (QR, PDF, Image, Notes, Calc, Learn, Video)
  return `
    <rect x="284" y="182" width="584" height="332" rx="16" fill="#070d21" stroke="#6384ff" stroke-opacity="0.22"/>
    <rect x="316" y="214" width="218" height="268" rx="14" fill="#101b3a" stroke="#6384ff" stroke-opacity="0.2"/>
    <rect x="360" y="248" width="130" height="130" rx="20" fill="url(#accent-${id})" opacity="0.22"/>
    <rect x="378" y="266" width="94" height="94" rx="16" fill="url(#accent-${id})"/>
    <text x="425" y="420" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="700" fill="#f8fafc">${esc(app.name)}</text>
    <text x="425" y="442" text-anchor="middle" font-family="${FONT}" font-size="11.5" fill="#94a3b8">Live Preview • Ready</text>

    <rect x="556" y="214" width="282" height="122" rx="14" fill="#101b3a" stroke="#6384ff" stroke-opacity="0.18"/>
    <text x="578" y="244" font-family="${FONT}" font-size="13" font-weight="600" fill="#f8fafc">Quick Controls</text>
    <rect x="578" y="260" width="236" height="12" rx="6" fill="#1e293b"/>
    <rect x="578" y="260" width="168" height="12" rx="6" fill="url(#accent-${id})"/>
    <rect x="578" y="286" width="236" height="12" rx="6" fill="#1e293b"/>
    <rect x="578" y="286" width="124" height="12" rx="6" fill="${app.accent3}"/>
    <rect x="578" y="310" width="96" height="12" rx="6" fill="#10b981" fill-opacity="0.65"/>

    <rect x="556" y="352" width="282" height="130" rx="14" fill="#101b3a" stroke="#6384ff" stroke-opacity="0.18"/>
    <text x="578" y="382" font-family="${FONT}" font-size="13" font-weight="600" fill="#f8fafc">Output Summary</text>
    <text x="578" y="410" font-family="${FONT}" font-size="12" fill="#94a3b8">Format: Optimized Production Bundle</text>
    <text x="578" y="432" font-family="${FONT}" font-size="12" fill="#94a3b8">Integrity: SHA-256 Verified</text>
    <rect x="578" y="446" width="124" height="24" rx="12" fill="#10b981" fill-opacity="0.2"/>
    <text x="640" y="462" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="600" fill="#34d399">Ready to Export</text>

    <!-- Timeline / Action strip -->
    <rect x="284" y="532" width="584" height="112" rx="16" fill="#070d21" stroke="#6384ff" stroke-opacity="0.2"/>
    <rect x="308" y="558" width="160" height="24" rx="7" fill="${app.accent1}" fill-opacity="0.48"/>
    <rect x="480" y="558" width="220" height="24" rx="7" fill="${app.accent2}" fill-opacity="0.42"/>
    <rect x="712" y="558" width="130" height="24" rx="7" fill="#334155"/>
    <rect x="308" y="596" width="290" height="24" rx="7" fill="#1d4ed8" fill-opacity="0.38"/>
    <rect x="610" y="596" width="232" height="24" rx="7" fill="#0f766e" fill-opacity="0.45"/>
    <line x1="464" y1="542" x2="464" y2="634" stroke="#ffffff" stroke-width="2" opacity="0.8"/>
  `;
}

function screenWorkspace(app) {
  return appFrame(app, 2, "Interactive Workspace", 1, (id) => {
    const props = [
      { label: "Preset Mode", value: "Pro Balanced" },
      { label: "Resolution / Quality", value: "Ultra (High)" },
      { label: "Hardware Accel", value: "Enabled" },
      { label: "Auto Save", value: "Every 30 sec" },
      { label: "Output Target", value: "Local + Cloud" },
    ];
    return `
      <text x="264" y="114" font-family="${FONT}" font-size="25" font-weight="700" fill="#f8fafc">${esc(app.name)} Studio</text>
      <text x="264" y="138" font-family="${FONT}" font-size="13.5" fill="#94a3b8">Live editing, instant preview &amp; precision inspector</text>
      <rect x="976" y="98" width="118" height="38" rx="12" fill="#13224a" stroke="#6384ff" stroke-opacity="0.25"/>
      <text x="1035" y="122" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="600" fill="#e2e8f0">Save Draft</text>
      <rect x="1106" y="98" width="124" height="38" rx="12" fill="url(#accent-${id})"/>
      <text x="1168" y="122" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="600" fill="#ffffff">Apply Changes</text>

      <!-- Workspace container -->
      <rect x="264" y="162" width="624" height="502" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18"/>
      ${customWorkspaceVisual(app, id)}

      <!-- Right Inspector -->
      <rect x="908" y="162" width="322" height="502" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18"/>
      <text x="932" y="198" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">Inspector</text>
      ${props
        .map(
          (p, i) => `
          <rect x="930" y="${218 + i * 68}" width="278" height="54" rx="12" fill="#101b3d" stroke="#6384ff" stroke-opacity="0.14"/>
          <text x="946" y="${239 + i * 68}" font-family="${FONT}" font-size="11" fill="#94a3b8">${esc(p.label)}</text>
          <text x="946" y="${258 + i * 68}" font-family="${FONT}" font-size="13.5" font-weight="600" fill="#f1f5f9">${esc(p.value)}</text>
          <rect x="1158" y="${235 + i * 68}" width="36" height="20" rx="10" fill="${i < 3 ? app.accent1 : "#334155"}"/>
          <circle cx="${i < 3 ? 1184 : 1168}" cy="${245 + i * 68}" r="7" fill="#ffffff"/>`
        )
        .join("")}
      <rect x="930" y="582" width="278" height="56" rx="14" fill="url(#accent-${id})"/>
      <text x="1069" y="615" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="#ffffff">Export Production File</text>
    `;
  });
}

function screenSettings(app) {
  return appFrame(app, 3, "Analytics & Export Settings", 5, (id) => {
    const cards = [
      { title: "Weekly Growth", stat: "+32.4%", sub: "Consistent velocity" },
      { title: "Reliability", stat: "99.98%", sub: "Zero crashes reported" },
      { title: "Security Scan", stat: "Clean", sub: "SHA-256 verified" },
    ];
    const toggles = [
      { label: "Automatic Cloud Backup", desc: "Sync encrypted workspace snapshots daily", on: true },
      { label: "Hardware Acceleration", desc: "Use GPU pipeline for faster rendering", on: true },
      { label: "Anonymous Diagnostics", desc: "Help improve performance without PII", on: false },
      { label: "High Contrast Mode", desc: "Boost border and label legibility", on: true },
    ];
    return `
      <text x="264" y="114" font-family="${FONT}" font-size="25" font-weight="700" fill="#f8fafc">Export &amp; Preferences</text>
      <text x="264" y="138" font-family="${FONT}" font-size="13.5" fill="#94a3b8">Tune quality, sync rules, and inspect release integrity</text>

      ${cards
        .map((c, idx) => {
          const x = 264 + idx * 328;
          return `
            <rect x="${x}" y="164" width="308" height="106" rx="16" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18"/>
            <text x="${x + 22}" y="194" font-family="${FONT}" font-size="12.5" fill="#94a3b8">${esc(c.title)}</text>
            <text x="${x + 22}" y="232" font-family="${FONT}" font-size="30" font-weight="700" fill="${idx === 2 ? "#34d399" : "#f8fafc"}">${esc(c.stat)}</text>
            <text x="${x + 22}" y="254" font-family="${FONT}" font-size="11.5" fill="#64748b">${esc(c.sub)}</text>`;
        })
        .join("")}

      <!-- Preferences card -->
      <rect x="264" y="292" width="548" height="372" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18"/>
      <text x="292" y="328" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">System Settings</text>
      ${toggles
        .map((t, i) => {
          const y = 352 + i * 74;
          return `
            <rect x="290" y="${y}" width="496" height="60" rx="12" fill="#101b3d" stroke="#6384ff" stroke-opacity="0.12"/>
            <text x="310" y="${y + 25}" font-family="${FONT}" font-size="13.5" font-weight="600" fill="#f1f5f9">${esc(t.label)}</text>
            <text x="310" y="${y + 44}" font-family="${FONT}" font-size="11.5" fill="#94a3b8">${esc(t.desc)}</text>
            <rect x="724" y="${y + 18}" width="44" height="24" rx="12" fill="${t.on ? `url(#accent-${id})` : "#334155"}"/>
            <circle cx="${t.on ? 756 : 736}" cy="${y + 30}" r="9" fill="#ffffff"/>`;
        })
        .join("")}

      <!-- Export & trend card -->
      <rect x="836" y="292" width="394" height="372" rx="18" fill="#0d1633" stroke="#6384ff" stroke-opacity="0.18"/>
      <text x="862" y="328" font-family="${FONT}" font-size="16" font-weight="700" fill="#f8fafc">Usage Trend</text>
      <path d="M862 480 L912 456 L962 468 L1012 422 L1062 434 L1112 392 L1162 380 L1202 358 L1202 510 L862 510 Z" fill="url(#area-${id})"/>
      <path d="M862 480 L912 456 L962 468 L1012 422 L1062 434 L1112 392 L1162 380 L1202 358" fill="none" stroke="${app.accent3}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="862" y="532" width="340" height="54" rx="12" fill="#101b3d" stroke="#10b981" stroke-opacity="0.3"/>
      <text x="882" y="556" font-family="${FONT}" font-size="12" font-weight="600" fill="#34d399">Verified by Cycafe Store</text>
      <text x="882" y="574" font-family="${MONO}" font-size="10.5" fill="#94a3b8">sha256: 8f9c2a…d4e17b</text>
      <rect x="862" y="600" width="340" height="40" rx="12" fill="url(#accent-${id})"/>
      <text x="1032" y="625" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="700" fill="#ffffff">Download Full Report (.json)</text>
    `;
  });
}

let iconCount = 0;
let shotCount = 0;

for (const app of APPS) {
  fs.writeFileSync(path.join(iconsDir, `${app.slug}.svg`), generateIcon(app), "utf8");
  iconCount += 1;

  fs.writeFileSync(path.join(screenshotsDir, `${app.slug}-1.svg`), screenDashboard(app), "utf8");
  fs.writeFileSync(path.join(screenshotsDir, `${app.slug}-2.svg`), screenWorkspace(app), "utf8");
  fs.writeFileSync(path.join(screenshotsDir, `${app.slug}-3.svg`), screenSettings(app), "utf8");
  shotCount += 3;
}

fs.writeFileSync(path.join(iconsDir, `${DEFAULT_APP.slug}.svg`), generateIcon(DEFAULT_APP), "utf8");
iconCount += 1;

console.log(`Generated ${iconCount} icons and ${shotCount} screenshots.`);
