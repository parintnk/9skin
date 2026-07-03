"use client";

import { useRef, useState } from "react";

// Monotone cubic (Fritsch–Carlson) — smooth curve that never overshoots below data.
function monotonePath(pts: { x: number; y: number }[]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M ${pts[0].x} ${pts[0].y}`;
  const dx: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1].x - pts[i].x; m[i] = (pts[i + 1].y - pts[i].y) / dx[i]; }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; }
    else { const a = t[i] / m[i], b = t[i + 1] / m[i], h = Math.hypot(a, b); if (h > 3) { const s = 3 / h; t[i] = s * a * m[i]; t[i + 1] = s * b * m[i]; } }
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const x1 = pts[i].x + dx[i] / 3, y1 = pts[i].y + t[i] * dx[i] / 3;
    const x2 = pts[i + 1].x - dx[i] / 3, y2 = pts[i + 1].y - t[i + 1] * dx[i] / 3;
    d += ` C ${x1.toFixed(1)} ${y1.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

export type Series = { name: string; color: string; vals: number[] };

export default function ClickChart({
  days, total, series, accent,
}: {
  days: string[];
  total: number[];
  series: Series[];
  accent: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const W = 760, H = 280, PL = 40, PR = 16, PT = 18, PB = 28;
  const x0 = PL, x1 = W - PR, y0 = PT, y1 = H - PB;
  const n = days.length;
  const maxY = Math.max(1, ...total);
  const X = (i: number) => (n <= 1 ? (x0 + x1) / 2 : x0 + (i / (n - 1)) * (x1 - x0));
  const Y = (v: number) => y1 - (v / maxY) * (y1 - y0);
  const smooth = (vals: number[]) => monotonePath(vals.map((v, i) => ({ x: X(i), y: Y(v) })));
  const showDots = n <= 31;
  const gridYs = [0, Math.round(maxY / 2), maxY];
  const xTicks = n <= 1 ? [0] : [0, Math.floor((n - 1) / 2), n - 1];
  const shortDay = (d: string) => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`;

  const onMove = (e: React.MouseEvent) => {
    const svg = svgRef.current;
    if (!svg || n === 0) return;
    const rect = svg.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const idx = Math.min(n - 1, Math.max(0, Math.round(px * (n - 1))));
    setHover(idx);
  };

  const hoverRows = hover == null ? [] : series
    .map(s => ({ name: s.name, color: s.color, v: s.vals[hover] }))
    .filter(r => r.v > 0)
    .sort((a, b) => b.v - a.v);
  const leftPct = hover == null ? 0 : (X(hover) / W) * 100;
  const flip = leftPct > 60;

  return (
    <div style={{ position: "relative" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Clicks over time"
        style={{ display: "block", touchAction: "none" }}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="totalFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={0.2} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>

        {gridYs.map((gy, i) => (
          <g key={i}>
            <line x1={x0} x2={x1} y1={Y(gy)} y2={Y(gy)} stroke="var(--a-border)" strokeWidth={1} strokeDasharray={i === 0 ? "0" : "3 4"} />
            <text x={x0 - 8} y={Y(gy) + 3} textAnchor="end" fontSize={10} fill="var(--a-text-muted)">{gy}</text>
          </g>
        ))}
        {xTicks.map(ti => (
          <text key={ti} x={X(ti)} y={H - 8} textAnchor={ti === 0 ? "start" : ti === n - 1 ? "end" : "middle"} fontSize={10} fill="var(--a-text-muted)">
            {shortDay(days[ti])}
          </text>
        ))}

        {/* hover guide */}
        {hover != null && (
          <line x1={X(hover)} x2={X(hover)} y1={y0} y2={y1} stroke="var(--a-border-strong)" strokeWidth={1} strokeDasharray="3 3" />
        )}

        {/* subtle per-button curves */}
        {series.map(s => (
          <path key={s.name} className="a-line" pathLength={1} d={smooth(s.vals)}
            fill="none" stroke={s.color} strokeWidth={1.5} strokeOpacity={0.5} strokeLinejoin="round" strokeLinecap="round" />
        ))}

        {/* total: gradient area + bold curve */}
        <path className="a-area" d={`${smooth(total)} L ${X(n - 1).toFixed(1)} ${y1} L ${X(0).toFixed(1)} ${y1} Z`} fill="url(#totalFill)" />
        <path className="a-line" pathLength={1} d={smooth(total)} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {/* resting dots */}
        {showDots && hover == null && total.map((v, i) => (
          <circle key={i} className="a-dot" cx={X(i)} cy={Y(v)} r={3} fill="var(--a-surface)" stroke={accent} strokeWidth={1.5} style={{ animationDelay: `${0.6 + i * 0.025}s` }} />
        ))}

        {/* highlighted markers at hover */}
        {hover != null && (
          <>
            {series.map(s => s.vals[hover] > 0 && (
              <circle key={s.name} cx={X(hover)} cy={Y(s.vals[hover])} r={3} fill={s.color} />
            ))}
            <circle cx={X(hover)} cy={Y(total[hover])} r={4.5} fill="var(--a-surface)" stroke={accent} strokeWidth={2} />
          </>
        )}
      </svg>

      {/* tooltip */}
      {hover != null && (
        <div
          style={{
            position: "absolute", top: 8, left: `${leftPct}%`,
            transform: `translateX(${flip ? "calc(-100% - 12px)" : "12px"})`,
            pointerEvents: "none", minWidth: 150, maxWidth: 220,
            background: "var(--a-surface)", border: "1px solid var(--a-border-strong)",
            borderRadius: 10, padding: "8px 10px", boxShadow: "0 6px 20px rgba(0,0,0,0.12)", zIndex: 5,
          }}
        >
          <div className="text-[11px] font-medium mb-1.5" style={{ color: "var(--a-text-muted)" }}>{days[hover]}</div>
          <div className="flex items-center justify-between gap-4 text-xs mb-1">
            <span className="flex items-center gap-1.5">
              <span style={{ width: 8, height: 8, borderRadius: 2, background: accent }} />Total
            </span>
            <span className="font-semibold tabular-nums">{total[hover]}</span>
          </div>
          {hoverRows.length === 0 ? (
            <div className="text-[11px]" style={{ color: "var(--a-text-muted)" }}>No clicks</div>
          ) : hoverRows.map(r => (
            <div key={r.name} className="flex items-center justify-between gap-4 text-xs" style={{ color: "var(--a-text-muted)" }}>
              <span className="flex items-center gap-1.5 truncate">
                <span style={{ width: 8, height: 8, borderRadius: 999, background: r.color, flexShrink: 0 }} />
                <span className="truncate">{r.name}</span>
              </span>
              <span className="tabular-nums">{r.v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
