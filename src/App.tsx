import { useState } from "react";
import { DetailGrid } from "./components/DetailGrid";
import { Cog, Download, FileDoc, Refresh } from "./components/icons";
import { KpiRow } from "./components/KpiRow";
import { LeftColumn } from "./components/LeftColumn";
import { SideRail } from "./components/SideRail";
import { TopBar } from "./components/TopBar";
import { Chip } from "./components/ui";
import { toCsv } from "./data/eco2mix";
import { useGridData } from "./data/useGridData";
import type { Category } from "./lib/categories";
import { fmtDateTime } from "./lib/format";

const INTERVALS = [
  { ms: 60_000, label: "60s" },
  { ms: 300_000, label: "5min" },
  { ms: 0, label: "off" },
] as const;

function ActionButton({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-lg border bg-inset text-ink-2 transition-[background-color,color,transform] duration-200 hover:bg-raise hover:text-ink active:scale-[0.96]"
    >
      {children}
    </button>
  );
}

function Skeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className="h-40 animate-pulse rounded-xl border bg-card"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [category, setCategory] = useState<Category>("all");
  const [intervalIdx, setIntervalIdx] = useState(0);
  const { snapshot, status, fetching, error, fetchedAt, refresh } = useGridData(
    INTERVALS[intervalIdx].ms,
  );

  const downloadCsv = () => {
    if (!snapshot) return;
    const blob = new Blob([toCsv(snapshot.records)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eco2mix-${snapshot.latest.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1600px] p-3 md:p-5">
      <TopBar category={category} onCategory={setCategory} />

      {status === "error" && !snapshot && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-critical/40 bg-critical/10 px-4 py-3 text-[13px] text-ink">
          <span>Failed to load RTE éCO2mix data: {error}</span>
          <button
            type="button"
            onClick={refresh}
            className="rounded-lg border px-3 py-1.5 text-[12px] font-medium hover:bg-raise"
          >
            Retry
          </button>
        </div>
      )}

      {!snapshot && status !== "error" && (
        <div className="mt-3">
          <Skeleton />
        </div>
      )}

      {snapshot && (
        <>
          <div className="mt-3">
            <KpiRow snapshot={snapshot} />
          </div>

          <div className="mt-3 flex gap-3">
            <SideRail category={category} onCategory={setCategory} />

            <main className="min-w-0 flex-1">
              <div
                className="mb-3 flex animate-enter flex-wrap items-center justify-between gap-3"
                style={{ animationDelay: "60ms" }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[17px] font-semibold tracking-tight text-ink">
                    Real-Time Power System Operational Parameters
                  </h1>
                  <Chip tone="live">
                    <span className="size-1.5 rounded-full bg-accent" />
                    live · {fmtDateTime(snapshot.at)}
                  </Chip>
                  {status === "error" && <Chip tone="warn">refresh failed</Chip>}
                </div>
                <div className="flex items-center gap-1.5 print:hidden">
                  {fetchedAt && (
                    <span className="mr-1 text-[10px] text-ink-3">
                      fetched {fetchedAt.toLocaleTimeString("en-GB")}
                    </span>
                  )}
                  <ActionButton title="Refresh now" onClick={refresh}>
                    <Refresh size={14} className={fetching ? "opacity-40" : ""} />
                  </ActionButton>
                  <ActionButton title="Print report" onClick={() => window.print()}>
                    <FileDoc size={14} />
                  </ActionButton>
                  <ActionButton title="Export CSV (last 50h)" onClick={downloadCsv}>
                    <Download size={14} />
                  </ActionButton>
                  <ActionButton
                    title={`Auto-refresh: ${INTERVALS[intervalIdx].label} (click to change)`}
                    onClick={() => setIntervalIdx((i) => (i + 1) % INTERVALS.length)}
                  >
                    <Cog size={14} />
                  </ActionButton>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 xl:grid-cols-[290px_minmax(0,1fr)]">
                <LeftColumn snapshot={snapshot} />
                <DetailGrid snapshot={snapshot} category={category} />
              </div>
            </main>
          </div>

          <footer
            className="mt-4 animate-fade-in px-1 text-[10px] leading-relaxed text-ink-3"
            style={{ animationDelay: "700ms" }}
          >
            Data: RTE éCO2mix national real-time dataset, ODRÉ open data platform · 15-minute
            resolution · France mainland grid. Metrics tagged{" "}
            <Chip>est</Chip> are derived estimates (transmission losses, frequency, stability) —
            not published grid measurements.
          </footer>
        </>
      )}
    </div>
  );
}
