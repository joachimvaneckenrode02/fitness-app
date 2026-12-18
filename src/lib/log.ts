/** Rekenlogica voor het logboek. Bevat geen React of opslag, zodat alles los te testen is. */

export type LogEntry = {
  id: string;
  exerciseId: string;
  /** Lokale datum als JJJJ-MM-DD. */
  date: string;
  /** Tijdstip van loggen in milliseconden. */
  ts: number;
  /** Kracht */
  weight?: number;
  reps?: number;
  /** Cardio */
  minutes?: number;
  km?: number;
};

export type Kind = 'kracht' | 'cardio';

const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

/** "vr 18 dec" of, met `long`, "Vrijdag 18 dec 2026". */
export function formatDate(key: string, long = false): string {
  const d = parseDateKey(key);
  const day = DAYS[d.getDay()];
  return long
    ? `${day[0].toUpperCase()}${day.slice(1)} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
    : `${day.slice(0, 2)} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Leest een getal zoals mensen het typen: "42,5" en "42.5" zijn allebei goed. */
export function parseNumber(text: string): number | undefined {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

/** Toont een getal met een komma en zonder overbodige nullen. */
export function formatNumber(n: number): string {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

export function describeEntry(e: LogEntry): string {
  if (e.minutes !== undefined) {
    const km = e.km ? ` · ${formatNumber(e.km)} km` : '';
    return `${formatNumber(e.minutes)} min${km}`;
  }
  const reps = e.reps ?? 0;
  return e.weight ? `${formatNumber(e.weight)} kg × ${reps}` : `${reps} herhalingen`;
}

type Invalid = { ok: false; error: string };
const invalid = (error: string): Invalid => ({ ok: false, error });

export function validateStrength(
  weightText: string,
  repsText: string,
): { ok: true; weight: number; reps: number } | Invalid {
  const reps = parseNumber(repsText);
  const weight = weightText.trim() === '' ? 0 : parseNumber(weightText);
  if (weight === undefined || weight > 1000) return invalid('Vul een geldig gewicht in.');
  if (reps === undefined || reps < 1 || reps > 1000 || !Number.isInteger(reps))
    return invalid('Vul het aantal herhalingen in.');
  return { ok: true, weight, reps };
}

export function validateCardio(
  minutesText: string,
  kmText: string,
): { ok: true; minutes: number; km?: number } | Invalid {
  const minutes = parseNumber(minutesText);
  const km = kmText.trim() === '' ? undefined : parseNumber(kmText);
  if (minutes === undefined || minutes <= 0 || minutes > 1440)
    return invalid('Vul het aantal minuten in.');
  if (kmText.trim() !== '' && (km === undefined || km > 1000))
    return invalid('Vul een geldige afstand in.');
  return { ok: true, minutes, km: km || undefined };
}

const byTime = (a: LogEntry, b: LogEntry) => a.ts - b.ts;

export function entriesFor(entries: LogEntry[], exerciseId: string): LogEntry[] {
  return entries.filter((e) => e.exerciseId === exerciseId).sort(byTime);
}

/** De sets van de laatste dag vóór `before` waarop deze oefening gedaan is. */
export function previousSession(
  entries: LogEntry[],
  exerciseId: string,
  before: string,
): LogEntry[] {
  const older = entriesFor(entries, exerciseId).filter((e) => e.date < before);
  if (older.length === 0) return [];
  const last = older.reduce((max, e) => (e.date > max ? e.date : max), older[0].date);
  return older.filter((e) => e.date === last);
}

export type Sessions = { date: string; entries: LogEntry[] }[];

/** Alle dagen waarop deze oefening gedaan is, nieuwste eerst. */
export function sessionsFor(entries: LogEntry[], exerciseId: string): Sessions {
  const map = new Map<string, LogEntry[]>();
  for (const e of entriesFor(entries, exerciseId)) {
    map.set(e.date, [...(map.get(e.date) ?? []), e]);
  }
  return [...map.entries()]
    .map(([date, list]) => ({ date, entries: list }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export type Record = { label: string; date: string };

/** Persoonlijk record: zwaarste set (bij gelijk gewicht de meeste herhalingen) of langste cardiosessie. */
export function personalRecord(
  entries: LogEntry[],
  exerciseId: string,
  kind: Kind,
): Record | undefined {
  const list = entriesFor(entries, exerciseId);
  if (list.length === 0) return undefined;
  if (kind === 'cardio') {
    const best = list.reduce((a, b) => ((b.minutes ?? 0) > (a.minutes ?? 0) ? b : a));
    return { label: describeEntry(best), date: best.date };
  }
  const best = list.reduce((a, b) => {
    const [aw, bw] = [a.weight ?? 0, b.weight ?? 0];
    if (bw !== aw) return bw > aw ? b : a;
    return (b.reps ?? 0) > (a.reps ?? 0) ? b : a;
  });
  return { label: describeEntry(best), date: best.date };
}

export type Point = { date: string; value: number };

/**
 * Eén punt per trainingsdag, oudste eerst.
 * Kracht: zwaarste gewicht van de dag (of meeste herhalingen als er nooit gewicht gebruikt is).
 * Cardio: totaal aantal minuten van de dag.
 */
export function progressSeries(
  entries: LogEntry[],
  exerciseId: string,
  kind: Kind,
): { unit: string; points: Point[] } {
  const sessions = sessionsFor(entries, exerciseId).reverse();
  if (kind === 'cardio') {
    return {
      unit: 'min',
      points: sessions.map((s) => ({
        date: s.date,
        value: s.entries.reduce((sum, e) => sum + (e.minutes ?? 0), 0),
      })),
    };
  }
  const weighted = sessions.some((s) => s.entries.some((e) => (e.weight ?? 0) > 0));
  return {
    unit: weighted ? 'kg' : 'herh.',
    points: sessions.map((s) => ({
      date: s.date,
      value: Math.max(...s.entries.map((e) => (weighted ? (e.weight ?? 0) : (e.reps ?? 0)))),
    })),
  };
}

/** Alle trainingsdagen, nieuwste eerst, met de oefeningen in de volgorde waarin ze gedaan zijn. */
export function workoutDays(
  entries: LogEntry[],
): { date: string; exerciseIds: string[]; sets: number }[] {
  const map = new Map<string, LogEntry[]>();
  for (const e of [...entries].sort(byTime)) map.set(e.date, [...(map.get(e.date) ?? []), e]);
  return [...map.entries()]
    .map(([date, list]) => ({
      date,
      exerciseIds: [...new Set(list.map((e) => e.exerciseId))],
      sets: list.length,
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Maandag van de week waarin `d` valt. */
export function weekStart(d: Date): Date {
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

/** Aantal trainingsdagen in de week (maandag tot zondag) van `today`. */
export function daysThisWeek(entries: LogEntry[], today: Date): number {
  const from = dateKey(weekStart(today));
  const end = weekStart(today);
  end.setDate(end.getDate() + 6);
  const to = dateKey(end);
  return new Set(entries.filter((e) => e.date >= from && e.date <= to).map((e) => e.date)).size;
}

/** Controleert of opgeslagen gegevens de juiste vorm hebben; ongeldige regels vallen weg. */
export function sanitizeEntries(raw: unknown): LogEntry[] {
  if (!Array.isArray(raw)) return [];
  const num = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined;
  const out: LogEntry[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const e = r as { [key: string]: unknown };
    if (typeof e.id !== 'string' || typeof e.exerciseId !== 'string') continue;
    if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
    if (typeof e.ts !== 'number' || !Number.isFinite(e.ts)) continue;
    const entry: LogEntry = {
      id: e.id,
      exerciseId: e.exerciseId,
      date: e.date,
      ts: e.ts,
    };
    const [weight, reps, minutes, km] = [num(e.weight), num(e.reps), num(e.minutes), num(e.km)];
    if (minutes !== undefined) {
      entry.minutes = minutes;
      if (km !== undefined) entry.km = km;
    } else if (reps !== undefined) {
      entry.reps = reps;
      entry.weight = weight ?? 0;
    } else continue;
    out.push(entry);
  }
  return out;
}

/** Is deze nieuwe set of sessie beter dan alles wat al gelogd is? De allereerste keer telt niet als record. */
export function isNewRecord(
  entries: LogEntry[],
  exerciseId: string,
  candidate: { weight?: number; reps?: number; minutes?: number },
): boolean {
  const list = entriesFor(entries, exerciseId);
  if (list.length === 0) return false;
  if (candidate.minutes !== undefined) {
    return candidate.minutes > Math.max(...list.map((e) => e.minutes ?? 0));
  }
  const weight = candidate.weight ?? 0;
  const reps = candidate.reps ?? 0;
  const bestWeight = Math.max(...list.map((e) => e.weight ?? 0));
  if (weight !== bestWeight) return weight > bestWeight;
  const bestReps = Math.max(
    ...list.filter((e) => (e.weight ?? 0) === bestWeight).map((e) => e.reps ?? 0),
  );
  return reps > bestReps;
}

/** Weken van een maand, maandag eerst. Lege vakjes zijn `null`. `month` telt vanaf 0. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array((first.getDay() + 6) % 7).fill(null);
  for (let d = 1; d <= days; d++) cells.push(dateKey(new Date(year, month, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export const MONTH_NAMES = [
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
];

/** Past een gewicht aan met een stap en blijft op of boven nul. Lege of ongeldige tekst telt als 0. */
export function stepWeight(text: string, step: number): string {
  const current = parseNumber(text) ?? 0;
  return formatNumber(Math.max(0, Math.min(1000, current + step)));
}

/** Past een getal aan met een stap en houdt het tussen `min` en `max`. Lege tekst telt als 0. */
export function stepNumber(text: string, step: number, min: number, max: number): string {
  const current = parseNumber(text) ?? 0;
  return formatNumber(Math.max(min, Math.min(max, current + step)));
}

/** Past het aantal herhalingen aan met een stap; blijft een geheel getal van minstens 1. */
export function stepReps(text: string, step: number): string {
  const current = Math.round(parseNumber(text) ?? 0);
  return String(Math.max(1, Math.min(1000, current + step)));
}

/** "1 training" of "3 trainingen": het aantal met het juiste enkelvoud of meervoud. */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** "1:05" voor 65 seconden. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
