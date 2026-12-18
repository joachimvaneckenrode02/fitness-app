/** Koppelt de spiernamen uit de oefeningen aan de zones van de lichaamskaart. */

export type Region =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'hipflexors'
  | 'quads'
  | 'adductors'
  | 'calves'
  | 'traps'
  | 'upperback'
  | 'lats'
  | 'lowerback'
  | 'glutes'
  | 'hamstrings';

export const ALL_REGIONS: Region[] = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'hipflexors',
  'quads',
  'adductors',
  'calves',
  'traps',
  'upperback',
  'lats',
  'lowerback',
  'glutes',
  'hamstrings',
];

const LEGS: Region[] = ['quads', 'hamstrings', 'glutes', 'calves'];

const BY_NAME: { [name: string]: Region[] } = {
  quadriceps: ['quads'],
  bilspieren: ['glutes'],
  'bilspieren (zijkant)': ['glutes'],
  'buitenkant dij': ['glutes'],
  hamstrings: ['hamstrings'],
  kuiten: ['calves'],
  borst: ['chest'],
  'borst (bovenkant)': ['chest'],
  'borst (onderkant)': ['chest'],
  'bovenste borst': ['chest'],
  triceps: ['triceps'],
  schouders: ['shoulders'],
  'voorste schouder': ['shoulders'],
  'achterste schouder': ['shoulders'],
  'zijkant schouder': ['shoulders'],
  'schouders (zijkant)': ['shoulders'],
  'schouders (voorkant)': ['shoulders'],
  'achterkant schouders': ['shoulders'],
  rotatorenmanchet: ['shoulders'],
  'brede rugspier': ['lats'],
  biceps: ['biceps'],
  middenrug: ['upperback'],
  bovenrug: ['upperback'],
  trapezius: ['traps'],
  onderarmen: ['forearms'],
  onderrug: ['lowerback'],
  buikspieren: ['abs'],
  'rechte buikspier': ['abs'],
  'onderste buikspieren': ['abs'],
  'schuine buikspieren': ['obliques'],
  core: ['abs', 'obliques', 'lowerback'],
  benen: LEGS,
  'binnenkant dij': ['adductors'],
  'binnenkant bovenbenen': ['adductors'],
  rug: ['lats', 'upperback', 'lowerback'],
  heupbuigers: ['hipflexors'],
  armen: ['biceps', 'triceps', 'forearms'],
  'hele lichaam': ALL_REGIONS,
  // Geen spier om te tonen op de kaart.
  conditie: [],
  'hart en longen': [],
};

/** Zones voor één spiernaam; undefined als de naam onbekend is. */
export function regionsFor(name: string): Region[] | undefined {
  return BY_NAME[name.trim().toLowerCase()];
}

/** Welke zones een oefening vooral (primary) en ook (secondary) traint. */
export function muscleRegions(
  primary: string[],
  secondary: string[],
): { primary: Set<Region>; secondary: Set<Region> } {
  const first = new Set<Region>(primary.flatMap((n) => regionsFor(n) ?? []));
  const second = new Set<Region>(
    secondary.flatMap((n) => regionsFor(n) ?? []).filter((r) => !first.has(r)),
  );
  return { primary: first, secondary: second };
}
