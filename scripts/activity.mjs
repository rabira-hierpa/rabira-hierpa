// Builds assets/activity.svg: the "night log" (recent public activity) and a few totals.
// Runs in GitHub Actions with GITHUB_TOKEN; no dependencies.
import fs from "node:fs";
const USER = process.env.GH_USER || "rabira-hierpa";
const headers = { "User-Agent": "profile-activity", Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
const get = async (p) => { const r = await fetch(`https://api.github.com${p}`, { headers }); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SANS = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const [user, repos, events] = await Promise.all([get(`/users/${USER}`), get(`/users/${USER}/repos?per_page=100&type=owner`), get(`/users/${USER}/events/public?per_page=60`)]);
const stars = repos.reduce((n, r) => n + r.stargazers_count, 0);
const own = repos.filter((r) => !r.fork).length;

const hhmm = (iso) => new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(11, 16); // Addis Ababa, UTC+3
const lines = [];
for (const e of events) {
  const repo = e.repo.name.split("/")[1];
  const p = e.payload;
  let t = null, c = "#c9cad0";
  if (e.type === "PushEvent" && p.size) { t = `pushed ${p.size} commit${p.size > 1 ? "s" : ""} to ${repo}`; c = "#c9cad0"; }
  else if (e.type === "PullRequestEvent" && p.action === "opened") { t = `opened PR #${p.pull_request.number} in ${repo}`; c = "#4a8fe8"; }
  else if (e.type === "PullRequestEvent" && p.action === "closed" && p.pull_request.merged) { t = `merged PR #${p.pull_request.number} in ${repo}`; c = "#43b581"; }
  else if (e.type === "ReleaseEvent") { t = `released ${p.release.tag_name} of ${repo}`; c = "#edbd86"; }
  else if (e.type === "CreateEvent" && p.ref_type === "repository") { t = `created ${repo}`; c = "#edbd86"; }
  if (!t) continue;
  const key = `${hhmm(e.created_at)}${t}`;
  if (lines.some((l) => l.key === key)) continue;
  lines.push({ key, day: e.created_at.slice(5, 10), time: hhmm(e.created_at), t, c });
  if (lines.length === 6) break;
}
while (lines.length < 1) lines.push({ day: "", time: "--:--", t: "quiet night", c: "#6f7078" });

const W = 1200, H = 190 + lines.length * 28;
const stat = (x, n, label) => `<text x="${x}" y="62" font-family="${SANS}" font-weight="800" font-size="40" letter-spacing="-1.5" fill="#fff">${n}</text><text x="${x}" y="86" font-family="${MONO}" font-size="11.5" letter-spacing="2" fill="#6f7078">${label}</text>`;
const rows = lines.map((l, i) => `<text x="40" y="${150 + i * 28}" font-family="${MONO}" font-size="14" fill="#6f7078">${l.day} ${l.time}</text><text x="190" y="${150 + i * 28}" font-family="${MONO}" font-size="14" fill="${l.c}">${esc(l.t)}</text>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Recent GitHub activity"><title>Recent GitHub activity</title>
<rect width="${W}" height="${H}" rx="16" fill="#101114"/><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="#25272c"/>
${stat(40, own, "PUBLIC REPOS")}${stat(260, stars, "STARS")}${stat(420, user.followers, "FOLLOWERS")}
<circle cx="${W - 150}" cy="52" r="4" fill="#43b581"><animate attributeName="opacity" values="1;.25;1" dur="2.4s" repeatCount="indefinite"/></circle><text x="${W - 40}" y="57" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="2" fill="#8a8b93">LIVE FROM GITHUB</text>
<line x1="40" y1="108" x2="${W - 40}" y2="108" stroke="#25272c"/>
${rows}
<text x="${W - 40}" y="${H - 20}" text-anchor="end" font-family="${MONO}" font-size="11" fill="#6f7078">Addis Ababa time · updated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC</text>
</svg>`;
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/activity.svg", svg);
console.log(`activity.svg: ${lines.length} lines, ${own} repos, ${stars} stars`);
