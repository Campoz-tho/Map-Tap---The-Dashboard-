// Haalt ontbrekende locaties op van https://maptap.gg/history/<Maand><dag> en zet ze in data/locaties.json.
// Alleen dagen die voorbij zijn (Belgische tijd), zodat er niets verklapt wordt. Dagen die al in
// data/scores.json (mail/beheer) of data/locaties.json staan, worden niet opnieuw opgevraagd.
// Gebruik: node tools/locaties.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { continentOf } from '../assets/geo.js';

const FILE = new URL('../data/locaties.json', import.meta.url);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const scores = JSON.parse(await readFile(new URL('../data/scores.json', import.meta.url), 'utf8'));
const auto = JSON.parse(await readFile(FILE, 'utf8').catch(() => '{}'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const unescape = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

async function fetchDay(date) {
  const [y, m, d] = date.split('-').map(Number);
  const res = await fetch(`https://maptap.gg/history/${MONTHS[m - 1]}${d}`, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  // De link bevat geen jaartal, dus de titel moet exact de gevraagde dag zijn.
  const title = html.match(/<h1>([^<]*)<\/h1>/)?.[1].trim();
  if (title !== `${MONTHS[m - 1]} ${d}, ${y}`) throw new Error(`pagina is van een andere dag (${title ?? 'geen titel'})`);
  const locs = [...html.matchAll(/<div class="sub">([^<]*)<\/div>/g)].map((x) => unescape(x[1]));
  if (locs.length !== 5 || locs.some((l) => !l)) throw new Error(`${locs.length} locaties gevonden in plaats van 5`);
  return locs;
}

const known = Object.keys(scores.locations ?? {}).sort();
const todo = [];
for (let t = Date.parse(known[0] ?? scores.days[0].date); ; t += 86400000) {
  const date = new Date(t).toISOString().slice(0, 10);
  if (date >= today) break;
  if ((scores.locations?.[date] ?? []).filter(Boolean).length < 5 && !auto[date]) todo.push(date);
}

let failed = 0;
for (const date of todo) {
  try {
    auto[date] = await fetchDay(date);
    console.log(`${date}: ${auto[date].join(' | ')}`);
    for (const l of auto[date]) if (!continentOf(l)) console.warn(`  let op: geen continent bekend voor "${l}" (assets/geo.js)`);
  } catch (e) {
    failed++;
    console.error(`${date}: mislukt - ${e.message}`);
  }
}
const sorted = Object.fromEntries(Object.entries(auto).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(FILE, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
console.log(`${todo.length - failed} dag(en) opgehaald, ${failed} mislukt.`);
if (failed) process.exitCode = 1;
