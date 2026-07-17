import { production, type GridSnapshot } from "../data/eco2mix";
import { fmt2, fmtMW, fmtPct } from "../lib/format";
import { Atom, Factory, Gauge, Leaf, Shield, Tower, Zap } from "./icons";
import { AnimatedValue, Chip, DotStrip, GaugeBar, Ring, Sparkline } from "./ui";
import type { ReactNode } from "react";

function Tile({
  icon,
  value,
  format,
  unit,
  label,
  right,
  chip,
  index,
}: {
  icon: ReactNode;
  value: number;
  format: (v: number) => string;
  unit?: string;
  label: string;
  right?: ReactNode;
  chip?: ReactNode;
  index: number;
}) {
  return (
    <div
      className="flex animate-enter items-center justify-between gap-3 overflow-visible rounded-xl border bg-card px-4 py-3.5 transition-[border-color] duration-300 hover:border-border-strong"
      style={{ animationDelay: `${index * 55}ms` }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-inset text-ink-2">
          {icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <AnimatedValue value={value} format={format} unit={unit} size="lg" />
            {chip}
          </div>
          <p className="truncate text-[11px] text-ink-2">{label}</p>
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function KpiRow({ snapshot }: { snapshot: GridSnapshot }) {
  const s = snapshot;
  const genSeries = s.last24h.map((r) => ({ t: r.date_heure, v: production(r) }));
  const co2Level = Math.min(8, Math.max(1, Math.round(s.co2Rate / 10)));

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        index={0}
        icon={<Zap size={17} />}
        value={s.production}
        format={fmtMW}
        unit="MW"
        label="Total Power Generation"
        right={<Sparkline data={genSeries} color="var(--color-cat-blue)" width={120} height={38} />}
      />
      <Tile
        index={1}
        icon={<Factory size={17} />}
        value={s.consumption}
        format={fmtMW}
        unit="MW"
        label="Total Power Consumption"
        right={
          <div className="w-28">
            <p className="mb-1.5 text-right text-[10px] text-ink-3">
              vs {fmtMW(s.production)} MW gen
            </p>
            <div className="h-1 w-full rounded-full bg-raise">
              <div
                className="h-full rounded-full transition-[width] duration-1000 ease-smooth"
                style={{
                  width: `${Math.min(100, (s.consumption / s.production) * 100)}%`,
                  background:
                    "linear-gradient(90deg, var(--color-cat-rose), var(--color-cat-amber))",
                }}
              />
            </div>
          </div>
        }
      />
      <Tile
        index={2}
        icon={<Gauge size={17} />}
        value={s.gridLoad}
        format={(v) => fmtPct(v, 0)}
        unit="%"
        label="Grid Load vs 24h Peak"
        right={<Ring value={s.gridLoad} color="var(--color-cat-blue)" />}
      />
      <Tile
        index={3}
        icon={<Tower size={17} />}
        value={s.activeCount}
        format={(v) => `${Math.round(v)} / ${s.sources.length}`}
        label="Active Generation Sources"
        right={
          <div className="w-28">
            <DotStrip count={s.sources.length} active={s.activeCount} color="var(--color-cat-lime)" />
          </div>
        }
      />
      <Tile
        index={4}
        icon={<Zap size={17} />}
        value={s.transmissionEfficiency}
        format={(v) => fmtPct(v / 100)}
        unit="%"
        label="Transmission Efficiency"
        chip={<Chip>est</Chip>}
        right={<Ring value={s.transmissionEfficiency / 100} color="var(--color-cat-cyan)" />}
      />
      <Tile
        index={5}
        icon={<Leaf size={17} />}
        value={s.renewableShare}
        format={(v) => fmtPct(v, 0)}
        unit="%"
        label="Renewable Energy Ratio"
        right={<Ring value={s.renewableShare} color="var(--color-cat-amber)" />}
      />
      <Tile
        index={6}
        icon={<Atom size={17} />}
        value={s.co2TonsToday}
        format={fmtMW}
        unit="t"
        label={`Carbon Emission today · ${fmtMW(s.co2Rate)} g/kWh`}
        right={
          <div className="w-28">
            <DotStrip count={8} active={co2Level} color="var(--color-cat-rose)" size={12} />
          </div>
        }
      />
      <Tile
        index={7}
        icon={<Shield size={17} />}
        value={s.stabilityIndex}
        format={fmt2}
        label="Grid Stability Index (0–1)"
        chip={<Chip>est</Chip>}
        right={
          <div className="w-32">
            <GaugeBar value={s.stabilityIndex} />
          </div>
        }
      />
    </div>
  );
}
