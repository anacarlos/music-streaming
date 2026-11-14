import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Header, RangeFilter, Section } from "@/components/Shell";
import { HourBars, HourClock } from "@/components/HourClock";
import { ARTISTS, artistBySlug, albumCover, dashboardSongs, songCover, countBy, hourBuckets, inRange, isRange, nf, type Range } from "@/lib/music";
import { genreLabel } from "@/lib/music-labels";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { range?: Range } => (isRange(s["range"]) ? { range: s["range"] } : {}),
  head: () => ({
    meta: [
      { title: "Painel — scrobble." },
      { name: "description", content: "O teu histórico musical: artistas, músicas e álbuns mais ouvidos, atividade por hora e géneros." },
      { property: "og:title", content: "Painel — scrobble." },
      { property: "og:description", content: "O teu histórico musical: artistas, músicas e álbuns mais ouvidos, atividade por hora e géneros." },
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
      genres: countBy(list, (s) => artistBySlug(s.artist)?.genre ?? "Desconhecido"),
    };
  }, [range]);
  const maxGenre = d.genres[0]?.[1] ?? 1;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="listening-intro on-gradient flex flex-col gap-4 py-12 sm:py-16 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary">Visão geral</p>
            <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">O teu histórico musical</h1>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Stat tone="pink" label="Reproduções" value={nf(d.total)} />
          <Stat tone="mint" label="Artistas" value={nf(d.artists.length)} />
        </div>

        <Section title="20 artistas mais ouvidos">
          <ol className="space-y-2">
            {d.artists.slice(0, 20).map(([slug, n], i) => {
              const a = artistBySlug(slug);
                if (!a) return null;
              return (
                <li key={slug}>
                  <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="flex items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-secondary">
                    <span className="w-5 shrink-0 text-right text-sm text-muted-foreground">{i + 1}</span>
                    <img src={a.portrait} alt={a.name} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="leading-snug">{a.name}</p>
                      <p className="text-sm text-muted-foreground">{genreLabel(a.genre)}</p>
                    </div>
                    <span className="shrink-0 text-sm tabular-nums" aria-label={`${nf(n)} reproduções`}>{nf(n)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          {d.artists.length === 0 && <Empty />}
        </Section>

        <div>
          <Section title="10 músicas mais ouvidas" aside={<RangeFilter value={range} onChange={(r) => navigate({ search: { range: r }, replace: true, resetScroll: false })} />}>
            <ol className="space-y-2">
              {d.songs.map(([k, n], i) => {
                const [slug, track] = k.split("|") as [string, string];
                const a = artistBySlug(slug);
                if (!a) return null;
                return (
                  <li key={k} className="flex items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-secondary">
                    <span className="w-5 text-right text-sm text-muted-foreground">{i + 1}</span>
                    <img src={songCover(slug, track)} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                       <p className="leading-snug">{track}</p>
                      <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="text-sm text-muted-foreground hover:text-primary">{a.name}</Link>
                    </div>
                    <span className="text-sm tabular-nums">{nf(n)}</span>
                  </li>
                );
              })}
            </ol>
            {d.songs.length === 0 && <Empty />}
          </Section>

          <Section title="8 álbuns mais ouvidos">
            <ol className="space-y-2">
              {d.albums.map(([k, n], i) => {
                const [slug, album] = k.split("|") as [string, string];
                return (
                  <li key={k} className="flex items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-secondary">
                    <span className="w-5 shrink-0 text-right text-sm text-muted-foreground">{i + 1}</span>
                    <img src={albumCover(slug, album)} alt={album} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                       <p className="leading-snug">{album}</p>
                      <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="text-sm text-muted-foreground hover:text-primary">{artistBySlug(slug)?.name}</Link>
                    </div>
                    <span className="shrink-0 text-sm tabular-nums" aria-label={`Reproduzido ${nf(n)} vezes`}>{nf(n)}×</span>
                  </li>
                );
              })}
            </ol>
            {d.albums.length === 0 && <Empty />}
          </Section>
        </div>

        <Section title="Atividade ao longo de 24 horas">
          <div className="grid items-center gap-8 sm:grid-cols-[260px_1fr]">
            <HourClock buckets={d.hours} />
            <HourBars buckets={d.hours} />
          </div>
        </Section>

        <Section title="Géneros">
          <div className="space-y-2">
            {d.genres.map(([g, n]) => (
              <div key={g} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0">{genreLabel(g)}</span>
                <div className="h-2 flex-1 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(n / maxGenre) * 100}%` }} /></div>
                <span className="w-12 text-right tabular-nums text-muted-foreground">{nf(n)}</span>
              </div>
            ))}
          </div>
        </Section>
        <p className="text-xs text-muted-foreground">{ARTISTS.length} artistas na biblioteca · dados de exemplo</p>
      </main>
    </div>
  );
}

export function Stat({ label, value, tone = "pink" }: { label: string; value: string; tone?: "pink" | "mint" }) {
  return (
    <div className={`listening-stat glass-panel border-t-4 p-5 sm:p-7 ${tone === "pink" ? "border-t-primary" : "border-t-chart-2"}`}>
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-3 font-display text-4xl font-semibold tabular-nums text-foreground sm:text-5xl">{value}</p>
    </div>
  );
}
function Empty() { return <p className="text-sm text-muted-foreground">Nenhuma reprodução neste período.</p>; }
