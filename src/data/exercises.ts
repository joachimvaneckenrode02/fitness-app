import type { AnimDef, Prop, Ref } from '@/animation/figure';

export type EquipmentGroup =
  | 'Cardio'
  | 'Toestellen: benen en billen'
  | 'Toestellen: bovenlichaam'
  | 'Kabeltoestellen'
  | 'Vrije gewichten';

export const GROUP_ORDER: EquipmentGroup[] = [
  'Toestellen: benen en billen',
  'Toestellen: bovenlichaam',
  'Kabeltoestellen',
  'Vrije gewichten',
  'Cardio',
];

export type Exercise = {
  id: string;
  name: string;
  /** Toesteltype, zoals het in de gym op het toestel staat. */
  equipment: string;
  group: EquipmentGroup;
  kind: 'kracht' | 'cardio';
  primary: string[];
  secondary: string[];
  setup: string[];
  steps: string[];
  mistakes: string[];
  anim: AnimDef;
};

// Herbruikbare onderdelen van toestellen
const seat = (x: number, y: number, backTop: [number, number]): Prop[] => [
  { k: 'line', a: [x - 8, y + 5], b: [x + 14, y + 5], w: 4 },
  { k: 'line', a: [x - 8, y + 5], b: backTop, w: 4 },
  { k: 'line', a: [x + 2, y + 6], b: [x + 2, 110], w: 3 },
];
const stack = (x: number): Prop[] => [
  { k: 'rect', x, y: 44, w: 12, h: 66 },
  { k: 'rect', x: x + 2, y: 74, w: 8, h: 34, c: 'accent' },
];
const barbell = (at: Ref, plate: number): Prop[] => [
  { k: 'circle', at, r: plate, c: 'accent', front: true },
  { k: 'circle', at, r: 2.5, c: 'gear', front: true },
];

export const EXERCISES: Exercise[] = [
  {
    id: 'leg-press',
    name: 'Leg press',
    equipment: 'Leg press',
    group: 'Toestellen: benen en billen',
    kind: 'kracht',
    primary: ['Quadriceps', 'Bilspieren'],
    secondary: ['Hamstrings', 'Kuiten'],
    setup: [
      'Stel de zitting zo in dat je knieën in de beginpositie ongeveer 90 graden gebogen zijn.',
      'Zet je voeten op heupbreedte in het midden van de voetplaat.',
      'Druk je onderrug en billen tegen de rugleuning en neem de handgrepen vast.',
    ],
    steps: [
      'Duw de plaat weg door je hielen tot je benen bijna gestrekt zijn.',
      'Hou je knieën licht gebogen op het eindpunt.',
      'Laat de plaat gecontroleerd terugkomen tot je knieën weer 90 graden gebogen zijn.',
      'Adem uit bij het duwen en in bij het terugkomen.',
    ],
    mistakes: [
      'Knieën volledig op slot zetten op het eindpunt.',
      'Knieën naar binnen laten vallen.',
      'Billen los laten komen van de zitting omdat je te diep gaat.',
    ],
    anim: {
      from: { hip: [36, 88], torso: 205, arm: { u: 10, l: 50 }, leg: { to: [66, 70], bend: -1 } },
      to: { hip: [36, 88], torso: 205, arm: { u: 10, l: 50 }, leg: { to: [80, 70], bend: -1 } },
      props: [
        { k: 'line', a: [26, 94], b: [48, 94], w: 4 },
        { k: 'line', a: [26, 94], b: [10, 58], w: 4 },
        { k: 'line', a: [20, 110], b: [104, 110], w: 3 },
        { k: 'line', a: [36, 95], b: [36, 110], w: 3 },
        { k: 'line', a: { j: 'foot', dx: 5, dy: -14 }, b: { j: 'foot', dx: 5, dy: 8 }, w: 4, c: 'accent', front: true },
        { k: 'line', a: { j: 'foot', dx: 6, dy: 0 }, b: [104, 96], w: 3 },
        { k: 'line', a: [104, 96], b: [104, 110], w: 3 },
      ],
    },
  },
  {
    id: 'leg-extension',
    name: 'Leg extension',
    equipment: 'Leg extension',
    group: 'Toestellen: benen en billen',
    kind: 'kracht',
    primary: ['Quadriceps'],
    secondary: [],
    setup: [
      'Stel de rugleuning zo in dat je knieholtes tegen de rand van de zitting komen.',
      'Zet het kussen net boven je enkels, op je scheenbeen.',
      'Je knie ligt op dezelfde hoogte als het draaipunt van het toestel.',
    ],
    steps: [
      'Neem de handgrepen vast en hou je rug tegen de leuning.',
      'Strek je benen tot ze bijna recht zijn en span je bovenbenen even aan.',
      'Laat het gewicht langzaam zakken tot de beginpositie.',
    ],
    mistakes: [
      'Het gewicht omhoog zwaaien in plaats van gecontroleerd strekken.',
      'Billen van de zitting tillen.',
      'Het gewicht laten vallen op de terugweg.',
    ],
    anim: {
      from: { hip: [44, 70], torso: 188, arm: { u: 5, l: 35 }, leg: { u: 88, l: -8 } },
      to: { hip: [44, 70], torso: 188, arm: { u: 5, l: 35 }, leg: { u: 88, l: 78 } },
      props: [
        ...seat(44, 70, [32, 36]),
        ...stack(8),
        { k: 'line', a: { j: 'knee', dy: 5 }, b: { j: 'foot', dx: 5, dy: -1 }, w: 2.5 },
        { k: 'circle', at: { j: 'foot', dx: 6, dy: -3 }, r: 4.5, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'leg-curl',
    name: 'Leg curl (zittend)',
    equipment: 'Leg curl',
    group: 'Toestellen: benen en billen',
    kind: 'kracht',
    primary: ['Hamstrings'],
    secondary: ['Kuiten'],
    setup: [
      'Stel de rugleuning in zodat je knie ter hoogte van het draaipunt ligt.',
      'Het onderste kussen komt achter je enkels, net boven je hielen.',
      'Klem het bovenste kussen stevig op je bovenbenen.',
    ],
    steps: [
      'Begin met je benen bijna gestrekt voor je.',
      'Buig je knieën en trek je hielen zo ver mogelijk onder de zitting.',
      'Hou even vast en laat langzaam terugkomen.',
    ],
    mistakes: [
      'Je onderrug hol trekken om meer kracht te zetten.',
      'De benen snel terug laten schieten.',
      'Maar een klein stukje van de beweging maken.',
    ],
    anim: {
      from: { hip: [44, 70], torso: 188, arm: { u: 5, l: 35 }, leg: { u: 88, l: 72 } },
      to: { hip: [44, 70], torso: 188, arm: { u: 5, l: 35 }, leg: { u: 88, l: -25 } },
      props: [
        ...seat(44, 70, [32, 36]),
        ...stack(8),
        { k: 'line', a: { j: 'knee', dy: 5 }, b: { j: 'foot', dx: -3, dy: 4 }, w: 2.5 },
        { k: 'circle', at: { j: 'foot', dx: -4, dy: 4 }, r: 4.5, c: 'accent', front: true },
        { k: 'circle', at: { j: 'knee', dx: -8, dy: -7 }, r: 4, c: 'gear', front: true },
      ],
    },
  },
  {
    id: 'chest-press',
    name: 'Chest press',
    equipment: 'Chest press',
    group: 'Toestellen: bovenlichaam',
    kind: 'kracht',
    primary: ['Borst'],
    secondary: ['Triceps', 'Voorste schouder'],
    setup: [
      'Stel de zitting zo in dat de handgrepen ter hoogte van het midden van je borst komen.',
      'Zet je voeten plat op de grond en je rug en hoofd tegen de leuning.',
      'Trek je schouderbladen licht naar achteren en naar beneden.',
    ],
    steps: [
      'Duw de handgrepen recht naar voren tot je armen bijna gestrekt zijn.',
      'Hou je polsen recht en je ellebogen iets lager dan je schouders.',
      'Laat de handgrepen langzaam terugkomen tot je handen naast je borst zijn.',
    ],
    mistakes: [
      'Schouders naar voren laten rollen bij het duwen.',
      'Ellebogen op slot zetten.',
      'Rug los van de leuning duwen.',
    ],
    anim: {
      from: { hip: [44, 80], torso: 186, arm: { to: [54, 56] }, leg: { u: 86, l: 2 } },
      to: { hip: [44, 80], torso: 186, arm: { to: [70, 56] }, leg: { u: 86, l: 2 } },
      props: [
        ...seat(44, 80, [34, 42]),
        ...stack(100),
        { k: 'line', a: [34, 16], b: [106, 16], w: 3 },
        { k: 'line', a: [34, 16], b: [34, 44], w: 3 },
        { k: 'line', a: [62, 16], b: { j: 'hand', dx: 1 }, w: 3, front: true },
        { k: 'circle', at: { j: 'hand' }, r: 3, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'shoulder-press',
    name: 'Shoulder press',
    equipment: 'Shoulder press',
    group: 'Toestellen: bovenlichaam',
    kind: 'kracht',
    primary: ['Schouders'],
    secondary: ['Triceps'],
    setup: [
      'Stel de zitting zo in dat de handgrepen ter hoogte van je schouders komen.',
      'Zit rechtop met je rug tegen de leuning en je voeten plat op de grond.',
    ],
    steps: [
      'Neem de handgrepen vast met je ellebogen recht onder je polsen.',
      'Duw de handgrepen recht omhoog tot je armen bijna gestrekt zijn.',
      'Laat ze gecontroleerd zakken tot je handen weer op schouderhoogte zijn.',
    ],
    mistakes: [
      'Je onderrug hol trekken tijdens het duwen.',
      'Schouders optrekken naar je oren.',
      'Maar halve herhalingen maken.',
    ],
    anim: {
      from: { hip: [48, 80], torso: 182, arm: { to: [60, 49] }, leg: { u: 86, l: 2 } },
      to: { hip: [48, 80], torso: 182, arm: { to: [57, 22] }, leg: { u: 86, l: 2 } },
      props: [
        ...seat(48, 80, [40, 40]),
        ...stack(8),
        { k: 'line', a: { j: 'hand', dx: -5 }, b: { j: 'hand', dx: 5 }, w: 3, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'lat-pulldown',
    name: 'Lat pulldown',
    equipment: 'Lat pulldown',
    group: 'Toestellen: bovenlichaam',
    kind: 'kracht',
    primary: ['Brede rugspier'],
    secondary: ['Biceps', 'Achterste schouder'],
    setup: [
      'Stel het kniekussen zo in dat je bovenbenen stevig vastzitten.',
      'Neem de stang iets breder dan schouderbreedte vast, handpalmen van je weg.',
      'Ga zitten met gestrekte armen en leun heel licht naar achteren.',
    ],
    steps: [
      'Trek je schouders eerst naar beneden.',
      'Trek de stang naar de bovenkant van je borst en stuur je ellebogen naar je heupen.',
      'Knijp je schouderbladen even samen.',
      'Laat de stang langzaam teruggaan tot je armen gestrekt zijn.',
    ],
    mistakes: [
      'Ver naar achteren hangen en met je lichaam zwaaien.',
      'De stang achter je nek trekken.',
      'Alleen met je armen trekken in plaats van met je rug.',
    ],
    anim: {
      from: { hip: [50, 80], torso: 183, arm: { to: [56, 22] }, leg: { u: 86, l: 2 } },
      to: { hip: [50, 80], torso: 190, arm: { to: [56, 47] }, leg: { u: 86, l: 2 } },
      props: [
        { k: 'line', a: [42, 85], b: [64, 85], w: 4 },
        { k: 'line', a: [52, 86], b: [52, 110], w: 3 },
        { k: 'line', a: [20, 6], b: [20, 110], w: 3 },
        { k: 'line', a: [20, 6], b: [60, 6], w: 3 },
        { k: 'rect', x: 14, y: 60, w: 12, h: 48, c: 'accent' },
        { k: 'circle', at: [56, 8], r: 3 },
        { k: 'circle', at: [66, 74], r: 4, front: true },
        { k: 'line', a: [56, 8], b: { j: 'hand' }, w: 1.5, front: true },
        { k: 'circle', at: { j: 'hand' }, r: 3, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'seated-row',
    name: 'Seated row',
    equipment: 'Seated row',
    group: 'Toestellen: bovenlichaam',
    kind: 'kracht',
    primary: ['Middenrug'],
    secondary: ['Brede rugspier', 'Biceps', 'Achterste schouder'],
    setup: [
      'Zet je voeten op de voetsteunen met je knieën licht gebogen.',
      'Neem de handgreep vast en ga rechtop zitten met gestrekte armen.',
    ],
    steps: [
      'Hou je borst vooruit en je rug recht.',
      'Trek de handgreep naar je navel en stuur je ellebogen dicht langs je lichaam naar achteren.',
      'Knijp je schouderbladen samen.',
      'Strek je armen langzaam terug zonder je rug bol te maken.',
    ],
    mistakes: [
      'Met je bovenlichaam heen en weer wiegen.',
      'Schouders optrekken.',
      'Je rug bol laten worden bij het terugkomen.',
    ],
    anim: {
      from: { hip: [40, 84], torso: 176, arm: { to: [68, 64] }, leg: { to: [78, 98], bend: -1 } },
      to: { hip: [40, 84], torso: 184, arm: { to: [50, 68] }, leg: { to: [78, 98], bend: -1 } },
      props: [
        { k: 'line', a: [30, 89], b: [52, 89], w: 4 },
        { k: 'line', a: [40, 90], b: [40, 110], w: 3 },
        { k: 'line', a: [86, 90], b: [84, 108], w: 4 },
        ...stack(100),
        { k: 'circle', at: [100, 66], r: 3 },
        { k: 'line', a: [100, 66], b: { j: 'hand' }, w: 1.5, front: true },
        { k: 'circle', at: { j: 'hand' }, r: 3, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'triceps-pushdown',
    name: 'Triceps pushdown',
    equipment: 'Kabelstation',
    group: 'Kabeltoestellen',
    kind: 'kracht',
    primary: ['Triceps'],
    secondary: [],
    setup: [
      'Zet de katrol helemaal bovenaan en bevestig een touw of rechte stang.',
      'Ga dicht bij de kabel staan, voeten op heupbreedte, knieën licht gebogen.',
      'Leun heel licht naar voren en klem je ellebogen tegen je zij.',
    ],
    steps: [
      'Begin met je onderarmen iets boven horizontaal.',
      'Duw de stang naar beneden tot je armen gestrekt zijn. Alleen je onderarmen bewegen.',
      'Span je triceps even aan en laat de stang langzaam terugkomen.',
    ],
    mistakes: [
      'Ellebogen naar voren en achteren laten bewegen.',
      'Met je schouders en lichaamsgewicht meeduwen.',
      'De stang te hoog laten terugkomen.',
    ],
    anim: {
      from: { plant: [44, 108], torso: 170, arm: { u: 4, l: 118 }, leg: { u: 6, l: -6 } },
      to: { plant: [44, 108], torso: 170, arm: { u: 4, l: 12 }, leg: { u: 6, l: -6 } },
      props: [
        { k: 'line', a: [92, 6], b: [92, 110], w: 3 },
        { k: 'line', a: [70, 6], b: [92, 6], w: 3 },
        { k: 'rect', x: 86, y: 62, w: 12, h: 46, c: 'accent' },
        { k: 'circle', at: [70, 8], r: 3 },
        { k: 'line', a: [70, 8], b: { j: 'hand' }, w: 1.5, front: true },
        { k: 'circle', at: { j: 'hand' }, r: 3, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'dumbbell-curl',
    name: 'Bicepscurl met dumbbells',
    equipment: 'Dumbbells',
    group: 'Vrije gewichten',
    kind: 'kracht',
    primary: ['Biceps'],
    secondary: ['Onderarmen'],
    setup: [
      'Ga rechtop staan met in elke hand een dumbbell, armen gestrekt naast je lichaam.',
      'Draai je handpalmen naar voren en hou je ellebogen tegen je zij.',
    ],
    steps: [
      'Buig je ellebogen en breng de dumbbells naar je schouders.',
      'Hou je bovenarmen stil. Alleen je onderarmen bewegen.',
      'Laat de dumbbells langzaam zakken tot je armen weer gestrekt zijn.',
    ],
    mistakes: [
      'Met je rug zwaaien om het gewicht omhoog te krijgen.',
      'Ellebogen naar voren laten komen.',
      'De dumbbells laten vallen in plaats van gecontroleerd te zakken.',
    ],
    anim: {
      from: { plant: [56, 108], torso: 180, arm: { u: 2, l: 12 }, leg: { u: 3, l: -3 } },
      to: { plant: [56, 108], torso: 180, arm: { u: 2, l: 150 }, leg: { u: 3, l: -3 } },
      props: [
        { k: 'line', a: { j: 'hand', dx: -5 }, b: { j: 'hand', dx: 5 }, w: 2.5, front: true },
        { k: 'circle', at: { j: 'hand', dx: -6 }, r: 4, c: 'accent', front: true },
        { k: 'circle', at: { j: 'hand', dx: 6 }, r: 4, c: 'accent', front: true },
      ],
    },
  },
  {
    id: 'squat',
    name: 'Squat met halterstang',
    equipment: 'Squat rack',
    group: 'Vrije gewichten',
    kind: 'kracht',
    primary: ['Quadriceps', 'Bilspieren'],
    secondary: ['Hamstrings', 'Onderrug', 'Buikspieren'],
    setup: [
      'Leg de stang in het rek net onder schouderhoogte en zet de veiligheidssteunen op heuphoogte.',
      'Stap onder de stang en leg ze op je bovenrug, niet in je nek.',
      'Til de stang uit het rek, zet een stap achteruit en zet je voeten iets breder dan je heupen.',
    ],
    steps: [
      'Adem in, span je buik aan en hou je borst omhoog.',
      'Zak door je heupen en knieën alsof je op een stoel gaat zitten.',
      'Ga tot je bovenbenen minstens evenwijdig zijn met de grond.',
      'Duw jezelf door je hele voet weer omhoog en adem uit.',
    ],
    mistakes: [
      'Knieën naar binnen laten vallen.',
      'Hielen van de grond laten komen.',
      'Je rug bol maken onderaan.',
    ],
    anim: {
      from: { plant: [56, 108], torso: 177, arm: { u: -35, l: 165 }, leg: { u: 3, l: -3 } },
      to: { plant: [56, 108], torso: 148, arm: { u: -35, l: 165 }, leg: { u: 82, l: -26 } },
      props: [...barbell({ j: 'shoulder', dx: -4, dy: 1 }, 10)],
    },
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    equipment: 'Halterstang',
    group: 'Vrije gewichten',
    kind: 'kracht',
    primary: ['Hamstrings', 'Bilspieren', 'Onderrug'],
    secondary: ['Quadriceps', 'Bovenrug', 'Onderarmen'],
    setup: [
      'Ga met je voeten op heupbreedte staan, de stang boven het midden van je voeten.',
      'Buig door je heupen en knieën en neem de stang net buiten je benen vast.',
      'Maak je rug recht, borst omhoog, schouders net voor de stang.',
    ],
    steps: [
      'Adem in en span je buik aan.',
      'Duw de grond weg met je benen en hou de stang dicht tegen je lichaam.',
      'Strek je heupen tot je helemaal rechtop staat.',
      'Zak terug door eerst je heupen naar achteren te brengen en dan je knieën te buigen.',
    ],
    mistakes: [
      'Je rug bol maken tijdens het tillen.',
      'De stang ver van je lichaam laten wegdrijven.',
      'Bovenaan naar achteren overstrekken.',
    ],
    anim: {
      from: { plant: [50, 108], torso: 125, arm: { u: 0, l: 0 }, leg: { u: 75, l: -20 } },
      to: { plant: [50, 108], torso: 180, arm: { u: 0, l: 0 }, leg: { u: 2, l: -2 } },
      props: [...barbell({ j: 'hand' }, 11.5)],
    },
  },
  {
    id: 'bench-press',
    name: 'Bench press',
    equipment: 'Bankdrukbank',
    group: 'Vrije gewichten',
    kind: 'kracht',
    primary: ['Borst'],
    secondary: ['Triceps', 'Voorste schouder'],
    setup: [
      'Ga op de bank liggen met je ogen recht onder de stang.',
      'Zet je voeten plat op de grond en trek je schouderbladen samen.',
      'Neem de stang iets breder dan schouderbreedte vast.',
    ],
    steps: [
      'Til de stang uit de houders en breng ze boven je schouders.',
      'Laat de stang gecontroleerd zakken tot net boven het midden van je borst.',
      'Duw de stang terug omhoog tot je armen gestrekt zijn.',
      'Vraag bij zware gewichten iemand om te helpen.',
    ],
    mistakes: [
      'De stang op je borst laten stuiteren.',
      'Billen van de bank tillen.',
      'Ellebogen recht naar opzij laten wijzen in plaats van schuin naar je lichaam.',
    ],
    anim: {
      from: { hip: [72, 72], torso: -90, arm: { to: [42, 43] }, leg: { u: 62, l: 0 } },
      to: { hip: [72, 72], torso: -90, arm: { to: [47, 64] }, leg: { u: 62, l: 0 } },
      props: [
        { k: 'rect', x: 26, y: 76, w: 52, h: 5 },
        { k: 'line', a: [34, 81], b: [34, 110], w: 3 },
        { k: 'line', a: [70, 81], b: [70, 110], w: 3 },
        { k: 'line', a: [24, 44], b: [24, 110], w: 3 },
        ...barbell({ j: 'hand' }, 10),
      ],
    },
  },
  {
    id: 'treadmill-walk',
    name: 'Wandelen op de loopband',
    equipment: 'Loopband',
    group: 'Cardio',
    kind: 'cardio',
    primary: ['Conditie', 'Benen'],
    secondary: ['Bilspieren', 'Kuiten'],
    setup: [
      'Ga op de zijkanten van de band staan en maak de noodstopclip vast aan je kleding.',
      'Start de band op een lage snelheid en stap er dan op.',
      'Stel snelheid en helling in. Stevig wandelen is ongeveer 5 tot 6,5 km/u.',
    ],
    steps: [
      'Loop rechtop en kijk voor je uit, niet naar je voeten.',
      'Laat je armen ontspannen meezwaaien.',
      'Land op je hiel en rol af naar je tenen.',
      'Verlaag aan het einde de snelheid en wandel een paar minuten uit.',
    ],
    mistakes: [
      'Je vasthouden aan de handgrepen en naar achteren hangen.',
      'Te grote passen nemen.',
      'Van een draaiende band springen.',
    ],
    anim: {
      period: 1.3,
      from: {
        hip: [52, 60],
        torso: 176,
        arm: { u: -28, l: 5 },
        arm2: { u: 30, l: 65 },
        leg: { u: 28, l: 8 },
        leg2: { u: -18, l: -40 },
      },
      to: {
        hip: [52, 60],
        torso: 176,
        arm: { u: 30, l: 65 },
        arm2: { u: -28, l: 5 },
        leg: { u: -18, l: -40 },
        leg2: { u: 28, l: 8 },
      },
      ground: 110,
      props: [
        { k: 'rect', x: 20, y: 104, w: 80, h: 6 },
        { k: 'line', a: [94, 104], b: [100, 48], w: 3 },
        { k: 'line', a: [92, 46], b: [106, 42], w: 5, c: 'accent' },
        { k: 'line', a: [100, 60], b: [82, 60], w: 2.5 },
      ],
    },
  },
];

export const getExercise = (id: string) => EXERCISES.find((e) => e.id === id);
