/** Rekenlogica voor lichaamsmaten. Bevat geen React of opslag. */
import { parseNumber, type Point } from './log';

export type MeasureKey = 'weight' | 'fat' | 'waist' | 'chest' | 'hips' | 'arm' | 'thigh';

export type Measurement = {
  id: string;
  type: MeasureKey;
  /** Lokale datum als JJJJ-MM-DD. */
  date: string;
  ts: number;
  value: number;
};

export const MEASURES: {
  key: MeasureKey;
  label: string;
  unit: string;
  min: number;
  max: number;
}[] = [
  { key: 'weight', label: 'Gewicht', unit: 'kg', min: 20, max: 400 },
  { key: 'fat', label: 'Vetpercentage', unit: '%', min: 2, max: 70 },
  { key: 'waist', label: 'Taille', unit: 'cm', min: 30, max: 250 },
  { key: 'chest', label: 'Borst', unit: 'cm', min: 40, max: 250 },
  { key: 'hips', label: 'Heupen', unit: 'cm', min: 40, max: 250 },
  { key: 'arm', label: 'Bovenarm', unit: 'cm', min: 10, max: 100 },
  { key: 'thigh', label: 'Bovenbeen', unit: 'cm', min: 20, max: 150 },
];

export const getMeasure = (key: MeasureKey) => MEASURES.find((m) => m.key === key)!;

export function validateMeasure(
  key: MeasureKey,
  text: string,
): { ok: true; value: number } | { ok: false; error: string } {
  const m = getMeasure(key);
  const value = parseNumber(text);
  if (value === undefined) return { ok: false, error: 'Vul een getal in.' };
  if (value < m.min || value > m.max)
    return { ok: false, error: `Vul een waarde tussen ${m.min} en ${m.max} ${m.unit} in.` };
  return { ok: true, value: Math.round(value * 10) / 10 };
}

/** Metingen van één soort, nieuwste eerst. */
export function measurementsFor(list: Measurement[], key: MeasureKey): Measurement[] {
  return list.filter((m) => m.type === key).sort((a, b) => b.ts - a.ts);
}

export function latestMeasurement(list: Measurement[], key: MeasureKey): Measurement | undefined {
  return measurementsFor(list, key)[0];
}

/** Eén punt per dag (de laatste meting van die dag), oudste eerst. */
export function measureSeries(list: Measurement[], key: MeasureKey): Point[] {
  const perDay = new Map<string, Measurement>();
  for (const m of measurementsFor(list, key).reverse()) perDay.set(m.date, m);
  return [...perDay.values()]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((m) => ({ date: m.date, value: m.value }));
}

/** Voegt een meting toe; een eerdere meting van dezelfde soort op dezelfde dag wordt vervangen. */
export function upsertMeasurement(list: Measurement[], next: Measurement): Measurement[] {
  return [...list.filter((m) => !(m.type === next.type && m.date === next.date)), next];
}

/** Controleert opgeslagen metingen; ongeldige regels vallen weg. */
export function sanitizeMeasurements(raw: unknown): Measurement[] {
  if (!Array.isArray(raw)) return [];
  const keys = new Set(MEASURES.map((m) => m.key));
  const out: Measurement[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const m = r as { [key: string]: unknown };
    if (typeof m.id !== 'string' || typeof m.type !== 'string' || !keys.has(m.type as MeasureKey))
      continue;
    if (typeof m.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.date)) continue;
    if (typeof m.ts !== 'number' || !Number.isFinite(m.ts)) continue;
    if (typeof m.value !== 'number' || !Number.isFinite(m.value) || m.value <= 0) continue;
    out.push({ id: m.id, type: m.type as MeasureKey, date: m.date, ts: m.ts, value: m.value });
  }
  return out;
}
