import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header, Section } from "@/components/Shell";
import { NotFoundPage } from "@/components/NotFoundPage";
import { fmtMonth, HISTORY_YEARS, nf, yearDetail } from "@/lib/music";

export const Route = createFileRoute("/ano/$year")({
  loader: ({ params }) => {
    const d = yearDetail(Number(params.year));
    if (!d) throw notFound();
    return { year: d.year, discovered: d.stats.length, still: d.still.length };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `O teu ${loaderData.year} — scrobble.` : "Ano não encontrado — scrobble.";
    const desc = loaderData
      ? `Conheceste ${loaderData.discovered} artistas em ${loaderData.year} e ${loaderData.still} continuam nos teus ouvidos.`
      : "Não foi possível encontrar este ano.";
    return { meta: [{ title: t }, { name: "description", content: desc }, { property: "og:title", content: t }, { property: "og:description", content: desc }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
  },
  component: YearPage,
  notFoundComponent: NotFoundPage,
  errorComponent: () => <NotFoundPage />,
});

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-foreground/25 bg-foreground/15 p-4 backdrop-blur">
      <p className="font-display text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-xs leading-snug text-muted-foreground">{label}</p>
    </div>
  );
}

function YearPage() {
  const { year: yearParam } = Route.useParams();
  const d = yearDetail(Number(yearParam));
  if (!d) return <NotFoundPage />;
  const maxPct = Math.max(...d.curve.map((c) => c.pct), 0.01);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <section className="hero-panel on-gradient mt-6 p-6 sm:p-10">
          <nav aria-label="Anos" className="flex flex-wrap gap-2">
            {HISTORY_YEARS.map((y) => (
              <Link
                key={y}
                to="/ano/$year"
                params={{ year: String(y) }}
                aria-current={y === d.year ? "page" : undefined}
                className={y === d.year
                  ? "hero-btn rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
                  : "hero-btn-ghost rounded-full px-4 py-1.5 text-sm font-medium transition-colors"}
              >
                {y}
              </Link>
            ))}
          </nav>
          <h1 className="mt-6 font-display text-5xl font-bold sm:text-7xl">{d.year}</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Conheceste {d.stats.length} artistas nesse ano e {d.still.length} continuam nos teus ouvidos.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <HeroStat label="Artistas que conheceste" value={nf(d.stats.length)} />
            <HeroStat label="Ainda nos teus ouvidos" value={nf(d.still.length)} />
            <HeroStat label="Músicas ouvidas nesse ano" value={nf(d.yearPlays)} />
            <HeroStat label="Do ano foi para caras novas" value={`${Math.round(d.newShare * 100)}%`} />
          </div>
        </section>

        <Section title="Como este ano te acompanhou">
          <div className="flex items-end gap-3 sm:gap-8">
            {d.curve.map((c) => (
              <div key={c.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <span className="text-sm tabular-nums text-primary">{Math.round(c.pct * 100)}%</span>
                <div className="flex h-40 w-full items-end rounded-md bg-muted/60">
                  <div className="w-full rounded-md bg-primary" style={{ height: `${(c.pct / maxPct) * 100}%` }} />
                </div>
                <span className="text-center text-xs leading-snug text-muted-foreground">{c.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Dos artistas que conheceste em {d.year}, quantos ainda tocavam em cada momento.</p>
        </Section>

        <Section title="Ainda nos teus ouvidos" aside={<span className="text-xs text-muted-foreground">{d.still.length} de {d.stats.length}</span>}>
          <ol className="space-y-1">
            {d.still.map((s, i) => (
              <li key={s.artist.slug}>
                <Link to="/artist/$slug" params={{ slug: s.artist.slug }} search={{}} className="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-secondary">
                  <span>{i + 1}</span>
                  <img src={s.artist.portrait} alt={s.artist.name} loading="lazy" className="h-10 w-10 shrink-0 rounded object-cover" />
                  <span className="min-w-0 flex-1 leading-snug">{s.artist.name}</span>
                  <span className="shrink-0 text-right text-xs tabular-nums text-muted-foreground sm:text-sm">{nf(s.plays)} vezes desde {d.year}</span>
                </Link>
              </li>
            ))}
          </ol>
          {d.still.length === 0 && <p className="text-sm text-muted-foreground">Nenhum artista desse ano continua em rotação.</p>}
        </Section>

        <Section title="Há algum tempo que não os ouves">
          <ul className="grid gap-2 sm:grid-cols-2">
            {d.faded.map((s) => (
              <li key={s.artist.slug}>
                <Link to="/artist/$slug" params={{ slug: s.artist.slug }} search={{}} className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2.5 transition-colors hover:border-primary">
                  <img src={s.artist.portrait} alt={s.artist.name} loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug">{s.artist.name}</span>
                    <span className="block text-xs text-muted-foreground">a última vez foi em {fmtMonth(s.last)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {d.faded.length === 0 && <p className="text-sm text-muted-foreground">Todos os artistas desse ano ainda tocam contigo.</p>}
          <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
            Um artista conta como «ainda nos teus ouvidos» quando tem pelo menos uma reprodução nos últimos 12 meses.
          </p>
        </Section>
      </main>
    </div>
  );
}
