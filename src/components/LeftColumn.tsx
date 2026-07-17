import { fossil, INSTALLED_RENEWABLE, n, type GridSnapshot } from "../data/eco2mix";
import { fmt2, fmtMW, fmtPct, fmtSigned } from "../lib/format";
import { Droplet, Flame, Leaf, Pie, Sun, Wind } from "./icons";
import { Card, Chip, Row, SegBar, Value } from "./ui";
import type { ReactNode } from "react";

function SourceTile({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-inset px-2.5 py-2">
      <div>
        <Value value={value} unit="MW" size="sm" />
        <p className="mt-0.5 text-[10px] text-ink-3">{label}</p>
      </div>
      <span style={{ color }}>{icon}</span>
    </div>
  );
}

export function LeftColumn({ snapshot }: { snapshot: GridSnapshot }) {
  const s = snapshot;
  const r = s.latest;

  const idx24 = s.records.length - 1 - 96;
  const fossilYesterday = idx24 >= 0 ? fossil(s.records[idx24]) : null;
  const fossilTrend =
    fossilYesterday && fossilYesterday > 0
      ? (s.fossilMw - fossilYesterday) / fossilYesterday
      : null;

  const gasM3PerHour = (n(r.gaz) * 1000) / (0.55 * 10.5);

  const mix = [
    { label: "Nuclear", value: s.nuclear, color: "var(--color-src-nuclear)" },
    { label: "Solar", value: n(r.solaire), color: "var(--color-src-solar)" },
    { label: "Wind", value: n(r.eolien), color: "var(--color-src-wind)" },
    { label: "Hydro", value: n(r.hydraulique), color: "var(--color-src-hydro)" },
    { label: "Bioenergy", value: n(r.bioenergies), color: "var(--color-src-bio)" },
    { label: "Gas", value: n(r.gaz), color: "var(--color-src-gas)" },
    { label: "Coal", value: n(r.charbon), color: "var(--color-src-coal)" },
    { label: "Oil", value: n(r.fioul), color: "var(--color-src-oil)" },
  ];

  return (
    <div className="flex flex-col gap-3">
      <Card title="Renewable Energy Generation" icon={<Leaf size={16} />} delay={80}>
        <Row
          dot="var(--color-cat-lime)"
          label="Total Renewable Generation"
          value={fmtMW(s.renewable)}
          unit="MW"
        />
        <Row
          dot="var(--color-cat-amber)"
          label="Installed Renewable Capacity"
          value={fmtMW(INSTALLED_RENEWABLE)}
          unit="MW"
        />
        <Row
          dot="var(--color-cat-blue)"
          label="Capacity Utilization"
          value={fmtPct(s.renewable / INSTALLED_RENEWABLE)}
          unit="%"
        />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <SourceTile
            icon={<Sun size={15} />}
            label="Solar Power Output"
            value={fmtMW(n(r.solaire))}
            color="var(--color-src-solar)"
          />
          <SourceTile
            icon={<Wind size={15} />}
            label="Wind Power Output"
            value={fmtMW(n(r.eolien))}
            color="var(--color-src-wind)"
          />
          <SourceTile
            icon={<Droplet size={15} />}
            label="Hydro Power Output"
            value={fmtMW(n(r.hydraulique))}
            color="var(--color-src-hydro)"
          />
          <SourceTile
            icon={<Leaf size={15} />}
            label="Bioenergy Output"
            value={fmtMW(n(r.bioenergies))}
            color="var(--color-src-bio)"
          />
        </div>
        <p className="mt-2.5 text-[10px] leading-snug text-ink-3">
          Live output measured by RTE, refreshed every 15 minutes
        </p>
      </Card>

      <Card title="Energy Mix & Efficiency Metrics" icon={<Pie size={16} />} delay={160}>
        <Row
          dot="var(--color-cat-lime)"
          label="Total Grid Generation"
          value={fmtMW(s.production)}
          unit="MW"
        />
        <Row
          dot="var(--color-cat-amber)"
          label="Renewable Share"
          value={fmtPct(s.renewableShare)}
          unit="%"
        />
        <Row
          dot="var(--color-src-nuclear)"
          label="Nuclear Share"
          value={fmtPct(s.nuclearShare)}
          unit="%"
        />
        <Row
          dot="var(--color-cat-rose)"
          label="Fossil Share"
          value={fmtPct(s.fossilShare)}
          unit="%"
        />
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-inset px-2.5 py-2">
          <div>
            <Value value={fmt2(s.stabilityIndex)} unit="idx (0–1)" size="md" />
            <p className="mt-0.5 text-[10px] text-ink-3">Grid Stability Index</p>
          </div>
          <Chip>CO₂: {fmtMW(s.co2Rate)} g/kWh</Chip>
        </div>
        <div className="mt-3">
          <SegBar segments={mix} />
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {mix
              .filter((m) => m.value > 0)
              .map((m) => (
                <span key={m.label} className="flex items-center gap-1 text-[10px] text-ink-3">
                  <span className="size-1.5 rounded-full" style={{ background: m.color }} />
                  {m.label} {fmtPct(m.value / s.production, 0)}%
                </span>
              ))}
          </div>
        </div>
      </Card>

      <Card title="Fossil Energy Generation" icon={<Flame size={16} />} delay={240}>
        <Row
          dot="var(--color-src-coal)"
          label="Coal-Based Generation"
          value={fmtMW(n(r.charbon))}
          unit="MW"
        />
        <Row
          dot="var(--color-src-gas)"
          label="Natural Gas Generation"
          value={fmtMW(n(r.gaz))}
          unit="MW"
        />
        <Row
          dot="var(--color-src-oil)"
          label="Oil-Based Generation"
          value={fmtMW(n(r.fioul))}
          unit="MW"
        />
        {fossilTrend !== null && (
          <Row
            dot="var(--color-cat-violet)"
            label="Fossil Output vs 24h ago"
            value={fmtSigned(fossilTrend * 100, 1)}
            unit="%"
          />
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-inset px-2.5 py-2">
            <Value value="41.8" unit="%" size="sm" />
            <p className="mt-0.5 text-[10px] text-ink-3">Avg Thermal Efficiency (est)</p>
          </div>
          <div className="rounded-lg bg-inset px-2.5 py-2">
            <Value value={fmtMW(gasM3PerHour)} unit="m³/h" size="sm" />
            <p className="mt-0.5 text-[10px] text-ink-3">Gas Burn Rate (est)</p>
          </div>
          <div className="rounded-lg bg-inset px-2.5 py-2">
            <Value value={fmtMW(s.co2Rate)} unit="kg/MWh" size="sm" />
            <p className="mt-0.5 text-[10px] text-ink-3">Emission Factor</p>
          </div>
          <div className="rounded-lg bg-inset px-2.5 py-2">
            <Value value={fmtMW(s.renewable)} unit="MW" size="sm" />
            <p className="mt-0.5 text-[10px] text-ink-3">Grid Feed-in (Renewable)</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
