import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Rect } from 'react-native-svg';

import { Spacing, type Palette } from '@/constants/theme';
import { muscleRegions, type Region } from '@/lib/muscles';
import { useColors, useThemed } from '@/lib/theme';

type Shape =
  | { k: 'e'; cx: number; cy: number; rx: number; ry: number }
  | { k: 'r'; x: number; y: number; w: number; h: number; r: number };

const e = (cx: number, cy: number, rx: number, ry: number): Shape => ({ k: 'e', cx, cy, rx, ry });
const r = (x: number, y: number, w: number, h: number, radius: number): Shape => ({
  k: 'r',
  x,
  y,
  w,
  h,
  r: radius,
});
/** Spiegelt een vorm naar de andere lichaamshelft (de kaart is 100 breed). */
const flip = (s: Shape): Shape =>
  s.k === 'e' ? { ...s, cx: 100 - s.cx } : { ...s, x: 100 - s.x - s.w };
const both = (s: Shape): Shape[] => [s, flip(s)];

const SILHOUETTE: Shape[] = [
  r(44, 22, 12, 12, 4),
  r(29, 30, 42, 66, 12),
  r(31, 86, 38, 24, 9),
  ...both(r(17, 32, 13, 46, 6)),
  ...both(r(13, 72, 11, 42, 5)),
  ...both(r(31, 102, 18, 56, 8)),
  ...both(r(33, 152, 14, 50, 6)),
];

const ARMS: { [R in Region]?: Shape[] } = {
  shoulders: both(e(24, 38, 8, 7)),
  forearms: both(e(18.5, 92, 4.5, 15)),
};

const FRONT: { [R in Region]?: Shape[] } = {
  ...ARMS,
  chest: both(r(33, 37, 16, 16, 5)),
  biceps: both(e(23.5, 58, 5, 11)),
  abs: [r(42, 56, 16, 34, 4)],
  obliques: both(r(33, 57, 7, 30, 3)),
  hipflexors: both(e(40, 99, 6, 4.5)),
  quads: both(e(39, 130, 6.5, 22)),
  adductors: both(e(47, 120, 2.2, 12)),
  calves: both(e(40, 177, 4.5, 16)),
};

const BACK: { [R in Region]?: Shape[] } = {
  ...ARMS,
  traps: [e(50, 37, 12, 6)],
  upperback: [r(36, 45, 28, 13, 4)],
  lats: both(e(38, 68, 6.5, 11)),
  lowerback: [r(43, 76, 14, 16, 4)],
  triceps: both(e(23.5, 58, 5, 11)),
  glutes: both(e(41, 100, 8, 9)),
  hamstrings: both(e(40, 133, 7, 20)),
  calves: both(e(40, 175, 5.5, 15)),
};

function Figure(props: {
  label: string;
  map: { [R in Region]?: Shape[] };
  primary: Set<Region>;
  secondary: Set<Region>;
}) {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const draw = (s: Shape, key: string, fill: string, opacity = 1) =>
    s.k === 'e' ? (
      <Ellipse key={key} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={fill} opacity={opacity} />
    ) : (
      <Rect
        key={key}
        x={s.x}
        y={s.y}
        width={s.w}
        height={s.h}
        rx={s.r}
        fill={fill}
        opacity={opacity}
      />
    );
  return (
    <View style={styles.figure}>
      <Svg width={104} height={212} viewBox="0 0 100 204">
        <Circle cx={50} cy={13} r={10} fill={Colors.cardRaised} />
        {SILHOUETTE.map((s, i) => draw(s, `s${i}`, Colors.cardRaised))}
        {(Object.keys(props.map) as Region[]).map((region) => {
          const strong = props.primary.has(region);
          const light = props.secondary.has(region);
          const fill = strong || light ? Colors.figure.accent : Colors.border;
          return props.map[region]!.map((s, i) =>
            draw(s, `${region}${i}`, fill, light && !strong ? 0.45 : 1),
          );
        })}
      </Svg>
      <Text style={styles.label}>{props.label}</Text>
    </View>
  );
}

/** Lichaamskaart: toont op een voor- en achteraanzicht welke spieren een oefening traint. */
export function MuscleMap({ primary, secondary }: { primary: string[]; secondary: string[] }) {
  const styles = useThemed(makeStyles);
  const regions = muscleRegions(primary, secondary);
  if (regions.primary.size + regions.secondary.size === 0) return null;
  const names = [...primary, ...secondary].join(', ');
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Lichaamskaart. Getrainde spieren: ${names}`}
      testID="muscle-map">
      <View style={styles.row}>
        <Figure label="Voorkant" map={FRONT} {...regions} />
        <Figure label="Achterkant" map={BACK} {...regions} />
      </View>
      <View style={styles.legend}>
        <View style={[styles.swatch, styles.swatchStrong]} />
        <Text style={styles.label}>Vooral</Text>
        <View style={[styles.swatch, styles.swatchLight]} />
        <Text style={styles.label}>Helpt mee</Text>
      </View>
    </View>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    wrap: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.two,
      alignItems: 'center',
    },
    row: { flexDirection: 'row', gap: Spacing.four },
    figure: { alignItems: 'center', gap: Spacing.one },
    label: { color: Colors.textSecondary, fontSize: 13 },
    legend: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
    swatch: { width: 14, height: 14, borderRadius: 4, backgroundColor: Colors.figure.accent },
    swatchStrong: {},
    swatchLight: { opacity: 0.45, marginLeft: Spacing.two },
  });
