import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PlayCircle } from "lucide-react";
import { useMemo } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Header, Section } from "@/components/Shell";
import { HourActivity } from "@/components/HourClock";
import { artistBySlug, countBy, fmtDate, hourBuckets, inRange, isRange, monthly, nf, songCover, SCROBBLES, topTen, type Range } from "@/lib/music";
import { NotFoundPage } from "@/components/NotFoundPage";
import { genreLabel, tagLabel } from "@/lib/music-labels";

export const Route = createFileRoute("/artist/$slug")({
  validateSearch: (s: Record<string, unknown>): { range?: Range } => (isRange(s["range"]) ? { range: s["range"] } : {}),
  loader: ({ params }) => {
    const a = artistBySlug(params.slug);
    if (!a) throw notFound();
    return { name: a.name, bio: a.bio };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.name} — scrobble.` : "Artista não encontrado — scrobble.";
    const desc = loaderData ? `O teu histórico musical com ${loaderData.name}.` : "Não foi possível encontrar este artista.";
    return { meta: [{ title: t }, { name: "description", content: desc }, { property: "og:title", content: t }, { property: "og:description", content: desc }, { property: "og:type", content: "profile" }, { name: "twitter:card", content: "summary" }] };
  },
  component: ArtistPage,
  notFoundComponent: NotFoundPage,
  errorComponent: () => <NotFoundPage />,
});

/** Always fill 10 rows: in-range ranking, then all-time favourites, then catalog tracks (0 plays in range). */
function topTenSongs(ranged: [string, number][], allTime: [string, number][], catalog: string[]): [string, number][] {
  const out = ranged.slice(0, 10);
  const seen = new Set(out.map(([t]) => t));
  for (const t of [...allTime.map(([t]) => t), ...catalog]) {
    if (out.length >= 10) break;
    if (!seen.has(t)) { seen.add(t); out.push([t, 0]); }
  }
  return out;
}

/** Always fill 10 rows: in-range ranking, then all-time favourites, then catalog tracks (0 plays in range). */
function topTenSongs(ranged: [string, number][], allTime: [string, number][], catalog: string[]): [string, number][] {
  const out = ranged.slice(0, 10);
  const seen = new Set(out.map(([t]) => t));
  for (const t of [...allTime.map(([t]) => t), ...catalog]) {
    if (out.length >= 10) break;
    if (!seen.has(t)) { seen.add(t); out.push([t, 0]); }
  }
  return out;
}

function ArtistPage() {
  const { slug } = Route.useParams();
  const { range = "30d" } = Route.useSearch();
  const a = artistBySlug(slug);
  const d = useMemo(() => {
    const allTime = SCROBBLES.filter((s) => s.artist === slug);
    const all = inRange(range);
    const list = all.filter((s) => s.artist === slug);
    const byAlbum = countBy(list, (s) => s.album);
    return {
      list, pct: all.length ? (list.length / all.length) * 100 : 0,
      first: allTime[allTime.length - 1]?.ts, last: allTime[0]?.ts,
      favs: a?.favs.length ?? 0,
      songs: topTenSongs(countBy(list, (s) => s.track), countBy(allTime, (s) => s.track), a?.albums.flatMap((al) => al.tracks) ?? []),
      albums: (a?.albums ?? []).map((al) => ({ ...al, heard: new Set(list.filter((s) => s.album === al.title).map((s) => s.track)).size, plays: byAlbum.find(([t]) => t === al.title)?.[1] ?? 0 })).sort((x, y) => y.plays - x.plays),
      months: monthly(allTime),
      hours: hourBuckets(list),
    };
  }, [slug, range, a]);

  if (!a) return <NotFoundPage />;

  const recent = SCROBBLES.filter((s) => s.artist === slug).slice(0, 10);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <div className="listening-intro on-gradient flex flex-col gap-6 py-12 sm:py-16 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{genreLabel(a.genre)}</p>
                <h1 className="mt-3 inline-block max-w-full border-b-4 border-primary pb-1 font-display text-4xl font-bold lg:text-6xl">{a.name}</h1>
                <div className="mt-4 flex flex-wrap gap-2">{a.tags.map((t) => <span key={t} className="rounded-full border border-foreground/25 bg-foreground/15 px-3 py-1 text-xs text-foreground backdrop-blur">{tagLabel(t)}</span>)}</div>
              </div>
              <img src={a.portrait} alt={a.name} className="h-40 w-40 shrink-0 rounded-lg border border-border object-cover sm:h-48 sm:w-48" />
            </div>

            <Section title="Sobre mim">
              <p className="max-w-prose leading-relaxed text-muted-foreground">{a.bio}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">{a.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">{l.label} ↗</a>)}</div>
            </Section>

            <Section title="Resumo">
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                <Box label="Reproduções" value={nf(d.list.length)} />
                <Box label="Do teu total de reproduções" value={`${d.pct.toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`} />
                <Box label="Favoritas" value={nf(d.favs)} />
                <Box label="Primeira reprodução" value={d.first ? fmtDate(d.first) : "—"} small />
                <Box label="Última reprodução" value={d.last ? fmtDate(d.last) : "—"} small />
              </div>
            </Section>

            <Section title="Scrobbles" aside={<span className="text-xs text-muted-foreground">últimos 12 meses</span>}>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={d.months} margin={{ left: -20, right: 8 }}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" />
                    <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="count" name="Reproduções" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.15} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Section>

            <Section title="Top 10 músicas">
              <div className="mb-2 hidden grid-cols-[1fr_auto] gap-3 px-3 text-xs uppercase tracking-widest text-muted-foreground sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <span>Nome</span><span className="hidden sm:block">Álbum</span><span className="text-right">Scrobbles</span>
              </div>
              <ol className="space-y-1">
                {d.songs.map(([t, n], i) => (
                  <li key={t} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 py-2.5 text-xs sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] sm:px-3 lg:text-sm">
                    <span>{i + 1}</span>
                    <span className="flex min-w-0 items-center gap-2">
                      <img src={songCover(slug, t)} alt={`Capa do álbum de ${t}`} loading="lazy" className="h-8 w-8 shrink-0 rounded object-cover lg:h-10 lg:w-10" />
                      <span className="min-w-0 flex-1 leading-snug">{t}{a.favs.includes(t) && <span className="ml-1 text-primary">♥</span>}</span>
                    </span>
                    <span className="hidden min-w-0 leading-snug text-muted-foreground sm:block">{a.albums.find((al) => al.tracks.includes(t))?.title ?? "—"}</span>
                    <span className="text-right tabular-nums">{nf(n)}</span>
                  </li>
                ))}
              </ol>
              {d.songs.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma reprodução neste período.</p>}
            </Section>

            <Section title="Top álbuns">
              <div className="mb-2 grid grid-cols-[1fr_auto] gap-3 px-3 text-xs uppercase tracking-widest text-muted-foreground">
                <span>Nome</span><span className="text-right">Ouviste X/Y faixas</span>
              </div>
              <div className="space-y-1">
                {d.albums.map((al) => (
                  <div key={al.title} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-md px-2 py-2.5 text-xs sm:px-3 lg:text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <img src={al.cover} alt={al.title} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover lg:h-12 lg:w-12" />
                      <span className="min-w-0 flex-1 font-medium leading-snug">{al.title}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="tabular-nums">{al.heard}/{al.tracks.length}</span>
                      <span className="h-1.5 w-16 rounded-full bg-muted lg:w-20"><span className="block h-1.5 rounded-full bg-primary" style={{ width: `${(al.heard / al.tracks.length) * 100}%` }} /></span>
                    </span>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Relógio" aside={<span className="text-xs text-muted-foreground">24 intervalos horários · UTC</span>}>
              <HourActivity buckets={d.hours} />
            </Section>

            <Section title="Rádio do artista">
              <div className="grid grid-cols-3 gap-4 xl:grid-cols-6">
                {a.similar.map((s) => { const b = artistBySlug(s); if (!b) return null; return (
                  <Link key={s} to="/artist/$slug" params={{ slug: s }} search={{ range }} className="group text-center">
                    <img src={b.portrait} alt={b.name} loading="lazy" className="aspect-square w-full rounded-full object-cover transition-transform group-hover:scale-105" />
                    <p className="mt-2 text-xs leading-snug lg:text-sm">{b.name}</p>
                  </Link>); })}
              </div>
            </Section>
          </div>

          <aside className="min-w-0 sm:pt-16">
            <div className="music-section glass-panel p-5 sm:sticky sm:top-24">
              <h2 className="mb-4 font-display text-lg font-bold">Reproduzidas recentemente</h2>
              <ul className="space-y-2.5">
                {recent.map((s) => (
                  <li key={s.ts} className="flex items-center gap-2 text-xs">
                    <img src={songCover(slug, s.track)} alt={`Capa do álbum de ${s.track}`} loading="lazy" className="h-9 w-9 shrink-0 rounded object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-snug">{s.track}</span>
                      <span className="block text-[10px] text-muted-foreground">{fmtDate(s.ts)}</span>
                    </span>
                    <PlayCircle aria-hidden="true" className="size-5 shrink-0 text-primary" />
                  </li>
                ))}
              </ul>
              {recent.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma reprodução neste período.</p>}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
function Box({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className={small ? "mt-1 text-sm" : "font-display text-3xl tabular-nums text-primary"}>{value}</p>
    </div>
  );
}
