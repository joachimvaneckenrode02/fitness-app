/**
 * Eigen animatiesysteem: een getekend figuur in zijaanzicht (naar rechts kijkend)
 * op een canvas van 120 x 120, met het toestel erbij. Een animatie bestaat uit
 * twee houdingen (begin en einde) waartussen vloeiend heen en weer bewogen wordt.
 *
 * Hoeken zijn in graden: 0 = recht naar beneden, 90 = naar voren (rechts),
 * 180 = recht omhoog, -90 = naar achteren.
 */

export type Pt = [number, number];

/** Een ledemaat via hoeken (boven- en onderdeel) of via een doelpunt (IK). */
export type Limb = { u: number; l: number } | { to: Pt; bend?: 1 | -1 };

export type Pose = {
  /** Positie van de heup. Weglaten als `plant` gebruikt wordt. */
  hip?: Pt;
  /** Voet die op de grond blijft; de heup wordt hieruit berekend (been met hoeken). */
  plant?: Pt;
  torso: number;
  arm: Limb;
  leg: Limb;
  /** Arm en been aan de verre kant, alleen nodig als ze anders bewegen. */
  arm2?: Limb;
  leg2?: Limb;
  /** Richting van de voet (hiel naar tenen); standaard 90 = plat naar voren. */
  toe?: number;
};

export type Joint =
  | 'head'
  | 'shoulder'
  | 'elbow'
  | 'hand'
  | 'hand2'
  | 'elbow2'
  | 'knee2'
  | 'hip'
  | 'knee'
  | 'foot'
  | 'foot2';

export type Ref = Pt | { j: Joint; dx?: number; dy?: number };

export type Role = 'body' | 'bodyFar' | 'gear' | 'accent' | 'ground';

export type Prop =
  | { k: 'line'; a: Ref; b: Ref; w?: number; c?: Role; front?: boolean }
  | {
      k: 'circle';
      at: Ref;
      r: number;
      c?: Role;
      fill?: boolean;
      front?: boolean;
    }
  | { k: 'rect'; x: number; y: number; w: number; h: number; c?: Role };

export type AnimDef = {
  from: Pose;
  to: Pose;
  props?: Prop[];
  /** Duur van een volledige herhaling in seconden. */
  period?: number;
  /** Vooraanzicht: de verre arm en het verre been zijn het spiegelbeeld van de nabije. */
  mirror?: boolean;
  /** Hoogte van de vloerlijn; standaard 108. */
  ground?: number;
};

export type Shape =
  | {
      k: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      w: number;
      c: Role;
    }
  | { k: 'circle'; cx: number; cy: number; r: number; c: Role; fill: boolean }
  | { k: 'rect'; x: number; y: number; w: number; h: number; c: Role };

const LEN = {
  torso: 30,
  neck: 10,
  head: 6.5,
  armU: 15,
  armL: 15,
  legU: 24,
  legL: 24,
  foot: 7,
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const dir = (deg: number, len: number): Pt => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function mixLimb(a: Limb, b: Limb, t: number): Limb {
  if ('to' in a && 'to' in b) return { to: mixPt(a.to, b.to, t), bend: a.bend };
  if ('u' in a && 'u' in b) return { u: mix(a.u, b.u, t), l: mix(a.l, b.l, t) };
  throw new Error('Begin- en eindhouding moeten een ledemaat op dezelfde manier beschrijven.');
}

function mixPose(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: a.hip && b.hip ? mixPt(a.hip, b.hip, t) : undefined,
    plant: a.plant && b.plant ? mixPt(a.plant, b.plant, t) : undefined,
    torso: mix(a.torso, b.torso, t),
    arm: mixLimb(a.arm, b.arm, t),
    leg: mixLimb(a.leg, b.leg, t),
    arm2: a.arm2 && b.arm2 ? mixLimb(a.arm2, b.arm2, t) : undefined,
    leg2: a.leg2 && b.leg2 ? mixLimb(a.leg2, b.leg2, t) : undefined,
    toe: mix(a.toe ?? 90, b.toe ?? 90, t),
  };
}

/** Lost een ledemaat met twee delen op: geeft het middelste gewricht en het uiteinde. */
function solveLimb(root: Pt, limb: Limb, l1: number, l2: number, defaultBend: 1 | -1): [Pt, Pt] {
  if ('u' in limb) {
    const mid = add(root, dir(limb.u, l1));
    return [mid, add(mid, dir(limb.l, l2))];
  }
  const d = sub(limb.to, root);
  const reach = l1 + l2 - 0.01;
  let dist = Math.hypot(d[0], d[1]) || 0.01;
  let end = limb.to;
  if (dist > reach) {
    end = add(root, [(d[0] / dist) * reach, (d[1] / dist) * reach]);
    dist = reach;
  }
  const ux = (end[0] - root[0]) / dist;
  const uy = (end[1] - root[1]) / dist;
  const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * (limb.bend ?? defaultBend);
  const mid: Pt = [root[0] + ux * along - uy * off, root[1] + uy * along + ux * off];
  return [mid, end];
}

type Skeleton = Record<Joint, Pt> & { hasFarArm: boolean; hasFarLeg: boolean };

function solve(pose: Pose, mirror: boolean): Skeleton {
  let hip: Pt;
  if (pose.plant && 'u' in pose.leg) {
    hip = sub(sub(pose.plant, dir(pose.leg.l, LEN.legL)), dir(pose.leg.u, LEN.legU));
  } else if (pose.hip) {
    hip = pose.hip;
  } else {
    throw new Error('Een houding heeft een heup of een geplante voet nodig.');
  }
  const shoulder = add(hip, dir(pose.torso, LEN.torso));
  const head = add(shoulder, dir(pose.torso, LEN.neck));
  const [elbow, hand] = solveLimb(shoulder, pose.arm, LEN.armU, LEN.armL, 1);
  const [knee, foot] = solveLimb(hip, pose.leg, LEN.legU, LEN.legL, -1);
  const flip = (p: Pt): Pt => [2 * hip[0] - p[0], p[1]];
  const [elbow2, hand2] = mirror
    ? [flip(elbow), flip(hand)]
    : pose.arm2
      ? solveLimb(shoulder, pose.arm2, LEN.armU, LEN.armL, 1)
      : [elbow, hand];
  const [knee2, foot2] = mirror
    ? [flip(knee), flip(foot)]
    : pose.leg2
      ? solveLimb(hip, pose.leg2, LEN.legU, LEN.legL, -1)
      : [knee, foot];
  return {
    hip,
    shoulder,
    head,
    elbow,
    hand,
    knee,
    foot,
    elbow2,
    hand2,
    knee2,
    foot2,
    hasFarArm: mirror || !!pose.arm2,
    hasFarLeg: mirror || !!pose.leg2,
  };
}

/** Vloeiende heen-en-weer beweging: 0 -> 1 -> 0 over één periode. */
export function phase(seconds: number, period = 2.6): number {
  return 0.5 - 0.5 * Math.cos((2 * Math.PI * seconds) / period);
}

/** Bouwt alle te tekenen vormen voor een animatie op moment t (0 = begin, 1 = einde). */
export function buildShapes(anim: AnimDef, t: number): Shape[] {
  const pose = mixPose(anim.from, anim.to, t);
  const mirror = !!anim.mirror;
  const s = solve(pose, mirror);
  const far: Role = mirror ? 'body' : 'bodyFar';
  const toe = dir(pose.toe ?? 90, LEN.foot);
  const ground = anim.ground ?? 108;
  const at = (ref: Ref): Pt => {
    if (Array.isArray(ref)) return ref;
    const p = s[ref.j];
    return [p[0] + (ref.dx ?? 0), p[1] + (ref.dy ?? 0)];
  };
  const out: Shape[] = [];
  const line = (a: Pt, b: Pt, w: number, c: Role) =>
    out.push({ k: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w, c });
  const drawProps = (front: boolean) => {
    for (const p of anim.props ?? []) {
      if (p.k === 'rect') {
        if (!front)
          out.push({
            k: 'rect',
            x: p.x,
            y: p.y,
            w: p.w,
            h: p.h,
            c: p.c ?? 'gear',
          });
      } else if (!!p.front === front) {
        if (p.k === 'line') line(at(p.a), at(p.b), p.w ?? 3, p.c ?? 'gear');
        else {
          const c = at(p.at);
          out.push({
            k: 'circle',
            cx: c[0],
            cy: c[1],
            r: p.r,
            c: p.c ?? 'gear',
            fill: p.fill ?? true,
          });
        }
      }
    }
  };
  const leg = (knee: Pt, foot: Pt, c: Role) => {
    line(s.hip, knee, 5, c);
    line(knee, foot, 5, c);
    const sign = mirror && foot === s.foot2 ? -1 : 1;
    line(foot, [foot[0] + toe[0] * sign, foot[1] + toe[1]], 4, c);
  };
  const arm = (elbow: Pt, hand: Pt, c: Role) => {
    line(s.shoulder, elbow, 4, c);
    line(elbow, hand, 4, c);
  };

  line([6, ground + 3], [114, ground + 3], 1.5, 'ground');
  drawProps(false);
  if (s.hasFarLeg) leg(s.knee2, s.foot2, far);
  if (s.hasFarArm) arm(s.elbow2, s.hand2, far);
  leg(s.knee, s.foot, 'body');
  line(s.hip, s.shoulder, 6, 'body');
  out.push({
    k: 'circle',
    cx: s.head[0],
    cy: s.head[1],
    r: LEN.head,
    c: 'body',
    fill: true,
  });
  arm(s.elbow, s.hand, 'body');
  drawProps(true);
  return out;
}
