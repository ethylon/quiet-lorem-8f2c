const nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const nf2 = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function fmtMW(v: number): string {
  return nf0.format(Math.round(v));
}

export function fmtGW(v: number): string {
  return nf1.format(v / 1000);
}

export function fmt1(v: number): string {
  return nf1.format(v);
}

export function fmt2(v: number): string {
  return nf2.format(v);
}

export function fmtPct(v: number, digits: 0 | 1 = 1): string {
  return (digits === 0 ? nf0 : nf1).format(v * 100);
}

export function fmtSigned(v: number, digits: 0 | 1 = 0): string {
  const s = digits === 0 ? nf0.format(Math.round(Math.abs(v))) : nf1.format(Math.abs(v));
  return `${v < 0 ? "−" : "+"}${s}`;
}

export function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
