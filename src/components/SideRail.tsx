import type { Category } from "../lib/categories";
import { BarChart, Gauge, GridIcon, Headset, Help, Tower, TrendingUp } from "./icons";

const ITEMS: { key: Category; label: string; Icon: typeof GridIcon }[] = [
  { key: "all", label: "Dashboard", Icon: GridIcon },
  { key: "generation", label: "Generation", Icon: BarChart },
  { key: "transmission", label: "Transmission", Icon: Tower },
  { key: "demand", label: "Demand", Icon: Gauge },
  { key: "forecast", label: "Forecast", Icon: TrendingUp },
];

export function SideRail({
  category,
  onCategory,
}: {
  category: Category;
  onCategory: (c: Category) => void;
}) {
  return (
    <aside className="hidden w-12 shrink-0 animate-enter flex-col items-center justify-between rounded-xl border bg-card py-3 lg:flex print:lg:hidden">
      <div className="flex flex-col gap-1">
        {ITEMS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={category === key}
            onClick={() => onCategory(key)}
            className={`flex size-9 items-center justify-center rounded-lg transition-[background-color,color,transform] duration-200 active:scale-[0.96] ${
              category === key
                ? "bg-accent/10 text-accent"
                : "text-ink-3 hover:bg-raise hover:text-ink"
            }`}
          >
            <Icon size={17} />
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <a
          href="https://www.rte-france.com/en/eco2mix"
          target="_blank"
          rel="noreferrer"
          title="About éCO2mix data"
          aria-label="About éCO2mix data"
          className="flex size-9 items-center justify-center rounded-lg text-ink-3 hover:bg-raise hover:text-ink"
        >
          <Headset size={17} />
        </a>
        <a
          href="https://odre.opendatasoft.com/explore/dataset/eco2mix-national-tr/information/"
          target="_blank"
          rel="noreferrer"
          title="Dataset documentation"
          aria-label="Dataset documentation"
          className="flex size-9 items-center justify-center rounded-lg text-ink-3 hover:bg-raise hover:text-ink"
        >
          <Help size={17} />
        </a>
      </div>
    </aside>
  );
}
