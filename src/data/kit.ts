import type { AnimDef, Joint, Limb, Pose, Prop, Pt, Ref } from '@/animation/figure';

import type { EquipmentGroup, Exercise } from './exercises';

/**
 * Bouwstenen om oefeningen en hun animaties kort te kunnen beschrijven.
 * Hoeken: 0 = naar beneden, 90 = naar voren (rechts), 180 = omhoog, -90 = naar achteren.
 */

export const G = {
  legs: 'Toestellen: benen en billen',
  upper: 'Toestellen: bovenlichaam',
  cable: 'Kabeltoestellen',
  free: 'Vrije gewichten',
  body: 'Lichaamsgewicht en functioneel',
  cardio: 'Cardio',
} as const satisfies Record<string, EquipmentGroup>;

/** Ledemaat via hoeken (boven- en onderdeel). */
export const U = (u: number, l: number): Limb => ({ u, l });
/** Ledemaat via een doelpunt voor hand of voet. */
export const T = (x: number, y: number, bend?: 1 | -1): Limb =>
  bend ? { to: [x, y], bend } : { to: [x, y] };
/** Punt dat met een gewricht meebeweegt. */
export const J = (j: Joint, dx = 0, dy = 0): Ref => ({ j, dx, dy });

/** Animatie uit een basishouding plus wat er aan het begin en het einde anders is. */
export const anim = (
  base: Partial<Pose>,
  from: Partial<Pose>,
  to: Partial<Pose>,
  props: Prop[] = [],
  extra: Partial<AnimDef> = {},
): AnimDef => ({
  from: { ...base, ...from } as Pose,
  to: { ...base, ...to } as Pose,
  props,
  ...extra,
});

// Basishoudingen
export const stand = (x = 54, y = 108): Partial<Pose> => ({
  plant: [x, y],
  torso: 180,
  arm: U(0, 0),
  leg: U(3, -3),
});
export const SIT: Partial<Pose> = { hip: [44, 80], torso: 186, arm: U(5, 35), leg: U(86, 2) };
export const LIE: Partial<Pose> = { hip: [72, 72], torso: -90, arm: T(42, 43), leg: U(62, 0) };
export const INCLINE: Partial<Pose> = { hip: [62, 82], torso: 215, leg: U(80, 5) };
export const BENT: Partial<Pose> = { plant: [50, 108], torso: 122, leg: U(28, -12) };
export const FRONT: Partial<Pose> = { hip: [60, 60], torso: 180, leg: U(7, 0) };
export const HANG: Partial<Pose> = { hip: [54, 74], torso: 178, arm: T(60, 15), leg: U(15, -85) };
export const SQUAT_UP: Partial<Pose> = { plant: [56, 108], torso: 177, leg: U(3, -3) };
export const SQUAT_DOWN: Partial<Pose> = { plant: [56, 108], torso: 148, leg: U(82, -26) };

// Toestellen en gewichten
export const seat = (x: number, y: number, backTop?: Pt): Prop[] => [
  { k: 'line', a: [x - 8, y + 5], b: [x + 14, y + 5], w: 4 },
  ...(backTop ? [{ k: 'line', a: [x - 8, y + 5], b: backTop, w: 4 } as Prop] : []),
  { k: 'line', a: [x + 2, y + 6], b: [x + 2, 110], w: 3 },
];
export const stack = (x: number): Prop[] => [
  { k: 'rect', x, y: 44, w: 12, h: 66 },
  { k: 'rect', x: x + 2, y: 74, w: 8, h: 34, c: 'accent' },
];
export const bench = (x: number, y: number, w: number): Prop[] => [
  { k: 'rect', x, y, w, h: 5 },
  { k: 'line', a: [x + 8, y + 5], b: [x + 8, 110], w: 3 },
  { k: 'line', a: [x + w - 8, y + 5], b: [x + w - 8, 110], w: 3 },
];
export const INCLINE_BENCH: Prop[] = [
  { k: 'line', a: [68, 88], b: [36, 44], w: 4 },
  { k: 'line', a: [60, 88], b: [78, 88], w: 4 },
  { k: 'line', a: [50, 70], b: [50, 112], w: 3 },
  { k: 'line', a: [72, 89], b: [72, 112], w: 3 },
];
export const mat = (y: number): Prop[] => [{ k: 'rect', x: 8, y, w: 104, h: 3 }];
export const RAILS: Prop[] = [
  { k: 'line', a: [30, 6], b: [30, 110], w: 2.5 },
  { k: 'line', a: [90, 6], b: [90, 110], w: 2.5 },
  { k: 'line', a: [30, 6], b: [90, 6], w: 2.5 },
];
/** Halterschijf (zijaanzicht van een halterstang). */
export const plate = (at: Ref, r: number): Prop[] => [
  { k: 'circle', at, r, c: 'accent', front: true },
  { k: 'circle', at, r: 2.5, c: 'gear', front: true },
];
/** Dumbbell in zijaanzicht. */
export const db = (j: Joint = 'hand'): Prop[] => [
  { k: 'line', a: J(j, -5), b: J(j, 5), w: 2.5, front: true },
  { k: 'circle', at: J(j, -6), r: 4, c: 'accent', front: true },
  { k: 'circle', at: J(j, 6), r: 4, c: 'accent', front: true },
];
/** Dumbbells in vooraanzicht, één in elke hand. */
export const DB_FRONT: Prop[] = [
  { k: 'circle', at: J('hand'), r: 4, c: 'accent', front: true },
  { k: 'circle', at: J('hand2'), r: 4, c: 'accent', front: true },
];
export const ball = (r = 5, j: Joint = 'hand'): Prop[] => [
  { k: 'circle', at: J(j), r, c: 'accent', front: true },
];
/** Kabeltoren met gewichtenstapel. */
export const tower = (x: number): Prop[] => [
  { k: 'line', a: [x, 6], b: [x, 110], w: 3 },
  { k: 'rect', x: x - 6, y: 62, w: 12, h: 46, c: 'accent' },
];
/** Kabel van een katrol naar de hand (of voet). */
export const cable = (from: Pt, j: Joint = 'hand'): Prop[] => [
  { k: 'circle', at: from, r: 3 },
  { k: 'line', a: from, b: J(j), w: 1.5, front: true },
  { k: 'circle', at: J(j), r: 3, c: 'accent', front: true },
];
export const line = (a: Ref, b: Ref, w = 3, c?: 'accent', front = false): Prop => ({
  k: 'line',
  a,
  b,
  w,
  ...(c ? { c } : {}),
  ...(front ? { front } : {}),
});
export const dot = (at: Ref, r: number, c?: 'accent', front = true): Prop => ({
  k: 'circle',
  at,
  r,
  ...(c ? { c } : {}),
  front,
});
export const box = (x: number, y: number, w: number, h: number, c?: 'accent'): Prop => ({
  k: 'rect',
  x,
  y,
  w,
  h,
  ...(c ? { c } : {}),
});

/** Eén oefening in korte vorm. */
export const ex = (
  id: string,
  name: string,
  equipment: string,
  group: EquipmentGroup,
  primary: string[],
  secondary: string[],
  setup: string[],
  steps: string[],
  mistakes: string[],
  animation: AnimDef,
  kind: 'kracht' | 'cardio' = 'kracht',
): Exercise => ({
  id,
  name,
  equipment,
  group,
  kind,
  primary,
  secondary,
  setup,
  steps,
  mistakes,
  anim: animation,
});
