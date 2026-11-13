import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Header, RangeFilter, Section } from "@/components/Shell";
import { HourBars, HourClock } from "@/components/HourClock";
import { ARTISTS, artistBySlug, countBy, hourBuckets, inRange, isRange, nf, photo, type Range } from "@/lib/music";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { range?: Range } => (isRange(s["range"]) ? { range: s["range"] } : {}),
  head: () => ({
    meta: [
      { title: "Dashboard — scrobble." },
      { name: "description", content: "Your listening record: top artists, songs, albums, hours and genres." },
      { property: "og:title", content: "Dashboard — scrobble." },
      { property: "og:description", content: "Your listening record: top artists, songs, albums, hours and genres." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { range = "30d" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const d = useMemo(() => {
    const list = inRange(range);
    const artists = countBy(list, (s) => s.artist);
    const tags = countBy(list.flatMap((s) => artistBySlug(s.artist)!.tags), (t) => t).slice(0, 12);
    return {
      total: list.length, artists,
      songs: countBy(list, (s) => `${s.artist}|${s.track}`).slice(0, 10),
      albums: countBy(list, (s) => `${s.artist}|${s.album}`).slice(0, 8),
      hours: hourBuckets(list),
      genres: countBy(list, (s) => artistBySlug(s.artist)!.genre),
      tags,
    };
  }, [range]);
  const maxGenre = d.genres[0]?.[1] ?? 1;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Overview</p>
            <h1 className="font-display text-4xl sm:text-5xl">Your listening</h1>
          </div>
          <RangeFilter value={range} onChange={(r) => navigate({ search: { range: r } })} />
        </div>

        <div className="grid grid-cols-2 gap-3 pb-8">
          <Stat label="Scrobbles" value={nf(d.total)} />
          <Stat label="Artists" value={nf(d.artists.length)} />
        </div>

        <Section title="Top 20 artists">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
            {d.artists.slice(0, 20).map(([slug, n], i) => {
              const a = artistBySlug(slug)!;
              return (
                <Link key={slug} to="/artist/$slug" params={{ slug }} search={{ range }} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                    <img src={photo(a.name)} alt={a.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 text-xs">{i + 1}</span>
                  </div>
                  <p className="mt-2 truncate font-medium">{a.name}</p>
                  <p className="text-sm text-muted-foreground">{nf(n)} scrobbles</p>
                </Link>
              );
            })}
          </div>
          {d.artists.length === 0 && <Empty />}
        </Section>

        <div className="grid gap-x-10 lg:grid-cols-2">
          <Section title="Top 10 songs">
            <ol className="space-y-2">
              {d.songs.map(([k, n], i) => {
                const [slug, track] = k.split("|") as [string, string];
                const a = artistBySlug(slug)!;
                return (
                  <li key={k} className="flex items-center gap-3">
                    <span className="w-5 text-right text-sm text-muted-foreground">{i + 1}</span>
                    <img src={photo(track + slug, 80)} alt="" loading="lazy" className="h-10 w-10 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{track}</p>
                      <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="text-sm text-muted-foreground hover:text-primary">{a.name}</Link>
                    </div>
                    <span className="text-sm tabular-nums">{nf(n)}</span>
                  </li>
                );
              })}
            </ol>
            {d.songs.length === 0 && <Empty />}
          </Section>

          <Section title="Top 8 albums">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
              {d.albums.map(([k, n]) => {
                const [slug, album] = k.split("|") as [string, string];
                return (
                  <div key={k} className="flex items-center gap-3">
                    <img src={photo(album + slug, 120)} alt={album} loading="lazy" className="h-14 w-14 shrink-0 rounded object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{album}</p>
                      <p className="truncate text-xs text-muted-foreground">{artistBySlug(slug)!.name}</p>
                      <p className="text-xs">played {nf(n)}×</p>
                    </div>
                  </div>
                );
              })}
            </div>
            {d.albums.length === 0 && <Empty />}
          </Section>
        </div>

        <Section title="24-hour activity">
          <div className="grid items-center gap-8 sm:grid-cols-[260px_1fr]">
            <HourClock buckets={d.hours} />
            <HourBars buckets={d.hours} />
          </div>
        </Section>

        <Section title="Genres & tags">
          <div className="space-y-2">
            {d.genres.map(([g, n]) => (
              <div key={g} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0">{g}</span>
                <div className="h-2 flex-1 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(n / maxGenre) * 100}%` }} /></div>
                <span className="w-12 text-right tabular-nums text-muted-foreground">{nf(n)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {d.tags.map(([t]) => <span key={t} className="rounded-full border border-border px-3 py-1 text-sm">{t}</span>)}
          </div>
        </Section>
        <p className="text-xs text-muted-foreground">{ARTISTS.length} artists in library · sample data</p>
      </main>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="font-display text-3xl sm:text-4xl">{value}</p>
    </div>
  );
}
function Empty() { return <p className="text-sm text-muted-foreground">No plays in this period.</p>; }
