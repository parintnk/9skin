import Link from "next/link";
import type { IconType } from "react-icons";
import { LuMousePointerClick, LuUsers, LuAward, LuCalendar, LuTrendingUp, LuChartNoAxesColumn, LuArrowLeft } from "react-icons/lu";
import { SiLine, SiInstagram } from "react-icons/si";
import { createClient } from "@/lib/supabase/server";
import ClickChart from "./ClickChart";

export const dynamic = "force-dynamic";

// ponytail: fixed Asia/Taipei (+08) day boundaries — the brand is Taiwanese.
const TZ = "+08:00";
const ymd = (d: Date) => d.toISOString().slice(0, 10);

// Per-label display meta: friendly name + channel icon/colour.
type Meta = { name: string; place: string; Icon: IconType; channel: string; channelColor: string };
function metaFor(label: string): Meta {
  const place =
    label.endsWith(":fab") ? "浮動按鈕" :
    label.endsWith(":footer") ? "Footer" :
    label.endsWith(":nav") ? "浮動按鈕" :
    label.endsWith(":section10") ? "成效區" : label;
  if (label.startsWith("book_now"))
    return { name: `預約 · ${place}`, place, Icon: SiLine, channel: "LINE", channelColor: "#06C755" };
  if (label.startsWith("instagram"))
    return { name: `Instagram · ${place}`, place, Icon: SiInstagram, channel: "IG", channelColor: "#E1306C" };
  return { name: label, place, Icon: LuMousePointerClick, channel: "CTA", channelColor: "#4C6EF5" };
}

const PALETTE = ["#06C755", "#E1306C", "#4C6EF5", "#E8590C", "#12B886", "#7048E8"];
const ACCENT = "#A68A5B"; // brand gold — the "Total" line/area hero colour

type Count = { label: string; clicks: number; people: number };
type Daily = { day: string; label: string; clicks: number };

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const today = new Date();
  const defFrom = new Date(today);
  defFrom.setDate(defFrom.getDate() - 29);

  const from = sp.from || ymd(defFrom);
  const to = sp.to || ymd(today);

  const toExclusive = new Date(`${to}T00:00:00${TZ}`);
  toExclusive.setDate(toExclusive.getDate() + 1);
  const range = { from_ts: `${from}T00:00:00${TZ}`, to_ts: toExclusive.toISOString() };

  const supabase = await createClient();
  const [{ data: countData, error }, { data: dailyData }] = await Promise.all([
    supabase.rpc("click_counts", range),
    supabase.rpc("click_daily", range),
  ]);

  const rows = ((countData ?? []) as Count[]).map(r => ({ ...r, clicks: Number(r.clicks), people: Number(r.people) }));
  const daily = (dailyData ?? []) as Daily[];

  const totalClicks = rows.reduce((s, r) => s + r.clicks, 0);
  const totalPeople = rows.reduce((s, r) => s + r.people, 0);
  const maxBar = rows.reduce((m, r) => Math.max(m, r.clicks), 0) || 1;
  const top = rows[0] ? metaFor(rows[0].label) : null;

  const days: string[] = [];
  for (let d = new Date(`${from}T00:00:00Z`); ymd(d) <= to; d.setUTCDate(d.getUTCDate() + 1)) days.push(ymd(d));

  const colorOf = new Map(rows.map((r, i) => [r.label, PALETTE[i % PALETTE.length]]));
  const seriesMap = new Map<string, Map<string, number>>();
  for (const r of daily) {
    if (!seriesMap.has(r.label)) seriesMap.set(r.label, new Map());
    seriesMap.get(r.label)!.set(r.day, Number(r.clicks));
  }
  const totalByDay = days.map(day => daily.filter(r => r.day === day).reduce((s, r) => s + Number(r.clicks), 0));
  const avgPerDay = days.length ? totalClicks / days.length : 0;
  const chartSeries = rows.map(r => ({
    name: metaFor(r.label).name,
    color: colorOf.get(r.label)!,
    vals: days.map(day => seriesMap.get(r.label)?.get(day) ?? 0),
  }));

  const tiles = [
    { k: "TOTAL CLICKS", v: totalClicks.toLocaleString(), Icon: LuMousePointerClick, tint: "#4C6EF5" },
    { k: "PEOPLE", v: totalPeople.toLocaleString(), Icon: LuUsers, tint: "#12B886" },
    { k: "AVG / DAY", v: avgPerDay.toFixed(1), Icon: LuTrendingUp, tint: "#E8590C" },
    { k: "TOP BUTTON", v: top?.name ?? "—", Icon: LuAward, tint: "#A68A5B", small: true },
  ];

  return (
    <div>
      <header
        className="sticky top-0 z-10 border-b"
        style={{ background: "rgba(245,241,234,0.85)", backdropFilter: "blur(10px)", borderColor: "var(--a-border)" }}
      >
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <Link href="/admin" className="text-lg font-light tracking-[0.2em]">9SKIN</Link>
            <span className="text-[10px] tracking-[0.3em]" style={{ color: "var(--a-text-muted)" }}>ANALYTICS</span>
          </div>
          <Link href="/admin" className="a-btn a-btn-ghost text-xs inline-flex items-center gap-1.5"><LuArrowLeft size={13} /> Sections</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6 a-rise flex items-center gap-3">
          <span className="inline-flex items-center justify-center rounded-xl" style={{ width: 40, height: 40, background: ACCENT, color: "#fff" }}>
            <LuChartNoAxesColumn size={20} />
          </span>
          <div>
            <h2 className="text-2xl font-medium leading-tight">Button clicks</h2>
            <p className="text-sm" style={{ color: "var(--a-text-muted)" }}>Clicks &amp; unique people per button — LINE · Instagram · CTA</p>
          </div>
        </div>

        {/* Date range picker */}
        <form method="get" className="a-card p-4 mb-6 flex flex-wrap items-end gap-4 a-rise" style={{ animationDelay: ".04s" }}>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium" aria-hidden style={{ visibility: "hidden" }}>Range</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--a-text-muted)", padding: "8px 0" }}>
              <LuCalendar size={14} /> Range
            </span>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium" style={{ color: "var(--a-text-muted)" }}>From</span>
            <input type="date" name="from" defaultValue={from} max={to} className="a-input" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium" style={{ color: "var(--a-text-muted)" }}>To</span>
            <input type="date" name="to" defaultValue={to} min={from} max={ymd(today)} className="a-input" />
          </label>
          <button className="a-btn text-sm" style={{ background: ACCENT, borderColor: ACCENT, color: "#fff" }}>Apply</button>
          <div className="flex gap-2 ml-auto self-center">
            {[{ d: 6, t: "7d" }, { d: 29, t: "30d" }, { d: 89, t: "90d" }].map(p => {
              const f = new Date(today); f.setDate(f.getDate() - p.d);
              const active = from === ymd(f) && to === ymd(today);
              return (
                <Link key={p.t} href={`/admin/analytics?from=${ymd(f)}&to=${ymd(today)}`}
                  className={`a-btn text-xs ${active ? "" : "a-btn-ghost"}`}
                  style={active ? { background: ACCENT, borderColor: ACCENT, color: "#fff" } : undefined}>{p.t}</Link>
              );
            })}
          </div>
        </form>

        {/* Summary tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {tiles.map((t, i) => (
            <div key={t.k} className="a-card p-4 a-rise" style={{ animationDelay: `${0.06 + i * 0.05}s` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center justify-center rounded-lg" style={{ width: 30, height: 30, background: `${t.tint}1A`, color: t.tint }}>
                  <t.Icon size={16} />
                </span>
                <span className="text-[10px] tracking-wide" style={{ color: "var(--a-text-muted)" }}>{t.k}</span>
              </div>
              <div className={t.small ? "text-sm font-medium truncate" : "text-3xl font-medium tabular-nums"}>{t.v}</div>
            </div>
          ))}
        </div>

        {error && (
          <div className="a-card p-4 mb-4 text-sm" style={{ color: "var(--a-danger)" }}>Could not load analytics: {error.message}</div>
        )}

        {/* Line chart */}
        <div className="a-card p-5 mb-6 a-rise" style={{ animationDelay: ".2s" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium inline-flex items-center gap-2"><LuTrendingUp size={15} style={{ color: "var(--a-gold)" }} /> Clicks over time</h3>
            <span className="text-[11px] tabular-nums" style={{ color: "var(--a-text-muted)" }}>{from} → {to}</span>
          </div>

          {totalClicks === 0 ? (
            <div className="py-14 flex flex-col items-center gap-3 text-center">
              <LuChartNoAxesColumn size={30} style={{ color: "var(--a-border-strong)" }} />
              <span className="text-sm" style={{ color: "var(--a-text-muted)" }}>No clicks recorded in this range yet.</span>
            </div>
          ) : (
            <>
              <ClickChart days={days} total={totalByDay} series={chartSeries} accent={ACCENT} />

              <div className="flex items-center gap-4 mt-4 pt-4 border-t text-xs" style={{ borderColor: "var(--a-border)", color: "var(--a-text-muted)" }}>
                <span className="flex items-center gap-2">
                  <span style={{ width: 16, height: 3, borderRadius: 999, background: ACCENT, display: "inline-block" }} />
                  Total · {totalClicks.toLocaleString()} clicks
                </span>
                <span className="flex items-center gap-2">
                  <span style={{ width: 16, height: 2, borderRadius: 999, background: "var(--a-border-strong)", display: "inline-block" }} />
                  Thin lines = each button (see breakdown below)
                </span>
              </div>
            </>
          )}
        </div>

        {/* Per-button breakdown */}
        {rows.length > 0 && (
          <div className="a-card p-5 a-rise" style={{ animationDelay: ".26s" }}>
            <h3 className="text-sm font-medium mb-4 inline-flex items-center gap-2"><LuChartNoAxesColumn size={15} style={{ color: "var(--a-gold)" }} /> By button</h3>
            <div className="flex flex-col gap-4">
              {rows.map((r, i) => {
                const m = metaFor(r.label);
                return (
                  <div key={r.label}>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex items-center justify-center rounded-lg shrink-0" style={{ width: 30, height: 30, background: `${m.channelColor}1A`, color: m.channelColor }}>
                          <m.Icon size={16} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium truncate">{m.name}</span>
                          <span className="block text-[10px] tracking-wide" style={{ color: "var(--a-text-muted)" }}>{m.channel}</span>
                        </span>
                      </span>
                      <span className="text-sm tabular-nums text-right shrink-0">
                        <span className="font-medium">{r.clicks.toLocaleString()}</span>
                        <span style={{ color: "var(--a-text-muted)" }}> clicks</span>
                        <span className="block text-[11px]" style={{ color: "var(--a-text-muted)" }}>{r.people.toLocaleString()} people</span>
                      </span>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: "var(--a-accent-soft)", overflow: "hidden" }}>
                      <div className="a-bar-fill" style={{ height: "100%", width: `${(r.clicks / maxBar) * 100}%`, background: colorOf.get(r.label), borderRadius: 999, animationDelay: `${0.3 + i * 0.06}s` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
