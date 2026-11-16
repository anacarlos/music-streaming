import { useEffect, useRef, useState } from "react";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Interactive 24-hour clock: drag to spin the dial, click an hour to see it in the bar chart.
 * All state is client-side interaction, so SSR renders the dial at rotation 0.
 */
export function HourActivity({ buckets, size = 260 }: { buckets: number[]; size?: number }) {
  const max = Math.max(1, ...buckets);
  const peak = buckets.indexOf(max);
  const c = size / 2, inner = size * 0.22, outer = size * 0.46;
  const [rotation, setRotation] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const rotationRef = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);

  // Round coordinates: server and browser trig differ by 1 ulp, and a mismatched
  // attribute makes React leave the SSR subtree unhydrated (no event handlers).
  const round = (n: number) => Math.round(n * 100) / 100;
  const pt = (h: number, rad: number) => {
    const a = ((h / 24) * 360 - 90 + rotation) * (Math.PI / 180);
    return [round(c + Math.cos(a) * rad), round(c + Math.sin(a) * rad)] as const;
  };

  // Native listeners: delegated React pointer props do not fire on this SSR subtree.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.dataset.clockReady = "1";
    let drag: { startAngle: number; startRotation: number; moved: boolean } | null = null;
    const pointerAngle = (e: PointerEvent) => {
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * size - c;
      const y = ((e.clientY - rect.top) / rect.height) * size - c;
      return (Math.atan2(y, x) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      svg.dataset.lastDown = `${e.clientX},${e.clientY}`;
      try { svg.setPointerCapture?.(e.pointerId); } catch { /* no active pointer with this id */ }
      drag = { startAngle: pointerAngle(e), startRotation: rotationRef.current, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const delta = pointerAngle(e) - drag.startAngle;
      if (Math.abs(delta) > 3) drag.moved = true;
      rotationRef.current = drag.startRotation + delta;
      setRotation(rotationRef.current);
    };
    const up = (e: PointerEvent) => {
      svg.dataset.lastUp = drag ? (drag.moved ? "moved" : "click") : "nodrag";
      const d = drag;
      drag = null;
      if (!d || d.moved) return;
      // Plain click: pick the nearest hour from the pointer angle, undoing the dial rotation.
      setSelected(mod(Math.round((pointerAngle(e) + 90 - rotationRef.current) / 15), 24));
    };
    const cancel = () => { drag = null; };
    svg.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      svg.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [size, c]);

  const shown = selected ?? peak;
  const shownCount = buckets[shown] ?? 0;

  return (
    <div className="grid items-center gap-8 sm:grid-cols-[260px_minmax(0,1fr)]">
      <div className="flex flex-col items-center gap-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[260px] cursor-grab touch-none select-none active:cursor-grabbing"
          role="img"
          aria-label={`Relógio de 24 horas. Hora com mais reproduções: ${peak}:00 UTC. ${selected !== null ? `Hora selecionada: ${selected}:00 UTC com ${shownCount} reproduções.` : ""}`}
        >
          <circle cx={c} cy={c} r={outer} className="fill-none stroke-border" />
          <circle cx={c} cy={c} r={inner} className="fill-none stroke-border" />
          {buckets.map((v, h) => {
            const [x1, y1] = pt(h, inner + 2);
            const [x2, y2] = pt(h, inner + 2 + (outer - inner - 2) * (v / max));
            const cls = h === selected ? "stroke-foreground" : h === peak ? "stroke-primary" : "stroke-muted-foreground/40";
            return <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={size / 48} strokeLinecap="round" className={cls}><title>{`${h}:00 UTC — ${v} reproduções`}</title></line>;
          })}
          {[0, 6, 12, 18].map((h) => { const [x, y] = pt(h, outer + 10); return <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-[9px]">{h}</text>; })}
          <text x={c} y={c - 6} textAnchor="middle" className="fill-foreground font-display text-[22px]">{String(shown).padStart(2, "0")}:00</text>
          <text x={c} y={c + 12} textAnchor="middle" className="fill-muted-foreground text-[8px] uppercase tracking-widest">{selected !== null ? `${shownCount} reproduções` : "pico · UTC"}</text>
        </svg>
        <p className="text-center text-xs text-muted-foreground">Arrasta para rodar o relógio e toca numa hora para a ver no gráfico.</p>
      </div>
      <div>
        <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">
          {selected !== null ? <><span className="font-medium text-foreground">{String(selected).padStart(2, "0")}:00 UTC</span> — {shownCount} reproduções</> : "Toca numa hora do relógio para veres o detalhe aqui."}
        </p>
        <div className="flex h-32 items-end gap-[3px]">
          {buckets.map((v, h) => (
            <div key={h} title={`${h}:00 UTC — ${v} reproduções`} className={`flex-1 rounded-t-sm ${h === selected ? "bg-foreground" : h === peak ? "bg-primary" : "bg-muted-foreground/25"}`} style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
      </div>
    </div>
  );
}
