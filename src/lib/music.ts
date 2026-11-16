import { MUSIC_CATALOG } from "@/lib/music-catalog";
import { genreLabel, tagLabel } from "@/lib/music-labels";

export type Range = "24h" | "7d" | "14d" | "30d";
export const RANGES: { value: Range; label: string; hours: number }[] = [
  { value: "24h", label: "24 horas", hours: 24 },
  { value: "7d", label: "7 dias", hours: 24 * 7 },
  { value: "14d", label: "14 dias", hours: 24 * 14 },
  { value: "30d", label: "30 dias", hours: 24 * 30 },
];
export const isRange = (v: unknown): v is Range => RANGES.some((r) => r.value === v);

export type Album = { title: string; tracks: string[]; cover: string };
export type Artist = {
  slug: string; name: string; portrait: string; genre: string; tags: string[]; bio: string;
  links: { label: string; url: string }[]; similar: string[]; albums: Album[]; favs: string[];
};
export type Scrobble = { artist: string; album: string; track: string; ts: number };

const RAW: [string, string, string[]][] = [
  ["Phoebe Bridgers", "Indie", ["singer-songwriter", "indie folk", "sad"]],
  ["Radiohead", "Alternative", ["alternative rock", "experimental", "british"]],
  ["Taylor Swift", "Pop", ["pop", "singer-songwriter", "country"]],
  ["Kendrick Lamar", "Hip-Hop", ["hip-hop", "rap", "conscious"]],
  ["Björk", "Electronic", ["electronic", "art pop", "icelandic"]],
  ["Fleetwood Mac", "Rock", ["classic rock", "soft rock", "70s"]],
  ["Frank Ocean", "R&B", ["r&b", "soul", "alternative"]],
  ["Mitski", "Indie", ["indie rock", "singer-songwriter", "art rock"]],
  ["Daft Punk", "Electronic", ["house", "french", "dance"]],
  ["Lana Del Rey", "Pop", ["dream pop", "baroque pop", "singer-songwriter"]],
  ["Arctic Monkeys", "Rock", ["indie rock", "british", "garage"]],
  ["SZA", "R&B", ["r&b", "neo soul", "pop"]],
  ["Bon Iver", "Indie", ["indie folk", "experimental", "chamber"]],
  ["Billie Eilish", "Pop", ["pop", "electropop", "dark pop"]],
  ["The Strokes", "Rock", ["garage rock", "indie", "nyc"]],
  ["Tyler, the Creator", "Hip-Hop", ["hip-hop", "neo soul", "producer"]],
  ["Caroline Polachek", "Pop", ["art pop", "synth-pop", "experimental"]],
  ["Tame Impala", "Psychedelic", ["psychedelic", "synth", "australian"]],
  ["Rosalía", "Latin", ["flamenco", "latin pop", "experimental"]],
  ["Joni Mitchell", "Folk", ["folk", "singer-songwriter", "70s"]],
  ["Beach House", "Indie", ["dream pop", "shoegaze", "baltimore"]],
  ["Massive Attack", "Electronic", ["trip-hop", "bristol", "downtempo"]],
  ["Solange", "R&B", ["r&b", "soul", "art"]],
  ["Big Thief", "Folk", ["indie folk", "americana", "singer-songwriter"]],
];
function rng(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const ARTISTS: Artist[] = RAW.map(([name, genre, tags], i) => {
  const r = rng(i * 97 + 13);
  const slug = slugify(name);
  const catalog = MUSIC_CATALOG[slug];
  if (!catalog) throw new Error(`Missing music artwork for ${name}`);
  const albums: Album[] = catalog.albums;
  const allTracks = albums.flatMap((a) => a.tracks);
  return {
    slug, name, portrait: catalog.portrait, genre, tags, albums,
    favs: allTracks.filter(() => r() < 0.15),
    bio: `${name} é um nome frequentemente associado a ${tags.map(tagLabel).join(", ")}. Ao longo de uma carreira marcada por vários discos aclamados, ${name} conquistou um público fiel através de composições distintas, de um som reconhecível e de atuações memoráveis ao vivo. O seu trabalho é frequentemente citado como uma influência na música de ${genreLabel(genre).toLowerCase()}.`,
    links: [
      { label: "Wikipedia", url: `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(/ /g, "_"))}` },
      { label: "Last.fm", url: `https://www.last.fm/music/${encodeURIComponent(name)}` },
      { label: "Bandcamp", url: `https://bandcamp.com/search?q=${encodeURIComponent(name)}` },
    ],
    similar: [],
  };
});
// Genres that sit close together, used to fill the similar-artists row by musical style.
const RELATED_GENRES: Record<string, string[]> = {
  Indie: ["Alternative", "Rock", "Folk"],
  Alternative: ["Indie", "Rock", "Electronic"],
  Pop: ["R&B", "Electronic", "Indie"],
  "Hip-Hop": ["R&B", "Pop"],
  Electronic: ["Alternative", "Pop", "Psychedelic"],
  Rock: ["Indie", "Alternative", "Folk"],
  "R&B": ["Hip-Hop", "Pop"],
  Psychedelic: ["Alternative", "Electronic", "Rock"],
  Latin: ["Pop", "R&B"],
  Folk: ["Indie", "Rock", "Alternative"],
};
for (const a of ARTISTS) {
  const sameGenre = ARTISTS.filter((b) => b !== a && b.genre === a.genre);
  // Fill the row with artists from related genres, then anyone left, so it always shows at least 5.
  const related = (RELATED_GENRES[a.genre] ?? []).flatMap((g) => ARTISTS.filter((b) => b !== a && b.genre === g && !sameGenre.includes(b)));
  const rest = ARTISTS.filter((b) => b !== a && !sameGenre.includes(b) && !related.includes(b));
  a.similar = [...sameGenre, ...related, ...rest].slice(0, 6).map((b) => b.slug);
}
export const artistBySlug = (slug: string) => ARTISTS.find((a) => a.slug === slug);
export const albumCover = (slug: string, album: string) => artistBySlug(slug)?.albums.find((a) => a.title === album)?.cover;
export const songCover = (slug: string, track: string) => artistBySlug(slug)?.albums.find((a) => a.tracks.includes(track))?.cover;

// Keep the sample song chart varied without changing the listening totals.
export function dashboardSongs(list: Scrobble[]) {
  const counts = new Map<string, number>();
  return countBy(list, (s) => `${s.artist}|${s.track}`).filter(([key]) => {
    const slug = key.split("|")[0] ?? "";
    const count = counts.get(slug) ?? 0;
    if (["phoebe-bridgers", "radiohead"].includes(slug) && count >= 2) return false;
    counts.set(slug, count + 1);
    return true;
  }).slice(0, 10);
}

/** Always fill 10 rows: in-range ranking, then all-time favourites, then catalog tracks (0 plays in range). */
export function topTen<T extends string>(ranged: [T, number][], allTime: [T, number][], catalog: T[]): [T, number][] {
  const out = ranged.slice(0, 10);
  const seen = new Set<T>(out.map(([t]) => t));
  for (const t of [...allTime.map(([t]) => t), ...catalog]) {
    if (out.length >= 10) break;
    if (!seen.has(t)) { seen.add(t); out.push([t, 0]); }
  }
  return out;
}

const ALL_SONG_KEYS = ARTISTS.flatMap((a) => a.albums.flatMap((al) => al.tracks.map((t) => `${a.slug}|${t}`)));
let allTimeDashboardSongs: [string, number][] | null = null;

/** Dashboard song chart: filled the same way as the artist pages, so it always shows 10 rows. */
export function dashboardSongRows(list: Scrobble[]): [string, number][] {
  allTimeDashboardSongs ??= dashboardSongs(SCROBBLES);
  return topTen(dashboardSongs(list), allTimeDashboardSongs, ALL_SONG_KEYS);
}

const HOUR = 3600_000;
export const NOW = Math.floor(Date.now() / (24 * HOUR)) * 24 * HOUR + 23 * HOUR;
const HISTORY_START = Date.UTC(2019, 0, 1);
export const HISTORY_YEARS: number[] = (() => {
  const first = new Date(HISTORY_START).getUTCFullYear();
  const last = new Date(NOW).getUTCFullYear();
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
})();

// Each artist has a discovery year (balanced across the catalog) and a staying
// power, so some names fade after their year and others keep playing until today.
const ARTIST_YEARS = ARTISTS.map((_, i) => {
  const r = rng(i * 613 + 41);
  // The first artist of each year group is an anchor who always keeps playing,
  // so every year retains someone; the rest fade at random rates.
  const anchor = Math.floor(i / HISTORY_YEARS.length) === 0;
  return { discovered: HISTORY_YEARS[i % HISTORY_YEARS.length] ?? HISTORY_YEARS[0] ?? 2019, staying: anchor ? 0.8 + r() * 0.15 : 0.05 + Math.pow(r(), 1.6) * 0.8 };
});

// Deterministic listening history since 2019
export const SCROBBLES: Scrobble[] = (() => {
  const r = rng(424242);
  const out: Scrobble[] = [];
  const weights = ARTISTS.map((_, i) => 1 / Math.pow(i + 1, 0.8));
  const hourW = [2,1,1,0,0,0,1,3,5,5,4,4,6,5,4,4,5,6,7,8,9,9,7,4];
  const hourTotal = hourW.reduce((s, w) => s + w, 0);
  for (let day = HISTORY_START; day < NOW; day += 24 * HOUR) {
    const year = new Date(day).getUTCFullYear();
    const active = ARTISTS.map((_, i) => {
      const m = ARTIST_YEARS[i];
      if (!m || year < m.discovered) return 0;
      return (weights[i] ?? 0) * Math.pow(m.staying, year - m.discovered);
    });
    const activeTotal = active.reduce((s, w) => s + w, 0);
    if (activeTotal <= 0) continue;
    const n = 8 + Math.floor(r() * 14);
    for (let k = 0; k < n; k++) {
      let x = r() * activeTotal, ai = 0;
      while (x > (active[ai] ?? 0) && ai < active.length - 1) { x -= (active[ai] ?? 0); ai++; }
      const a = ARTISTS[ai];
      if (!a || !(active[ai] ?? 0)) continue;
      const al = a.albums[Math.floor(Math.pow(r(), 1.5) * a.albums.length)];
      if (!al) continue;
      const track = al.tracks[Math.floor(Math.pow(r(), 2) * al.tracks.length)];
      if (!track) continue;
      let y = r() * hourTotal, h = 0;
      while (y > (hourW[h] ?? 0) && h < 23) { y -= (hourW[h] ?? 0); h++; }
      out.push({ artist: a.slug, album: al.title, track, ts: day + h * HOUR + Math.floor(r() * HOUR) });
    }
  }
  return out.sort((p, q) => q.ts - p.ts);
})();

// Year retention: each artist belongs to the year of their first scrobble;
// "ainda nos teus ouvidos" means at least one play in the last 12 months.
const RECENT_MS = 365 * 24 * HOUR;
const ARTIST_FIRST_YEAR = (() => {
  const m = new Map<string, number>();
  for (let i = SCROBBLES.length - 1; i >= 0; i--) {
    const s = SCROBBLES[i];
    if (s && !m.has(s.artist)) m.set(s.artist, new Date(s.ts).getUTCFullYear());
  }
  return m;
})();

export type YearSummary = { year: number; discovered: number; still: number; recent: boolean; top: { slug: string; plays: number }[] };
export function yearSummaries(): YearSummary[] {
  const cutoff = NOW - RECENT_MS;
  const currentYear = new Date(NOW).getUTCFullYear();
  return HISTORY_YEARS.map((year) => {
    const discovered = ARTISTS.filter((a) => ARTIST_FIRST_YEAR.get(a.slug) === year);
    const plays = countBy(SCROBBLES.filter((s) => ARTIST_FIRST_YEAR.get(s.artist) === year), (s) => s.artist);
    return {
      year,
      discovered: discovered.length,
      still: discovered.filter((a) => SCROBBLES.some((s) => s.artist === a.slug && s.ts > cutoff)).length,
      recent: year >= currentYear - 1,
      top: plays.slice(0, 4).map(([slug, p]) => ({ slug, plays: p })),
    };
  }).filter((y) => y.discovered > 0);
}

export type YearArtistStat = { artist: Artist; plays: number; last: number; still: boolean };
export type YearDetail = { year: number; stats: YearArtistStat[]; still: YearArtistStat[]; faded: YearArtistStat[]; curve: { label: string; pct: number }[]; yearPlays: number; newShare: number };
export function yearDetail(year: number): YearDetail | null {
  const cutoff = NOW - RECENT_MS;
  const discovered = ARTISTS.filter((a) => ARTIST_FIRST_YEAR.get(a.slug) === year);
  if (discovered.length === 0) return null;
  const stats = discovered.map((artist) => {
    const plays = SCROBBLES.filter((s) => s.artist === artist.slug);
    const last = plays[0]?.ts ?? 0;
    return { artist, plays: plays.length, last, still: last > cutoff };
  }).sort((x, y) => y.plays - x.plays);
  const currentYear = new Date(NOW).getUTCFullYear();
  const labels = ["no próprio ano", "um ano depois", "dois anos depois"];
  const curve: { label: string; pct: number }[] = [];
  for (let off = 0; off < 3 && year + off <= currentYear; off++) {
    const y = year + off;
    const n = discovered.filter((a) => SCROBBLES.some((s) => s.artist === a.slug && new Date(s.ts).getUTCFullYear() === y)).length;
    curve.push({ label: labels[off] ?? "", pct: n / discovered.length });
  }
  if (year < currentYear) curve.push({ label: "hoje", pct: stats.filter((s) => s.still).length / discovered.length });
  const inYear = SCROBBLES.filter((s) => new Date(s.ts).getUTCFullYear() === year);
  const newPlays = inYear.filter((s) => ARTIST_FIRST_YEAR.get(s.artist) === year).length;
  return { year, stats, still: stats.filter((s) => s.still), faded: stats.filter((s) => !s.still), curve, yearPlays: inYear.length, newShare: inYear.length ? newPlays / inYear.length : 0 };
}

export function inRange(range: Range, list = SCROBBLES) {
  const hours = (RANGES.find((r) => r.value === range)?.hours ?? 720);
  const from = NOW - hours * HOUR;
  return list.filter((s) => s.ts > from);
}
export function countBy<T>(list: T[], key: (t: T) => string) {
  const m = new Map<string, number>();
  for (const t of list) m.set(key(t), (m.get(key(t)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
export function hourBuckets(list: Scrobble[]) {
  const b = Array<number>(24).fill(0);
  for (const s of list) { const hour = new Date(s.ts).getUTCHours(); b[hour] = (b[hour] ?? 0) + 1; }
  return b;
}
export function monthly(list: Scrobble[]) {
  const out: { month: string; count: number }[] = [];
  const d = new Date(NOW);
  for (let i = 11; i >= 0; i--) {
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1));
    const key = `${m.getUTCFullYear()}-${m.getUTCMonth()}`;
    out.push({ month: m.toLocaleString("pt-PT", { month: "short", timeZone: "UTC" }), count: list.filter((s) => { const x = new Date(s.ts); return `${x.getUTCFullYear()}-${x.getUTCMonth()}` === key; }).length });
  }
  return out;
}
export const fmtDate = (ts: number) => new Date(ts).toLocaleString("pt-PT", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const fmtMonth = (ts: number) => { const d = new Date(ts); return `${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
// pt-PT groups thousands with a narrow no-break space that some fonts render invisible; normalize to a regular space.
export const nf = (n: number) => n.toLocaleString("pt-PT").replace(/[\u202F\u00A0]/g, " ");
