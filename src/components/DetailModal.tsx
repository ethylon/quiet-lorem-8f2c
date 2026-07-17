import { useEffect, useRef, useState, type PointerEvent } from "react";
import { fmtDateTime, fmtMW, fmtTime } from "../lib/format";
import { Close } from "./icons";
import type { SparkPoint } from "./ui";

export interface ModalSeries {
  name: string;
  color: string;
  points: SparkPoint[];
}

export interface ModalDef {
  title: string;
  subtitle?: string;
  unit: string;
  series: ModalSeries[];
}

const W = 660;
const H = 260;
const M = { left: 52, right: 12, top: 12, bottom: 24 };

function LineChart({ def }: { def: ModalDef }) {
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const ts = def.series[0].points;
  const count = ts.length;
  if (count < 2) {
    return <p className="py-12 text-center text-[12px] text-ink-3">Not enough data to chart</p>;
  }
  const all = def.series.flatMap((s) => s.points.map((p) => p.v));
  let min = Math.min(...all);
  let max = Math.max(...all);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const padY = (max - min) * 0.08;
  min -= padY;
  max += padY;

  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const x = (i: number) => M.left + (i / (count - 1)) * plotW;
  const y = (v: number) => M.top + (1 - (v - min) / (max - min)) * plotH;

  const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
  const xEvery = Math.max(1, Math.floor(count / 6));

  const onMove = (e: PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - M.left) / plotW) * (count - 1));
    setHover(Math.min(count - 1, Math.max(0, i)));
  };

  return (
    <div
      ref={ref}
      className="relative"
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={M.left}
              x2={W - M.right}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--color-border)"
              strokeDasharray="2 4"
            />
            <text x={M.left - 8} y={y(t) + 3} textAnchor="end" className="fill-ink-3 text-[9px]">
              {fmtMW(t)}
            </text>
          </g>
        ))}
        {ts.map((p, i) =>
          i % xEvery === 0 ? (
            <text
              key={p.t}
              x={x(i)}
              y={H - 6}
              textAnchor="middle"
              className="fill-ink-3 text-[9px]"
            >
              {fmtTime(p.t)}
            </text>
          ) : null,
        )}
        {def.series.map((s, si) => (
          <path
            key={s.name}
            d={s.points
              .map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`)
              .join(" ")}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            className="animate-draw"
            style={{ animationDelay: `${si * 120}ms` }}
          />
        ))}
        {hover !== null && (
          <>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={M.top}
              y2={H - M.bottom}
              stroke="var(--color-border-strong)"
            />
            {def.series.map((s) => (
              <circle
                key={s.name}
                cx={x(hover)}
                cy={y(s.points[hover].v)}
                r={3.5}
                fill={s.color}
                stroke="var(--color-card)"
                strokeWidth={2}
              />
            ))}
          </>
        )}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border bg-raise px-3 py-2 text-[11px] shadow-xl"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            transform: x(hover) > W / 2 ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
          }}
        >
          <div className="mb-1 font-semibold text-ink-2">{fmtDateTime(ts[hover].t)}</div>
          {def.series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-ink-2">
                <span className="size-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="font-semibold text-ink">
                {fmtMW(s.points[hover].v)} {def.unit}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DetailModal({ def, onClose }: { def: ModalDef; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(0);

  const closingRef = useRef(false);

  const requestClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 170);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && requestCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    return () => previous?.focus();
  }, []);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const els = panelRef.current?.querySelectorAll<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!els?.length) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  };

  const ts = def.series[0].points;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm ${
        closing ? "animate-fade-out" : "animate-fade-in"
      }`}
      onClick={requestClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={def.title}
        onKeyDown={trapTab}
        className={`max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border bg-card p-5 shadow-2xl ${
          closing ? "animate-modal-out" : "animate-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">{def.title}</h2>
            {def.subtitle && <p className="mt-0.5 text-[11px] text-ink-3">{def.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={requestClose}
            autoFocus
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink-2 transition-[background-color,color,transform] duration-200 hover:bg-raise hover:text-ink active:scale-[0.96]"
          >
            <Close size={16} />
          </button>
        </header>

        <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1">
          {def.series.map((s) => (
            <span key={s.name} className="flex items-center gap-1.5 text-[11px] text-ink-2">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>

        <LineChart def={def} />

        <div className="mt-4 max-h-52 overflow-y-auto rounded-lg border">
          <table className="w-full text-[11px]">
            <thead className="sticky top-0 bg-inset text-ink-2">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Time</th>
                {def.series.map((s) => (
                  <th key={s.name} className="px-3 py-2 text-right font-medium">
                    {s.name} ({def.unit})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ts
                .map((_, i) => i)
                .reverse()
                .map((i) => (
                  <tr key={ts[i].t} className="border-t border-border/60 text-ink-2">
                    <td className="px-3 py-1.5 text-ink">{fmtDateTime(ts[i].t)}</td>
                    {def.series.map((s) => (
                      <td key={s.name} className="px-3 py-1.5 text-right">
                        {fmtMW(s.points[i].v)}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[10px] text-ink-3">
          Source: RTE éCO2mix real-time data via ODRÉ open data · 15-minute resolution
        </p>
      </div>
    </div>
  );
}
