import { useState } from "react";
import {
  fossil,
  INSTALLED,
  INSTALLED_TOTAL,
  n,
  production,
  renewables,
  type Eco2mixRecord,
  type GridSnapshot,
} from "../data/eco2mix";
import type { Category } from "../lib/categories";
import { fmt2, fmtGW, fmtMW, fmtPct, fmtSigned } from "../lib/format";
import { DetailModal, type ModalDef } from "./DetailModal";
import { Card, Chip, MiniStat, Row } from "./ui";

const CAT = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
] as const;

export function DetailGrid({
  snapshot,
  category,
}: {
  snapshot: GridSnapshot;
  category: Category;
}) {
  const [modal, setModal] = useState<ModalDef | null>(null);
  const s = snapshot;
  const r = s.latest;

  const mk = (
    records: Eco2mixRecord[],
    defs: { name: string; fn: (r: Eco2mixRecord) => number }[],
  ) =>
    defs.map((d, i) => ({
      name: d.name,
      color: CAT[i % CAT.length],
      points: records.map((rec) => ({ t: rec.date_heure, v: d.fn(rec) })),
    }));

  const withForecast = s.last24h.filter((rec) => rec.prevision_j && rec.prevision_j1);

  const show = (cat: Category) => category === "all" || category === cat;

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">
        {show("generation") && (
          <Card
            title="Thermal & Combustion Plant Performance"
            subtitle="Fossil fleet output by technology"
            delay={100}
            onDetails={() =>
              setModal({
                title: "Thermal & Combustion Plants — last 24h",
                subtitle: "Fossil generation by fuel",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Gas", fn: (x) => n(x.gaz) },
                  { name: "Coal", fn: (x) => n(x.charbon) },
                  { name: "Oil", fn: (x) => n(x.fioul) },
                ]),
              })
            }
          >
            <Row dot="var(--color-cat-lime)" label="Gross Fossil Power" value={fmtMW(s.fossilMw)} unit="MW" />
            <Row dot="var(--color-cat-amber)" label="CCGT Output" value={fmtMW(n(r.gaz_ccg))} unit="MW" />
            <Row
              dot="var(--color-cat-blue)"
              label="Cogeneration"
              value={fmtMW(n(r.gaz_cogen) + n(r.fioul_cogen))}
              unit="MW"
            />
            <Row
              dot="var(--color-cat-violet)"
              label="Peaking Turbines (OCGT)"
              value={fmtMW(n(r.gaz_tac) + n(r.fioul_tac))}
              unit="MW"
            />
            <div className="mt-1.5">
              <MiniStat
                label="Natural Gas Fleet Load"
                value={fmtPct(n(r.gaz) / INSTALLED.gas)}
                unit="%"
                pct={n(r.gaz) / INSTALLED.gas}
                color="var(--color-src-gas)"
              />
              <MiniStat
                label="Coal Fleet Load"
                value={fmtPct(n(r.charbon) / INSTALLED.coal)}
                unit="%"
                pct={n(r.charbon) / INSTALLED.coal}
                color="var(--color-src-coal)"
              />
              <MiniStat
                label="CO₂ Emission Rate"
                value={fmtMW(s.co2Rate)}
                unit="g/kWh"
                pct={s.co2Rate / 100}
                color="var(--color-cat-rose)"
              />
            </div>
          </Card>
        )}

        {show("transmission") && (
          <Card
            title="Cross-Border Exchange & Interconnection"
            subtitle="Commercial flows · negative = export"
            delay={160}
            onDetails={() =>
              setModal({
                title: "Cross-border exchanges — last 24h",
                subtitle: "Commercial flows per border, negative = export from France",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Great Britain", fn: (x) => n(x.ech_comm_angleterre) },
                  { name: "Germany · Belgium", fn: (x) => n(x.ech_comm_allemagne_belgique) },
                  { name: "Switzerland", fn: (x) => n(x.ech_comm_suisse) },
                  { name: "Italy", fn: (x) => n(x.ech_comm_italie) },
                  { name: "Spain", fn: (x) => n(x.ech_comm_espagne) },
                ]),
              })
            }
          >
            <Row
              dot="var(--color-cat-cyan)"
              label="Net Commercial Flow"
              value={fmtSigned(s.borders.reduce((a, b) => a + b.mw, 0))}
              unit="MW"
            />
            {s.borders.map((b, i) => (
              <Row key={b.key} dot={CAT[i % CAT.length]} label={b.label} value={fmtSigned(b.mw)} unit="MW" />
            ))}
            <div className="mt-1.5">
              <MiniStat
                label="Export Share of Generation"
                value={fmtPct(
                  Math.max(0, -s.borders.reduce((a, b) => a + b.mw, 0)) / s.production,
                )}
                unit="%"
                pct={Math.max(0, -s.borders.reduce((a, b) => a + b.mw, 0)) / s.production}
                color="var(--color-cat-cyan)"
              />
            </div>
          </Card>
        )}

        {show("generation") && (
          <Card
            delay={220}
            title="Renewable Generation Metrics"
            subtitle={`Mix: Solar ${fmtPct(n(r.solaire) / s.renewable, 0)}% · Wind ${fmtPct(
              n(r.eolien) / s.renewable,
              0,
            )}% · Hydro ${fmtPct(n(r.hydraulique) / s.renewable, 0)}% · Bio ${fmtPct(
              n(r.bioenergies) / s.renewable,
              0,
            )}%`}
            onDetails={() =>
              setModal({
                title: "Renewable generation — last 24h",
                subtitle: "Output per renewable source",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Solar", fn: (x) => n(x.solaire) },
                  { name: "Wind", fn: (x) => n(x.eolien) },
                  { name: "Hydro", fn: (x) => n(x.hydraulique) },
                  { name: "Bioenergy", fn: (x) => n(x.bioenergies) },
                ]),
              })
            }
          >
            <Row dot="var(--color-cat-lime)" label="Total Renewable Power" value={fmtMW(s.renewable)} unit="MW" />
            <Row
              dot="var(--color-cat-cyan)"
              label="Wind Onshore"
              value={fmtMW(n(r.eolien_terrestre))}
              unit="MW"
            />
            <Row
              dot="var(--color-cat-blue)"
              label="Wind Offshore"
              value={fmtMW(n(r.eolien_offshore))}
              unit="MW"
            />
            <div className="mt-1.5">
              <MiniStat
                label="Solar Fleet Load"
                value={fmtPct(n(r.solaire) / INSTALLED.solar)}
                unit="%"
                pct={n(r.solaire) / INSTALLED.solar}
                color="var(--color-src-solar)"
              />
              <MiniStat
                label="Hydro Fleet Load"
                value={fmtPct(n(r.hydraulique) / INSTALLED.hydro)}
                unit="%"
                pct={n(r.hydraulique) / INSTALLED.hydro}
                color="var(--color-src-hydro)"
              />
              <MiniStat
                label="Battery Discharge"
                value={fmtMW(s.batteryDischarge)}
                unit="MW"
                pct={s.batteryDischarge / INSTALLED.battery}
                color="var(--color-cat-lime)"
              />
            </div>
          </Card>
        )}

        {show("generation") && (
          <Card
            title="Nuclear & Hydro Fleet Performance"
            subtitle="Baseload output and flexible hydro detail"
            delay={280}
            onDetails={() =>
              setModal({
                title: "Nuclear & hydro — last 24h",
                subtitle: "Baseload and flexible generation",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Nuclear", fn: (x) => n(x.nucleaire) },
                  { name: "Hydro", fn: (x) => n(x.hydraulique) },
                  { name: "Pumping", fn: (x) => Math.abs(Math.min(n(x.pompage), 0)) },
                ]),
              })
            }
          >
            <Row dot="var(--color-src-nuclear)" label="Nuclear Output" value={fmtMW(s.nuclear)} unit="MW" />
            <Row
              dot="var(--color-cat-amber)"
              label="Nuclear Fleet Utilization"
              value={fmtPct(s.nuclear / INSTALLED.nuclear)}
              unit="%"
            />
            <Row dot="var(--color-cat-blue)" label="Share of Generation" value={fmtPct(s.nuclearShare)} unit="%" />
            <div className="mt-1.5">
              <MiniStat
                label="Run-of-River Hydro"
                value={fmtMW(n(r.hydraulique_fil_eau_eclusee))}
                unit="MW"
                pct={n(r.hydraulique_fil_eau_eclusee) / 8000}
                color="var(--color-src-hydro)"
              />
              <MiniStat
                label="Hydro Lakes"
                value={fmtMW(n(r.hydraulique_lacs))}
                unit="MW"
                pct={n(r.hydraulique_lacs) / 9000}
                color="var(--color-cat-cyan)"
              />
              <MiniStat
                label="Pumped Storage (pumping)"
                value={fmtMW(s.pumping)}
                unit="MW"
                pct={s.pumping / 5000}
                color="var(--color-cat-violet)"
              />
            </div>
          </Card>
        )}

        {show("demand") && (
          <Card
            title="Consumer Load Distribution & Demand"
            subtitle="Peak load recorded in last 24 hours"
            delay={340}
            onDetails={() =>
              setModal({
                title: "Consumption vs forecast — last 24h",
                subtitle: "National load against RTE day-ahead forecast",
                unit: "MW",
                series: mk(withForecast, [
                  { name: "Actual Load", fn: (x) => x.consommation },
                  { name: "Day-ahead Forecast", fn: (x) => n(x.prevision_j) },
                ]),
              })
            }
          >
            <Row dot="var(--color-cat-blue)" label="Total Active Load" value={fmtMW(s.consumption)} unit="MW" />
            <Row dot="var(--color-cat-lime)" label="Peak Load (24h)" value={fmtMW(s.peak24h)} unit="MW" />
            <Row dot="var(--color-cat-violet)" label="Off-Peak Low (24h)" value={fmtMW(s.low24h)} unit="MW" />
            {s.demandGrowth24h !== null && (
              <Row
                dot="var(--color-cat-amber)"
                label="Demand vs 24h ago"
                value={fmtSigned(s.demandGrowth24h * 100, 1)}
                unit="%"
              />
            )}
            <div className="mt-1.5">
              <MiniStat
                label="Load Factor (24h)"
                value={fmt2(s.loadFactor)}
                pct={s.loadFactor}
                color="var(--color-cat-violet)"
              />
              <MiniStat
                label="Load Forecast Error"
                value={fmtPct(Math.abs(s.forecastErrJ ?? 0))}
                unit="%"
                pct={Math.abs(s.forecastErrJ ?? 0) * 10}
                color="var(--color-cat-rose)"
              />
            </div>
          </Card>
        )}

        {show("transmission") && (
          <Card
            delay={400}
            title="Dynamic Stability & Power Quality"
            subtitle={
              <>
                Derived from system balance and ramp rates <Chip>estimated</Chip>
              </>
            }
            onDetails={() =>
              setModal({
                title: "System balance — last 24h",
                subtitle: "Flexibility assets absorbing imbalances",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Pumping", fn: (x) => Math.abs(Math.min(n(x.pompage), 0)) },
                  { name: "Battery Charging", fn: (x) => Math.abs(Math.min(n(x.stockage_batterie), 0)) },
                  { name: "Battery Discharge", fn: (x) => Math.max(n(x.destockage_batterie), 0) },
                ]),
              })
            }
          >
            <Row dot="var(--color-cat-lime)" label="Grid Stability Index" value={fmt2(s.stabilityIndex)} />
            <Row
              dot="var(--color-cat-cyan)"
              label="Load Ramp Rate"
              value={fmtSigned(s.rampMw)}
              unit="MW/15min"
            />
            <Row
              dot="var(--color-cat-blue)"
              label="Balance Residual"
              value={fmtSigned(s.balanceResidual)}
              unit="MW"
            />
            <div className="mt-1.5">
              <MiniStat
                label="Pumping Load"
                value={fmtMW(s.pumping)}
                unit="MW"
                pct={s.pumping / 5000}
                color="var(--color-cat-violet)"
              />
              <MiniStat
                label="Battery Charging"
                value={fmtMW(s.batteryCharge)}
                unit="MW"
                pct={s.batteryCharge / INSTALLED.battery}
                color="var(--color-cat-cyan)"
              />
            </div>
          </Card>
        )}

        {show("forecast") && (
          <Card
            title="System Adequacy & Reserve Margin"
            subtitle="Headroom vs installed capacity (plate values)"
            delay={460}
            onDetails={() =>
              setModal({
                title: "Generation vs consumption — last 24h",
                subtitle: "System balance overview",
                unit: "MW",
                series: mk(s.last24h, [
                  { name: "Generation", fn: production },
                  { name: "Consumption", fn: (x) => x.consommation },
                  { name: "Renewables", fn: renewables },
                  { name: "Fossil", fn: fossil },
                ]),
              })
            }
          >
            <Row
              dot="var(--color-cat-blue)"
              label="Installed Capacity"
              value={fmtGW(INSTALLED_TOTAL)}
              unit="GW"
            />
            <Row dot="var(--color-cat-lime)" label="Available Headroom" value={fmtMW(s.headroom)} unit="MW" />
            <Row
              dot="var(--color-cat-amber)"
              label="Reserve Margin"
              value={fmtPct(s.reserveMargin, 0)}
              unit="%"
            />
            <div className="mt-1.5">
              <MiniStat
                label="Fleet Utilization (all)"
                value={fmtPct(s.production / INSTALLED_TOTAL)}
                unit="%"
                pct={s.production / INSTALLED_TOTAL}
                color="var(--color-cat-blue)"
              />
              <MiniStat
                label="Wind Fleet Load"
                value={fmtPct(n(r.eolien) / (INSTALLED.windOnshore + INSTALLED.windOffshore))}
                unit="%"
                pct={n(r.eolien) / (INSTALLED.windOnshore + INSTALLED.windOffshore)}
                color="var(--color-src-wind)"
              />
            </div>
          </Card>
        )}

        {show("forecast") && (
          <Card
            title="Forecasting & Anomaly Detection"
            subtitle="RTE day-ahead forecasts vs actual load"
            delay={520}
            onDetails={() =>
              setModal({
                title: "Forecast accuracy — last 24h",
                subtitle: "Actual load vs same-day and day-ahead forecasts",
                unit: "MW",
                series: mk(withForecast, [
                  { name: "Actual Load", fn: (x) => x.consommation },
                  { name: "Forecast (D)", fn: (x) => n(x.prevision_j) },
                  { name: "Forecast (D-1)", fn: (x) => n(x.prevision_j1) },
                ]),
              })
            }
          >
            {s.predictedPeakToday !== null && (
              <Row
                dot="var(--color-cat-blue)"
                label="Predicted Peak Demand (today)"
                value={fmtMW(s.predictedPeakToday)}
                unit="MW"
              />
            )}
            {s.forecastJ !== null && (
              <Row
                dot="var(--color-cat-cyan)"
                label="Actual vs Forecast (now)"
                value={fmtSigned(s.consumption - s.forecastJ)}
                unit="MW"
              />
            )}
            {s.forecastErrJ1 !== null && (
              <Row
                dot="var(--color-cat-amber)"
                label="D-1 Forecast Error"
                value={fmtSigned(s.forecastErrJ1 * 100, 1)}
                unit="%"
              />
            )}
            <div className="mt-1.5">
              <MiniStat
                label="Load Anomaly Probability"
                value={fmt2(s.anomalyScore)}
                pct={s.anomalyScore}
                color="var(--color-cat-rose)"
              />
              <MiniStat
                label="Forecast Confidence (today)"
                value={fmt2(s.forecastConfidence)}
                pct={s.forecastConfidence}
                color="var(--color-cat-lime)"
              />
            </div>
          </Card>
        )}
      </div>

      {modal && <DetailModal def={modal} onClose={() => setModal(null)} />}
    </>
  );
}
