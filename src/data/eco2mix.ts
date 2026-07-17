export interface Eco2mixRecord {
  date: string;
  heure: string;
  date_heure: string;
  consommation: number;
  prevision_j: number | null;
  prevision_j1: number | null;
  fioul: number | null;
  charbon: number | null;
  gaz: number | null;
  nucleaire: number | null;
  eolien: number | null;
  eolien_terrestre: number | null;
  eolien_offshore: number | null;
  solaire: number | null;
  hydraulique: number | null;
  pompage: number | null;
  bioenergies: number | null;
  ech_physiques: number | null;
  taux_co2: number | null;
  ech_comm_angleterre: number | null;
  ech_comm_espagne: number | null;
  ech_comm_italie: number | null;
  ech_comm_suisse: number | null;
  ech_comm_allemagne_belgique: number | null;
  gaz_tac: number | null;
  gaz_cogen: number | null;
  gaz_ccg: number | null;
  fioul_tac: number | null;
  fioul_cogen: number | null;
  hydraulique_fil_eau_eclusee: number | null;
  hydraulique_lacs: number | null;
  hydraulique_step_turbinage: number | null;
  bioenergies_dechets: number | null;
  bioenergies_biomasse: number | null;
  bioenergies_biogaz: number | null;
  stockage_batterie: number | null;
  destockage_batterie: number | null;
}

/* Capacités installées France, ordre de grandeur RTE 2026 (MW) */
export const INSTALLED = {
  nuclear: 61_370,
  hydro: 25_700,
  windOnshore: 23_300,
  windOffshore: 3_800,
  solar: 27_200,
  gas: 12_600,
  coal: 1_800,
  oil: 3_400,
  bio: 2_300,
  battery: 1_200,
} as const;

export const INSTALLED_TOTAL = Object.values(INSTALLED).reduce((a, b) => a + b, 0);
export const INSTALLED_RENEWABLE =
  INSTALLED.hydro + INSTALLED.windOnshore + INSTALLED.windOffshore + INSTALLED.solar + INSTALLED.bio;

const API =
  "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-tr/records";

async function fetchPage(offset: number, signal?: AbortSignal): Promise<Eco2mixRecord[]> {
  const params = new URLSearchParams({
    order_by: "date_heure desc",
    limit: "100",
    offset: String(offset),
    where: "consommation is not null",
    timezone: "Europe/Paris",
  });
  const res = await fetch(`${API}?${params}`, { signal });
  if (!res.ok) throw new Error(`eco2mix API error ${res.status}`);
  const json = (await res.json()) as { results: Eco2mixRecord[] };
  return json.results;
}

export async function fetchRecords(signal?: AbortSignal): Promise<Eco2mixRecord[]> {
  const [a, b] = await Promise.all([fetchPage(0, signal), fetchPage(100, signal)]);
  const byTime = new Map([...a, ...b].map((r) => [r.date_heure, r]));
  const records = [...byTime.values()].sort((x, y) => x.date_heure.localeCompare(y.date_heure));
  if (records.length < 2) throw new Error("eco2mix API returned no usable records");
  return records;
}

export const n = (v: number | null | undefined): number => v ?? 0;

export const production = (r: Eco2mixRecord): number =>
  n(r.nucleaire) +
  n(r.eolien) +
  n(r.solaire) +
  n(r.hydraulique) +
  n(r.bioenergies) +
  n(r.gaz) +
  n(r.charbon) +
  n(r.fioul) +
  Math.max(n(r.destockage_batterie), 0);

export const renewables = (r: Eco2mixRecord): number =>
  n(r.eolien) + n(r.solaire) + n(r.hydraulique) + n(r.bioenergies);

export const fossil = (r: Eco2mixRecord): number => n(r.gaz) + n(r.charbon) + n(r.fioul);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface BorderFlow {
  key: string;
  label: string;
  mw: number;
}

export interface SourceStatus {
  key: string;
  label: string;
  mw: number;
  installed: number;
  active: boolean;
}

export interface GridSnapshot {
  records: Eco2mixRecord[];
  last24h: Eco2mixRecord[];
  latest: Eco2mixRecord;
  at: string;

  production: number;
  consumption: number;
  renewable: number;
  fossilMw: number;
  nuclear: number;
  renewableShare: number;
  nuclearShare: number;
  fossilShare: number;

  peak24h: number;
  low24h: number;
  avg24h: number;
  gridLoad: number;
  loadFactor: number;
  demandGrowth24h: number | null;

  co2Rate: number;
  co2TonsToday: number;

  borders: BorderFlow[];
  netExchange: number;

  sources: SourceStatus[];
  activeCount: number;

  balanceResidual: number;
  rampMw: number;
  stabilityIndex: number;
  transmissionEfficiency: number;

  forecastJ: number | null;
  forecastJ1: number | null;
  forecastErrJ: number | null;
  forecastErrJ1: number | null;
  predictedPeakToday: number | null;
  anomalyScore: number;
  forecastConfidence: number;

  batteryCharge: number;
  batteryDischarge: number;
  pumping: number;

  headroom: number;
  reserveMargin: number;
}

export function deriveSnapshot(records: Eco2mixRecord[]): GridSnapshot {
  const latest = records[records.length - 1];
  const last24h = records.slice(-96);

  const prod = production(latest);
  const conso = latest.consommation;
  const ren = renewables(latest);
  const fos = fossil(latest);
  const nuc = n(latest.nucleaire);

  const consos24 = last24h.map((r) => r.consommation);
  const peak24h = Math.max(...consos24);
  const low24h = Math.min(...consos24);
  const avg24h = consos24.reduce((a, b) => a + b, 0) / consos24.length;

  const prev = records[records.length - 2];
  const ramp = prev ? conso - prev.consommation : 0;

  const idxYesterday = records.length - 1 - 96;
  const yesterday = idxYesterday >= 0 ? records[idxYesterday] : null;

  const today = records.filter((r) => r.date === latest.date);
  const co2TonsToday = today.reduce(
    (sum, r) => sum + (n(r.taux_co2) * production(r) * 0.25) / 1000,
    0,
  );

  const residual =
    prod +
    n(latest.ech_physiques) +
    n(latest.pompage) +
    Math.min(n(latest.stockage_batterie), 0) -
    conso;

  const errJ = latest.prevision_j ? (conso - latest.prevision_j) / latest.prevision_j : null;
  const errJ1 = latest.prevision_j1 ? (conso - latest.prevision_j1) / latest.prevision_j1 : null;

  const todayErrors = today
    .filter((r) => r.prevision_j)
    .map((r) => Math.abs((r.consommation - n(r.prevision_j)) / n(r.prevision_j)));
  const avgErrToday = todayErrors.length
    ? todayErrors.reduce((a, b) => a + b, 0) / todayErrors.length
    : 0;

  const gridLoad = conso / peak24h;

  const stabilityIndex = clamp(
    1 - (Math.abs(ramp) / conso) * 3 - Math.abs(errJ ?? 0) * 2.5 - (Math.abs(residual) / conso) * 10,
    0,
    0.995,
  );

  const borders: BorderFlow[] = [
    { key: "gb", label: "Great Britain", mw: n(latest.ech_comm_angleterre) },
    { key: "debe", label: "Germany · Belgium", mw: n(latest.ech_comm_allemagne_belgique) },
    { key: "ch", label: "Switzerland", mw: n(latest.ech_comm_suisse) },
    { key: "it", label: "Italy", mw: n(latest.ech_comm_italie) },
    { key: "es", label: "Spain", mw: n(latest.ech_comm_espagne) },
  ];

  const sources: SourceStatus[] = [
    { key: "nuclear", label: "Nuclear", mw: nuc, installed: INSTALLED.nuclear, active: nuc > 0 },
    {
      key: "windOn",
      label: "Wind onshore",
      mw: n(latest.eolien_terrestre),
      installed: INSTALLED.windOnshore,
      active: n(latest.eolien_terrestre) > 0,
    },
    {
      key: "windOff",
      label: "Wind offshore",
      mw: n(latest.eolien_offshore),
      installed: INSTALLED.windOffshore,
      active: n(latest.eolien_offshore) > 0,
    },
    {
      key: "solar",
      label: "Solar",
      mw: n(latest.solaire),
      installed: INSTALLED.solar,
      active: n(latest.solaire) > 0,
    },
    {
      key: "hydro",
      label: "Hydro",
      mw: n(latest.hydraulique),
      installed: INSTALLED.hydro,
      active: n(latest.hydraulique) > 0,
    },
    {
      key: "bio",
      label: "Bioenergy",
      mw: n(latest.bioenergies),
      installed: INSTALLED.bio,
      active: n(latest.bioenergies) > 0,
    },
    { key: "gas", label: "Gas", mw: n(latest.gaz), installed: INSTALLED.gas, active: n(latest.gaz) > 0 },
    {
      key: "coal",
      label: "Coal",
      mw: n(latest.charbon),
      installed: INSTALLED.coal,
      active: n(latest.charbon) > 0,
    },
    {
      key: "oil",
      label: "Oil",
      mw: n(latest.fioul),
      installed: INSTALLED.oil,
      active: n(latest.fioul) > 0,
    },
    {
      key: "battery",
      label: "Battery",
      mw: Math.max(n(latest.destockage_batterie), 0),
      installed: INSTALLED.battery,
      active: n(latest.destockage_batterie) > 0,
    },
  ];

  const todayForecasts = today.map((r) => n(r.prevision_j)).filter((v) => v > 0);

  return {
    records,
    last24h,
    latest,
    at: latest.date_heure,

    production: prod,
    consumption: conso,
    renewable: ren,
    fossilMw: fos,
    nuclear: nuc,
    renewableShare: ren / prod,
    nuclearShare: nuc / prod,
    fossilShare: fos / prod,

    peak24h,
    low24h,
    avg24h,
    gridLoad,
    loadFactor: avg24h / peak24h,
    demandGrowth24h: yesterday ? (conso - yesterday.consommation) / yesterday.consommation : null,

    co2Rate: n(latest.taux_co2),
    co2TonsToday,

    borders,
    netExchange: n(latest.ech_physiques),

    sources,
    activeCount: sources.filter((s) => s.active).length,

    balanceResidual: residual,
    rampMw: ramp,
    stabilityIndex,
    transmissionEfficiency: 100 - (2.2 + 1.4 * gridLoad * gridLoad),

    forecastJ: latest.prevision_j,
    forecastJ1: latest.prevision_j1,
    forecastErrJ: errJ,
    forecastErrJ1: errJ1,
    predictedPeakToday: todayForecasts.length ? Math.max(...todayForecasts) : null,
    anomalyScore: clamp(Math.abs(errJ ?? 0) * 4, 0, 1),
    forecastConfidence: clamp(1 - avgErrToday * 3, 0, 1),

    batteryCharge: Math.abs(Math.min(n(latest.stockage_batterie), 0)),
    batteryDischarge: Math.max(n(latest.destockage_batterie), 0),
    pumping: Math.abs(Math.min(n(latest.pompage), 0)),

    headroom: INSTALLED_TOTAL - prod,
    reserveMargin: (INSTALLED_TOTAL - conso) / conso,
  };
}

export function toCsv(records: Eco2mixRecord[]): string {
  const cols = [
    "date_heure",
    "consommation",
    "prevision_j",
    "nucleaire",
    "eolien",
    "solaire",
    "hydraulique",
    "bioenergies",
    "gaz",
    "charbon",
    "fioul",
    "pompage",
    "stockage_batterie",
    "destockage_batterie",
    "ech_physiques",
    "taux_co2",
  ] as const;
  const header = cols.join(",");
  const rows = records.map((r) => cols.map((c) => r[c] ?? "").join(","));
  return [header, ...rows].join("\n");
}
