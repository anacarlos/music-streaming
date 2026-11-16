import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Header, RangeFilter, Section, SideNav } from "@/components/Shell";
import { HourActivity } from "@/components/HourClock";
import { ARTISTS, artistBySlug, albumCover, dashboardSongRows, songCover, countBy, hourBuckets, inRange, isRange, nf, yearSummaries, HISTORY_YEARS, type Range } from "@/lib/music";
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
      artists,
      songs: dashboardSongRows(list),
      albums: countBy(list, (s) => `${s.artist}|${s.album}`).slice(0, 8),
      hours: hourBuckets(list),
      genres: countBy(list, (s) => artistBySlug(s.artist)?.genre ?? "Desconhecido"),
    };
  }, [range]);
  const maxGenre = d.genres[0]?.[1] ?? 1;
  const heroArtists = d.artists.slice(0, 4).map(([slug]) => artistBySlug(slug));
  const years = useMemo(() => yearSummaries(), []);
  // The year that stuck the most: highest retention among years already settled (not the recent ones still arriving).
  const featured = years.filter((y) => !y.recent).sort((a, b) => b.still / b.discovered - a.still / a.discovered)[0];
  const restYears = years.filter((y) => y !== featured);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)]">
          <SideNav />

          <div className="min-w-0">
            <section id="topo" className="hero-panel on-gradient mt-6 scroll-mt-28 p-6 sm:p-10">
              <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Painel de escutas</p>
                  <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Feito para si</h1>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                    Um registo do que ouves: artistas, músicas e álbuns mais ouvidos, a atividade ao longo do dia e os teus géneros.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {d.genres.slice(0, 3).map(([g]) => (
                      <span key={g} className="rounded-full border border-foreground/25 bg-foreground/15 px-3 py-1 text-xs text-foreground backdrop-blur">{genreLabel(g)}</span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href="#musicas" className="hero-btn rounded-full px-5 py-2.5 text-sm font-medium transition-colors">Ver músicas</a>
                    <a href="#albums" className="hero-btn-ghost rounded-full px-5 py-2.5 text-sm font-medium transition-colors">Ver álbuns</a>
                  </div>
                </div>
                <div className="grid shrink-0 grid-cols-2 gap-2 sm:w-[228px]">
                  {heroArtists.map((a) => a && (
                    <Link key={a.slug} to="/artist/$slug" params={{ slug: a.slug }} search={{ range }} className="group">
                      <img src={a.portrait} alt={a.name} loading="lazy" className="aspect-square w-full rounded-lg object-cover transition-transform group-hover:scale-105" />
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            <Section id="musicas" title="Top 10 Músicas" aside={<RangeFilter value={range} onChange={(r) => navigate({ search: { range: r }, replace: true, resetScroll: false })} />}>
              <div className="mb-2 hidden grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 px-3 text-xs uppercase tracking-widest text-muted-foreground sm:grid">
                <span>#</span><span>Nome</span><span>Álbum</span><span className="text-right">Scrobbles</span>
              </div>
              <ol className="space-y-1">
                {d.songs.map(([k, n], i) => {
                  const [slug, track] = k.split("|") as [string, string];
                  const a = artistBySlug(slug);
                  if (!a) return null;
                  return (
                    <li key={k} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-2 py-2.5 text-xs sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] sm:px-3 lg:text-sm">
                      <span>{i + 1}</span>
                      <span className="flex min-w-0 items-center gap-2">
                        <img src={songCover(slug, track)} alt="" loading="lazy" className="h-8 w-8 shrink-0 rounded object-cover lg:h-10 lg:w-10" />
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug">{track}</span>
                          <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="block text-xs text-muted-foreground hover:text-primary">{a.name}</Link>
                        </span>
                      </span>
                      <span className="hidden min-w-0 leading-snug text-muted-foreground sm:block">{a.albums.find((al) => al.tracks.includes(track))?.title ?? "—"}</span>
                      <span className="text-right tabular-nums">{nf(n)}</span>
                    </li>
                  );
                })}
              </ol>
              {d.songs.length === 0 && <Empty />}
            </Section>

            <Section id="albums" title="Top 8 Álbuns" aside={<RangeFilter value={range} onChange={(r) => navigate({ search: { range: r }, replace: true, resetScroll: false })} />}>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {d.albums.map(([k, n]) => {
                  const [slug, album] = k.split("|") as [string, string];
                  const a = artistBySlug(slug);
                  return (
                    <li key={k}>
                      <Link to="/artist/$slug" params={{ slug }} search={{ range }} className="group block">
                        <img src={albumCover(slug, album)} alt={album} loading="lazy" className="aspect-square w-full rounded-lg object-cover transition-transform group-hover:scale-105" />
                        <p className="mt-2 text-sm font-medium leading-snug">{album}</p>
                        <p className="text-xs text-muted-foreground">{a?.name}</p>
                        <p className="mt-1 text-xs tabular-nums text-muted-foreground">{nf(n)} reproduções</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {d.albums.length === 0 && <Empty />}
            </Section>

            <Section id="artistas" title="Top 20 Artistas" aside={<RangeFilter value={range} onChange={(r) => navigate({ search: { range: r }, replace: true, resetScroll: false })} />}>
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

            <Section id="anos" title="O que ficou de cada ano" aside={<span className="text-xs text-muted-foreground">desde {HISTORY_YEARS[0]}</span>}>
              <p className="mb-5 max-w-prose text-sm leading-relaxed text-muted-foreground">
                Cada ano apresentou-te gente nova. Alguns ainda tocam hoje, outros ficaram num tempo. Toca num ano para rever quem te acompanhou.
              </p>
              {featured && (
                <Link to="/ano/$year" params={{ year: String(featured.year) }} className="group mb-3 flex flex-col gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-primary">O ano que mais ficou contigo</p>
                    <p className="mt-1 font-display text-3xl font-bold">{featured.year}</p>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                      Conheceste {featured.discovered} artistas nesse ano. {featured.still} continuam a tocar contigo.
                    </p>
                    <p className="mt-2 text-xs leading-snug text-muted-foreground">{featured.top.map((t) => artistBySlug(t.slug)?.name).filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className="flex shrink-0 -space-x-3">
                    {featured.top.map((t) => {
                      const a = artistBySlug(t.slug);
                      return a && <img key={t.slug} src={a.portrait} alt={a.name} loading="lazy" className="h-14 w-14 rounded-full border-2 border-card object-cover transition-transform group-hover:scale-105" />;
                    })}
                  </div>
                </Link>
              )}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {restYears.map((y) => {
                  const pct = y.discovered ? Math.round((y.still / y.discovered) * 100) : 0;
                  return (
                    <Link key={y.year} to="/ano/$year" params={{ year: String(y.year) }} className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-2xl font-bold">{y.year}</span>
                        <span className={`text-sm tabular-nums ${y.recent ? "text-retention-recent" : "text-primary"}`}>{pct}%</span>
                      </div>
                      <div className="mt-3 flex -space-x-2">
                        {y.top.map((t) => {
                          const a = artistBySlug(t.slug);
                          return a && <img key={t.slug} src={a.portrait} alt={a.name} loading="lazy" className="h-9 w-9 rounded-full border-2 border-card object-cover" />;
                        })}
                      </div>
                      <p className="mt-3 text-xs leading-snug text-muted-foreground">{y.discovered} novos · {y.still} continuam nos teus ouvidos</p>
                      <div className="mt-2 h-1.5 rounded-full bg-muted"><div className={`h-1.5 rounded-full ${y.recent ? "bg-retention-recent" : "bg-primary"}`} style={{ width: `${pct}%` }} /></div>
                    </Link>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">A barra mostra quantos dos artistas que conheceste nesse ano ainda ouves. Os anos mais recentes aparecem a azul: ainda estão a entrar na tua vida.</p>
            </Section>

            <Section id="atividade" title="Atividade ao longo de 24 horas">
              <HourActivity buckets={d.hours} />
            </Section>

            <Section id="generos" title="Musical Genres">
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
          </div>
        </div>
      </main>
    </div>
  );
}

function Empty() { return <p className="text-sm text-muted-foreground">Nenhuma reprodução neste período.</p>; }
