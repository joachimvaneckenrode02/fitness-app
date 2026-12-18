/** Back-up van alle gegevens als tekst (JSON). Bevat geen React of opslag. */
import { sanitizeMeasurements, type Measurement } from './body';
import { sanitizeEntries, type LogEntry } from './log';
import { sanitizeRoutines, type Routine } from './routines';

export type BackupData = {
  entries: LogEntry[];
  notes: { [exerciseId: string]: string };
  measurements: Measurement[];
  routines: Routine[];
};

const APP = 'fitness-app';
const VERSION = 1;

export function sanitizeNotes(raw: unknown): { [exerciseId: string]: string } {
  const out: { [exerciseId: string]: string } = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string' && v.trim() !== '') out[k] = v.slice(0, 200);
    }
  }
  return out;
}

export function makeBackup(data: BackupData, now: Date): string {
  return JSON.stringify({ app: APP, version: VERSION, exported: now.toISOString(), ...data });
}

/** Controleert een geplakte back-up. Onbekende of beschadigde onderdelen worden overgeslagen. */
export function parseBackup(
  text: string,
  known: (exerciseId: string) => boolean,
): { ok: true; data: BackupData } | { ok: false; error: string } {
  const trimmed = text.trim();
  if (trimmed === '') return { ok: false, error: 'Plak eerst de tekst van je back-up.' };
  let raw: unknown;
  try {
    raw = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'Dit is geen geldige back-up. Plak de volledige tekst, van { tot en met }.',
    };
  }
  if (!raw || typeof raw !== 'object' || (raw as { app?: unknown }).app !== APP) {
    return { ok: false, error: 'Deze tekst is geen back-up van deze app.' };
  }
  const r = raw as { [k: string]: unknown };
  if (typeof r.version !== 'number' || r.version > VERSION) {
    return {
      ok: false,
      error: 'Deze back-up komt uit een nieuwere versie van de app. Werk de app eerst bij.',
    };
  }
  return {
    ok: true,
    data: {
      entries: sanitizeEntries(r.entries),
      notes: sanitizeNotes(r.notes),
      measurements: sanitizeMeasurements(r.measurements),
      routines: sanitizeRoutines(r.routines, known),
    },
  };
}
