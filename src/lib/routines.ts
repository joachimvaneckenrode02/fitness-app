/** Trainingsschema's: een naam met een vaste lijst oefeningen. Bevat geen React of opslag. */

export type Routine = {
  id: string;
  name: string;
  exerciseIds: string[];
};

export const MAX_ROUTINE_NAME = 40;

/** Voorbeeldschema's waarmee je meteen kunt starten. */
export const TEMPLATES: { name: string; text: string; exerciseIds: string[] }[] = [
  {
    name: 'Full body voor beginners',
    text: 'Zes toestellen die samen je hele lichaam trainen.',
    exerciseIds: [
      'leg-press',
      'chest-press',
      'lat-pulldown',
      'shoulder-press',
      'leg-curl',
      'ab-crunch-machine',
    ],
  },
  {
    name: 'Push: borst, schouders, triceps',
    text: 'Alle duwbewegingen op één dag.',
    exerciseIds: [
      'bench-press',
      'incline-dumbbell-press',
      'shoulder-press',
      'lateral-raise',
      'triceps-pushdown',
    ],
  },
  {
    name: 'Pull: rug en biceps',
    text: 'Alle trekbewegingen op één dag.',
    exerciseIds: ['lat-pulldown', 'seated-row', 'face-pull', 'dumbbell-curl', 'hammer-curl'],
  },
  {
    name: 'Benen en billen',
    text: 'Bovenbenen, billen en kuiten.',
    exerciseIds: ['squat', 'leg-press', 'leg-curl', 'hip-thrust', 'calf-raise'],
  },
];

export function validateRoutineName(
  text: string,
): { ok: true; name: string } | { ok: false; error: string } {
  const name = text.trim().replace(/\s+/g, ' ');
  if (name === '') return { ok: false, error: 'Geef het schema een naam.' };
  if (name.length > MAX_ROUTINE_NAME)
    return { ok: false, error: `De naam mag hoogstens ${MAX_ROUTINE_NAME} tekens lang zijn.` };
  return { ok: true, name };
}

/** Verplaatst een oefening één plaats omhoog (-1) of omlaag (1). */
export function moveItem(ids: string[], index: number, delta: -1 | 1): string[] {
  const target = index + delta;
  if (index < 0 || index >= ids.length || target < 0 || target >= ids.length) return ids;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Leest opgeslagen schema's in en gooit alles weg wat niet klopt. */
export function sanitizeRoutines(raw: unknown, known: (id: string) => boolean): Routine[] {
  if (!Array.isArray(raw)) return [];
  const out: Routine[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const { id, name, exerciseIds } = r as { [k: string]: unknown };
    if (typeof id !== 'string' || id === '' || seen.has(id)) continue;
    if (typeof name !== 'string' || name.trim() === '') continue;
    if (!Array.isArray(exerciseIds)) continue;
    const ids = [
      ...new Set(exerciseIds.filter((x): x is string => typeof x === 'string' && known(x))),
    ];
    seen.add(id);
    out.push({ id, name: name.trim().slice(0, MAX_ROUTINE_NAME), exerciseIds: ids });
  }
  return out;
}
