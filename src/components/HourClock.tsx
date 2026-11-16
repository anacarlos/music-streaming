import { useEffect, useRef, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const DESCRIPTIONS = [
  "Ouvintes noturnos e playlists de final de noite.", "A audição abranda durante a madrugada.", "Menos atividade durante o período de descanso.",
  "Um dos períodos mais calmos.", "A audição mantém-se reduzida.", "Início gradual das rotinas matinais.", "A música começa a acompanhar o despertar.",
  "Mais audição nas deslocações matinais.", "A música acompanha o caminho para o trabalho e estudo.", "Cresce a audição durante a manhã.",
  "Música de fundo nas atividades do dia.", "Ligeira pausa antes do almoço.", "A música acompanha a pausa para almoço.", "Atividade no intervalo do meio-dia.",
  "Regresso à rotina da tarde.", "Audição estável durante as tarefas.", "A atividade volta a aumentar.", "Início do fim de tarde.",
  "Deslocações de regresso a casa.", "Música no início da noite.", "Tempo livre ao início da noite.", "A audição começa a diminuir.",
  "Atividade reduzida antes de dormir.", "Playlists para terminar o dia.",
];
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Interactive two-lap 24h clock (00–12h, 12–24h): drag the hand, use the slider,
 * step or auto-play; the stats and area chart follow the selected UTC hour.
 */
export function HourActivity({ buckets }: { buckets: number[] }) {
  const max = Math.max(1, ...buckets);
  const total = buckets.reduce((a, b) => a + b, 0);
  const [hour, setHour] = useState(0);
  const [playing, setPlaying] = useState(false);
  const hourRef = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const set = (h: number) => { const v = Math.max(0, Math.min(23, h)); hourRef.current = v; setHour(v); };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      if (hourRef.current >= 23) { setPlaying(false); return; }
      set(hourRef.current + 1);
    }, 650);
    return () => clearInterval(t);
  }, [playing]);

  // Native listeners: delegated React pointer props did not fire on this SSR subtree.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let drag = false, last = 0, cont = 0;
    const angle = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      return ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360; // 0 = top
    };
    const down = (e: PointerEvent) => {
      drag = true; setPlaying(false);
      try { svg.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      const a = angle(e);
      const lap = hourRef.current >= 12 ? 1 : 0;
      cont = lap * 360 + a; last = a;
      set(Math.round(cont / 30) % 24);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const a = angle(e);
      let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360;
      last = a; cont = Math.max(0, Math.min(690, cont + d));
      set(Math.round(cont / 30));
    };
    const up = () => { drag = false; };
    svg.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      svg.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const v = buckets[hour] ?? 0;
  const intensity = Math.round((v / max) * 100);
  const level = intensity >= 75 ? "Alta" : intensity >= 40 ? "Moderada" : "Baixa";
  const prev = hour > 0 ? (buckets[hour - 1] ?? 0) : null;
  const diff = prev === null ? null : v - prev;
  const share = total ? Math.round((v / total) * 1000) / 10 : 0;

  // Clock geometry
  const S = 300, c = S / 2, R = 120;
  const handA = (((hour % 12) * 30 - 90) * Math.PI) / 180;
  const hx = round(c + Math.cos(handA) * (R - 22)), hy = round(c + Math.sin(handA) * (R - 22));

  // Chart geometry
  const W = 520, H = 220, L = 34, B = 24, T = 10;
  const px = (h: number) => round(L + (h / 23) * (W - L - 8));
  const py = (n: number) => round(T + (1 - n / max) * (H - T - B));
  const line = (to: number) => buckets.slice(0, to + 1).map((n, h) => `${h ? "L" : "M"}${px(h)},${py(n)}`).join(" ");
  const full = line(23), active = line(hour);
  const area = `${active} L${px(hour)},${H - B} L${px(0)},${H - B} Z`;

  const btn = "rounded-xl border border-border bg-secondary/60 px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary";
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col items-center gap-3">
        <svg ref={svgRef} viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[280px] rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-grab touch-none select-none active:cursor-grabbing"
          role="slider" aria-label="Hora do dia" aria-valuemin={0} aria-valuemax={23} aria-valuenow={hour} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") set(hour + 1); if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(hour - 1); }}>
          <circle cx={c} cy={c} r={R + 14} className="fill-card stroke-border" strokeWidth={2} />
          {Array.from({ length: 12 }, (_, p) => {
            const a = ((p * 30 - 90) * Math.PI) / 180, q = p % 3 === 0;
            const n = hour >= 12 ? p + 12 : p;
            return (
              <g key={p}>
                <line x1={round(c + Math.cos(a) * (q ? R - 10 : R - 4))} y1={round(c + Math.sin(a) * (q ? R - 10 : R - 4))} x2={round(c + Math.cos(a) * R)} y2={round(c + Math.sin(a) * R)}
                  strokeWidth={q ? 3.5 : 1.5} strokeLinecap="round" className={q ? "stroke-foreground" : "stroke-muted-foreground"} />
                <text x={round(c + Math.cos(a) * (R - 26))} y={round(c + Math.sin(a) * (R - 26))} textAnchor="middle" dominantBaseline="middle"
                  className={q ? "fill-foreground text-[15px] font-bold" : "fill-muted-foreground text-[11px]"}>{n}</text>
              </g>
            );
          })}
          <text x={c} y={c + 40} textAnchor="middle" className="fill-muted-foreground text-[8px] uppercase tracking-[0.25em]">um dia · 24 horas</text>
          <line x1={c} y1={c} x2={hx} y2={hy} strokeWidth={6} strokeLinecap="round" className="stroke-primary" />
          <circle cx={c} cy={c} r={9} className="fill-primary" />
          <circle cx={hx} cy={hy} r={9} className="fill-primary stroke-background" strokeWidth={3} />
        </svg>
        <div className="text-center">
          <strong className="block font-display text-4xl">{pad(hour)}:00</strong>
          <span className="text-xs text-muted-foreground">{hour < 12 ? "1.ª volta · 00h–12h" : "2.ª volta · 12h–24h"} · UTC</span>
        </div>
        <input type="range" min={0} max={23} value={hour} onChange={(e) => { setPlaying(false); set(Number(e.target.value)); }}
          aria-label="Selecionar hora" className="w-full max-w-xs accent-[var(--color-primary)]" />
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={btn} onClick={() => { setPlaying(false); set(0); }}>1.ª volta · 00–12h</button>
          <button type="button" className={btn} onClick={() => { setPlaying(false); set(12); }}>2.ª volta · 12–24h</button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={btn} onClick={() => { setPlaying(false); set(hour - 1); }}>← Anterior</button>
          <button type="button" className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
            onClick={() => { if (!playing && hourRef.current >= 23) set(0); setPlaying((p) => !p); }}>{playing ? "❚❚ Pausar" : "▶ Reproduzir"}</button>
          <button type="button" className={btn} onClick={() => { setPlaying(false); set(hour + 1); }}>Seguinte →</button>
        </div>
      </div>
      <div className="min-w-0">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-border bg-card/60 p-3">
            <small className="text-xs text-muted-foreground">Intensidade de audição</small>
            <strong className="block font-display text-2xl">{intensity}%</strong>
            <em className="text-xs not-italic text-primary">{level} · {v} scrobbles</em>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-3">
            <small className="text-xs text-muted-foreground">Vs. hora anterior</small>
            <strong className="block font-display text-2xl">{diff === null ? "—" : `${diff > 0 ? "+" : ""}${diff}`}</strong>
            <em className="text-xs not-italic text-primary">{diff === null ? "Primeira hora" : `${share}% do dia`}</em>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Gráfico de scrobbles ao longo das horas">
          {[0, 0.5, 1].map((f) => <line key={f} x1={L} x2={W - 8} y1={py(max * f)} y2={py(max * f)} strokeDasharray="4 6" className="stroke-border" />)}
          {[0, 0.5, 1].map((f) => <text key={f} x={L - 6} y={py(max * f)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-[10px]">{Math.round(max * f)}</text>)}
          <path d={full} fill="none" strokeWidth={2} className="stroke-muted-foreground/40" />
          <path d={area} className="fill-primary/20" />
          <path d={active} fill="none" strokeWidth={3.5} strokeLinejoin="round" className="stroke-primary" />
          <line x1={px(hour)} x2={px(hour)} y1={T} y2={H - B} strokeDasharray="4 5" className="stroke-foreground/50" />
          <circle cx={px(hour)} cy={py(v)} r={11} className="fill-primary/25" />
          <circle cx={px(hour)} cy={py(v)} r={5} className="fill-primary stroke-background" strokeWidth={2} />
          {[0, 6, 12, 18, 23].map((h) => <text key={h} x={px(h)} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{pad(h)}h</text>)}
        </svg>
        <p className="mt-2 min-h-12 border-l-[3px] border-primary py-1 pl-3 text-sm" aria-live="polite">
          <span className="font-semibold">{pad(hour)}h</span> — {DESCRIPTIONS[hour]}
        </p>
      </div>
    </div>
  );
}
