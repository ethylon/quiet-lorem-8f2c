import { NAV, type Category } from "../lib/categories";
import { Logo } from "./icons";

export function TopBar({
  category,
  onCategory,
}: {
  category: Category;
  onCategory: (c: Category) => void;
}) {
  return (
    <header className="flex animate-enter items-center justify-between gap-4 rounded-xl border bg-card px-4 py-2.5">
      <div className="flex items-center gap-3">
        <Logo />
        <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[12px] sm:flex">
          <span className="text-ink-3">Home</span>
          <span className="text-ink-3">»</span>
          <span className="font-medium text-ink">Dashboard</span>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <nav className="flex items-center gap-1" aria-label="Sections">
          {NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onCategory(item.key)}
              aria-pressed={category === item.key}
              className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-[color,background-color,transform] duration-200 active:scale-[0.96] ${
                category === item.key
                  ? "border border-border-strong bg-raise text-ink"
                  : "text-ink-2 hover:text-ink"
              } ${item.key === "all" ? "hidden md:block" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <span
          className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-cat-cyan to-cat-blue text-[11px] font-bold text-page"
          title="Grid operator"
        >
          FR
        </span>
      </div>
    </header>
  );
}
