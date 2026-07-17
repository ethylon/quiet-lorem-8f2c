import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { fmtMW, fmtTime } from "../lib/format";
import { useAnimatedNumber, useFlashOnChange, useMounted } from "../lib/motion";
import { ArrowRight } from "./icons";

export function Card({
  title,
  subtitle,
  icon,
  className = "",
  delay = 0,
  children,
  onDetails,
}: {
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  className?: string;
  delay?: number;
  children: ReactNode;
  onDetails?: () => void;
}) {
  return (
    <section
      className={`flex animate-enter flex-col rounded-xl border bg-card p-4 transition-[border-color] duration-300 hover:border-border-strong ${className}`}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {icon && <div className="mb-1.5 text-ink-2">{icon}</div>}
          <h3 className="text-[13px] leading-snug font-semibold text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[11px] leading-snug text-ink-3">{subtitle}</p>}
        </div>
      </header>
      <div className="flex-1">{children}</div>
      {onDetails && (
        <button
          type="button"
          onClick={onDetails}
          className="mt-3.5 flex w-full items-center justify-between rounded-lg bg-inset px-3 py-2 text-[12px] font-medium text-accent transition-[background-color,transform] duration-200 hover:bg-raise active:scale-[0.98]"
        >
          View Details
          <ArrowRight size={14} />
        </button>
      )}
    </section>
  );
}

export function Chip({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "live" | "warn" }) {
  const tones = {
    muted: "border-border text-ink-3",
    live: "border-accent/30 bg-accent/10 text-accent",
    warn: "border-warning/30 bg-warning/10 text-warning",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold tracking-wider uppercase ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Value({
  value,
  unit,
  size = "md",
  className = "",
}: {
  value: string;
  unit?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = { sm: "text-[13px]", md: "text-[15px]", lg: "text-[22px]" } as const;
  const flash = useFlashOnChange(value);
  return (
    <span
      className={`font-semibold tracking-tight text-ink ${sizes[size]} ${flash ? "animate-flash" : ""} ${className}`}
    >
      {value}
      {unit && (
        <sup className="ml-0.5 text-[9px] font-medium tracking-normal text-ink-3">{unit}</sup>
      )}
    </span>
  );
}

export function AnimatedValue({
  value,
  format,
  unit,
  size = "md",
  className = "",
}: {
  value: number;
  format: (v: number) => string;
  unit?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const display = useAnimatedNumber(value);
  return <Value value={format(display)} unit={unit} size={size} className={className} />;
}

export function Row({
  dot,
  label,
  value,
  unit,
  title,
}: {
  dot: string;
  label: string;
  value: string;
  unit?: string;
  title?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-[5px]" title={title}>
      <span className="flex min-w-0 items-center gap-2 text-[12px] text-ink-2">
        <span
          className="size-[9px] shrink-0 rounded-full border-[2.5px]"
          style={{ borderColor: dot }}
        />
        <span className="truncate">{label}</span>
      </span>
      <Value value={value} unit={unit} size="sm" />
    </div>
  );
}

export function HBar({
  pct,
  color,
  height = 4,
  track = true,
}: {
  pct: number;
  color: string;
  height?: number;
  track?: boolean;
}) {
  const mounted = useMounted();
  return (
    <div
      className={`w-full overflow-hidden rounded-full ${track ? "bg-raise" : ""}`}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-900 ease-smooth"
        style={{
          width: `${mounted ? Math.min(100, Math.max(0, pct * 100)) : 0}%`,
          background: color,
        }}
      />
    </div>
  );
}

export function MiniStat({
  label,
  value,
  unit,
  pct,
  color,
}: {
  label: string;
  value: string;
  unit?: string;
  pct: number;
  color: string;
}) {
  return (
    <div className="py-1.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="truncate text-[11px] text-ink-2">{label}</span>
        <Value value={value} unit={unit} size="sm" />
      </div>
      <HBar pct={pct} color={color} />
    </div>
  );
}

export function SegBar({
  segments,
  height = 10,
}: {
  segments: { label: string; value: number; color: string }[];
  height?: number;
}) {
  const mounted = useMounted();
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  return (
    <div className="flex w-full gap-[2px]" style={{ height }}>
      {segments
        .filter((s) => s.value > 0)
        .map((s, i) => (
          <div
            key={s.label}
            className="rounded-[2px] transition-[width,opacity] duration-700 ease-smooth"
            title={`${s.label}: ${fmtMW(s.value)} MW (${((s.value / total) * 100).toFixed(1)}%)`}
            style={{
              width: mounted ? `${(s.value / total) * 100}%` : "0%",
              opacity: mounted ? 1 : 0,
              transitionDelay: `${i * 50}ms`,
              background: s.color,
              minWidth: mounted ? 3 : 0,
            }}
          />
        ))}
    </div>
  );
}

export function DotStrip({
  count,
  active,
  color,
  size = 10,
}: {
  count: number;
  active: number;
  color: string;
  size?: number;
}) {
  return (
    <div className="flex flex-wrap gap-[5px]">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="animate-pop rounded-[3px] transition-[background-color] duration-500"
          style={{
            width: size,
            height: size,
            animationDelay: `${i * 35}ms`,
            background: i < active ? color : "var(--color-raise)",
          }}
        />
      ))}
    </div>
  );
}

export function Ring({
  value,
  size = 56,
  stroke = 5,
  color,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  label?: string;
}) {
  const mounted = useMounted();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = c * Math.min(1, Math.max(0, mounted ? value : 0));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-raise)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${filled} ${c - filled}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dasharray 1s var(--ease-smooth)" }}
      />
      {label && (
        <text
          x="50%"
          y="52%"
          dominantBaseline="middle"
          textAnchor="middle"
          className="fill-ink-2 text-[10px] font-semibold"
        >
          {label}
        </text>
      )}
    </svg>
  );
}

export function GaugeBar({ value }: { value: number }) {
  const mounted = useMounted();
  const pct = Math.min(1, Math.max(0, mounted ? value : 0)) * 100;
  return (
    <div>
      <div className="mb-1 flex justify-between text-[9px] font-medium tracking-wide">
        <span className="text-critical">Critical</span>
        <span className="text-ink-3">Optimal</span>
      </div>
      <div className="relative h-[5px] rounded-full bg-gradient-to-r from-critical via-warning to-good">
        <span
          className="absolute top-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-page transition-[left] duration-1000 ease-smooth"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export interface SparkPoint {
  t: string;
  v: number;
}

export function Sparkline({
  data,
  color,
  width = 128,
  height = 40,
  unit = "MW",
  area = true,
}: {
  data: SparkPoint[];
  color: string;
  width?: number;
  height?: number;
  unit?: string;
  area?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef(`sp${Math.round(Math.random() * 1e9)}`).current;

  if (data.length < 2) return null;

  const vs = data.map((d) => d.v);
  const min = Math.min(...vs);
  const max = Math.max(...vs);
  const span = max - min || 1;
  const pad = 3;
  const x = (i: number) => (i / (data.length - 1)) * width;
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.v).toFixed(1)}`).join(" ");
  const sig = `${data.length}:${data[0].t}:${data[data.length - 1].t}`;

  const onMove = (e: PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const i = Math.round(((e.clientX - rect.left) / rect.width) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  const h = hover !== null ? data[hover] : null;

  return (
    <div
      ref={ref}
      className="relative"
      style={{ width, height }}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <svg width={width} height={height} aria-hidden>
        <g key={sig}>
          {area && (
            <>
              <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`${path} L${width} ${height} L0 ${height} Z`}
                fill={`url(#${id})`}
                className="animate-fade-in"
                style={{ animationDelay: "400ms" }}
              />
            </>
          )}
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            className="animate-draw"
          />
        </g>
        {h && (
          <>
            <line
              x1={x(hover!)}
              x2={x(hover!)}
              y1={0}
              y2={height}
              stroke="var(--color-border-strong)"
            />
            <circle cx={x(hover!)} cy={y(h.v)} r={2.5} fill={color} />
          </>
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute -top-9 z-10 -translate-x-1/2 rounded-md border bg-raise px-2 py-1 text-[10px] whitespace-nowrap text-ink shadow-lg"
          style={{ left: Math.min(width - 30, Math.max(30, x(hover!))) }}
        >
          <span className="text-ink-3">{fmtTime(h.t)}</span>{" "}
          <span className="font-semibold">
            {fmtMW(h.v)} {unit}
          </span>
        </div>
      )}
    </div>
  );
}
