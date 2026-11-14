import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Header, RangeFilter, Section } from "@/components/Shell";
import { HourBars, HourClock } from "@/components/HourClock";
import { ARTISTS, artistBySlug, albumCover, dashboardSongs, songCover, countBy, hourBuckets, inRange, isRange, nf, type Range } from "@/lib/music";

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
    return {
      total: list.length, artists,
      songs: dashboardSongs(list),
      albums: countBy(list, (s) => `${s.artist}|${s.album}`).slice(0, 8),
      hours: hourBuckets(list),
      genres: countBy(list, (s) => artistBySlug(s.artist)?.genre ?? "Unknown"),
    };
  }, [range]);
  const maxGenre = d.genres[0]?.[1] ?? 1;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary">Overview</p>
            <h1 className="font-display text-5xl sm:text-6xl">Your listening</h1>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-border border-y border-border bg-secondary mb-10">
          <Stat label="Scrobbles" value={nf(d.total)} />
          <Stat label="Artists" value={nf(d.artists.length)} />
        </div>

        <Section title="Top 20 artists">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-5">
            {d.artists.slice(0, 20).map(([slug, n], i) => {
              const a = artistBySlug(slug);
                if (!a) return null;
              return (
                <Link key={slug} to="/artist/$slug" params={{ slug }} search={{ range }} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                    <img src={a.portrait} alt={a.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-card text-xs font-medium text-primary">{i + 1}</span>
                  </div>
                  <p className="mt-2 truncate font-medium">{a.name}</p>
                  <p className="text-sm text-muted-foreground">{nf(n)} scrobbles</p>
                </Link>
              );
            })}
          </div>
          {d.artists.length === 0 && <Empty />}
        </Section>

        <div>
          <Section title="Top 10 songs" aside={<RangeFilter value={range} onChange={(r) => navigate({ search: { range: r } })} />}>
            <ol className="divide-y divide-border">
              {d.songs.map(([k, n], i) => {
                const [slug, track] = k.split("|") as [string, string];
                const a = artistBySlug(slug);
                if (!a) return null;
                return (
                  <li key={k} className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-secondary">
                    <span className="w-5 text-right text-sm text-muted-foreground">{i + 1}</span>
                    <img src={songCover(slug, track)} alt="" loading="lazy" className="h-10 w-10 rounded object-cover" />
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
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
              {d.albums.map(([k, n]) => {
                const [slug, album] = k.split("|") as [string, string];
                return (
                  <div key={k} className="min-w-0">
                    <img src={albumCover(slug, album)} alt={album} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
                    <div className="mt-2 min-w-0">
                      <p className="truncate text-sm font-medium">{album}</p>
                      <p className="truncate text-xs text-muted-foreground">{artistBySlug(slug)?.name}</p>
                      <p className="mt-1 text-xs font-medium text-primary">played {nf(n)}×</p>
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

        <Section title="Genres">
          <div className="space-y-2">
            {d.genres.map(([g, n]) => (
              <div key={g} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0">{g}</span>
                <div className="h-2 flex-1 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(n / maxGenre) * 100}%` }} /></div>
                <span className="w-12 text-right tabular-nums text-muted-foreground">{nf(n)}</span>
              </div>
            ))}
          </div>
        </Section>
        <p className="text-xs text-muted-foreground">{ARTISTS.length} artists in library · sample data</p>
      </main>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5 sm:p-6">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="font-display text-4xl tabular-nums text-primary sm:text-5xl">{value}</p>
    </div>
  );
}
function Empty() { return <p className="text-sm text-muted-foreground">No plays in this period.</p>; }
