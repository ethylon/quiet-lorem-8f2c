export type Category = "all" | "generation" | "transmission" | "demand" | "forecast";

export const NAV: { key: Category; label: string }[] = [
  { key: "all", label: "Dashboard" },
  { key: "generation", label: "Generation" },
  { key: "transmission", label: "Transmission" },
  { key: "demand", label: "Demand" },
  { key: "forecast", label: "Forecast" },
];
