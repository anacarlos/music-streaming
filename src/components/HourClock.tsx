import { useEffect, useState } from "react";

export function HourClock({ buckets, size = 260 }: { buckets: number[]; size?: number }) {
  const max = Math.max(1, ...buckets);
  const peak = buckets.indexOf(max);
  const c = size / 2, inner = size * 0.22, outer = size * 0.46;
  const pt = (h: number, rad: number) => {
    const a = ((h / 24) * 360 - 90) * (Math.PI / 180);
    return [c + Math.cos(a) * rad, c + Math.sin(a) * rad] as const;
  };

  // Live UTC hand: only starts after hydration so SSR stays stable.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const nowH = now ? now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600 : null;
  const hand = nowH === null ? null : { tip: pt(nowH, outer - 4), back: pt(nowH + 12, inner * 0.35) };
  const nowLabel = now ? `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}` : null;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[260px]" role="img" aria-label={`Hora com mais reproduções: ${peak}:00 UTC`}>
        <circle cx={c} cy={c} r={outer} className="fill-none stroke-border" />
        <circle cx={c} cy={c} r={inner} className="fill-none stroke-border" />
        {buckets.map((v, h) => {
          const [x1, y1] = pt(h, inner + 2);
          const [x2, y2] = pt(h, inner + 2 + (outer - inner - 2) * (v / max));
          return <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={size / 48} strokeLinecap="round" className={h === peak ? "stroke-primary" : "stroke-muted-foreground/40"}><title>{`${h}:00 UTC — ${v} reproduções`}</title></line>;
        })}
        {[0, 6, 12, 18].map((h) => { const [x, y] = pt(h, outer + 10); return <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-[9px]">{h}</text>; })}
        {hand && (
          <g>
            <line x1={hand.back[0]} y1={hand.back[1]} x2={hand.tip[0]} y2={hand.tip[1]} strokeWidth={size / 90} strokeLinecap="round" className="stroke-foreground">
              <title>{`Agora: ${nowLabel} UTC`}</title>
            </line>
            <circle cx={hand.tip[0]} cy={hand.tip[1]} r={size / 52} className="fill-foreground" />
          </g>
        )}
        <circle cx={c} cy={c} r={size / 40} className="fill-primary" />
        <text x={c} y={c - 6} textAnchor="middle" className="fill-foreground font-display text-[22px]">{nowLabel ?? `${String(peak).padStart(2, "0")}:00`}</text>
        <text x={c} y={c + 12} textAnchor="middle" className="fill-muted-foreground text-[8px] uppercase tracking-widest">{nowLabel ? "agora · UTC" : "pico · UTC"}</text>
      </svg>
    </div>
  );
}

export function HourBars({ buckets }: { buckets: number[] }) {
  const max = Math.max(1, ...buckets);
  const peak = buckets.indexOf(max);
  return (
    <div>
      <div className="flex h-32 items-end gap-[3px]">
        {buckets.map((v, h) => (
          <div key={h} title={`${h}:00 UTC — ${v} reproduções`} className={`flex-1 rounded-t-sm ${h === peak ? "bg-primary" : "bg-muted-foreground/25"}`} style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
    </div>
  );
}
