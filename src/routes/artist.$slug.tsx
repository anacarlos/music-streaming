import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PlayCircle } from "lucide-react";
import { useMemo } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Header, Section } from "@/components/Shell";
import { HourBars, HourClock } from "@/components/HourClock";
import { artistBySlug, countBy, fmtDate, hourBuckets, inRange, isRange, monthly, nf, songCover, SCROBBLES, type Range } from "@/lib/music";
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
      songs: countBy(list, (s) => s.track).slice(0, 10),
      albums: (a?.albums ?? []).map((al) => ({ ...al, heard: new Set(list.filter((s) => s.album === al.title).map((s) => s.track)).size, plays: byAlbum.find(([t]) => t === al.title)?.[1] ?? 0 })).sort((x, y) => y.plays - x.plays),
      months: monthly(allTime),
      hours: hourBuckets(list),
    };
  }, [slug, range, a]);

  if (!a) return <NotFoundPage />;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="listening-intro on-gradient flex flex-col gap-6 py-12 sm:py-16 sm:flex-row sm:items-end">
          <img src={a.portrait} alt={a.name} className="h-40 w-40 rounded-lg border border-border object-cover sm:h-48 sm:w-48" />
          <div className="flex-1">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{genreLabel(a.genre)}</p>
            <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{a.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">{a.tags.map((t) => <span key={t} className="rounded-full border border-foreground/25 bg-foreground/15 px-3 py-1 text-xs text-foreground backdrop-blur">{tagLabel(t)}</span>)}</div>
          </div>
        </div>

        <Section title="Visão geral">
          <p className="max-w-prose leading-relaxed text-muted-foreground">{a.bio}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">{a.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">{l.label} ↗</a>)}</div>
        </Section>

        <Section title="As tuas estatísticas">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Box label="Reproduções" value={nf(d.list.length)} />
            <Box label="Do teu total de reproduções" value={`${d.pct.toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`} />
            <Box label="Favoritas" value={nf(d.favs)} />
            <Box label="Primeira reprodução" value={d.first ? fmtDate(d.first) : "—"} small />
            <Box label="Última reprodução" value={d.last ? fmtDate(d.last) : "—"} small />
          </div>
        </Section>

        <div className="space-y-0">
          <Section title="10 músicas mais ouvidas">
            <ol className="space-y-2">
              {d.songs.map(([t, n], i) => (
                <li key={t} className="flex items-center gap-3 rounded-md px-3 py-3">
                  <span className="w-5 text-right text-sm text-muted-foreground">{i + 1}</span>
                  <img src={songCover(slug, t)} alt={`Capa do álbum de ${t}`} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                   <span className="min-w-0 flex-1 truncate">{t}{a.favs.includes(t) && <span className="ml-1 text-primary">♥</span>}</span>
                  <span className="text-sm tabular-nums">{nf(n)}</span>
                </li>
              ))}
            </ol>
            {d.songs.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma reprodução neste período.</p>}
          </Section>
          <Section title="Álbuns">
            <div className="space-y-3">
              {d.albums.map((al) => (
                <div key={al.title} className="flex items-center gap-3">
                  <img src={al.cover} alt={al.title} loading="lazy" className="h-14 w-14 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{al.title}</p>
                    <p className="text-sm text-muted-foreground">Ouviste {al.heard} de {al.tracks.length} músicas</p>
                    <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${(al.heard / al.tracks.length) * 100}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <Section title="Reproduções por mês" aside={<span className="text-xs text-muted-foreground">últimos 12 meses</span>}>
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

        <Section title="Relógio de 24 horas" aside={<span className="text-xs text-muted-foreground">24 intervalos horários · UTC</span>}>
          <div className="grid items-center gap-8 sm:grid-cols-[260px_1fr]">
            <HourClock buckets={d.hours} /><HourBars buckets={d.hours} />
          </div>
        </Section>

        <Section title="Reproduzidas recentemente">
          <ul className="divide-y divide-border">
            {SCROBBLES.filter((s) => s.artist === slug).slice(0, 10).map((s) => (
              <li key={s.ts} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
                <img src={songCover(slug, s.track)} alt={`Capa do álbum de ${s.track}`} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                 <span className="min-w-0 flex-1 truncate">{s.track} <span className="text-muted-foreground">· {s.album}</span></span>
                <span className="w-full pl-13 text-xs text-muted-foreground sm:w-auto sm:shrink-0 sm:pl-0">{fmtDate(s.ts)}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Artistas semelhantes">
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
            {a.similar.map((s) => { const b = artistBySlug(s); if (!b) return null; return (
              <Link key={s} to="/artist/$slug" params={{ slug: s }} search={{ range }} className="group text-center">
                <img src={b.portrait} alt={b.name} loading="lazy" className="aspect-square w-full rounded-full object-cover transition-transform group-hover:scale-105" />
                <p className="mt-2 truncate text-sm">{b.name}</p>
              </Link>); })}
          </div>
        </Section>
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
