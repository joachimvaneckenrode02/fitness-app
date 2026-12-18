import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { Spacing, type Palette } from '@/constants/theme';
import { formatDate, formatNumber, plural, type Point } from '@/lib/log';
import { useColors, useThemed } from '@/lib/theme';

type Props = {
  points: Point[];
  unit: string;
  width: number;
  /** Wat één punt voorstelt, in enkelvoud en meervoud. Standaard een trainingsdag. */
  noun?: [one: string, many: string];
};

const HEIGHT = 150;
const PAD = 14;

/** Eenvoudige lijngrafiek: één punt per dag. */
export function LineChart({
  points,
  unit,
  width,
  noun = ['trainingsdag', 'trainingsdagen'],
}: Props) {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  if (points.length === 0) return null;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = width - PAD * 2;
  const innerH = HEIGHT - PAD * 2;
  const xy = points.map((p, i) => ({
    x: PAD + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW),
    y: max === min ? HEIGHT / 2 : PAD + (1 - (p.value - min) / span) * innerH,
  }));
  const last = points[points.length - 1];
  const change = last.value - points[0].value;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Grafiek met ${plural(points.length, noun[0], noun[1])}. Laatste waarde ${formatNumber(last.value)} ${unit}.`}>
      <View style={styles.headline}>
        <Text style={styles.big} testID="chart-latest">
          {formatNumber(last.value)} {unit}
        </Text>
        {points.length > 1 && change !== 0 && (
          <Text style={styles.change} testID="chart-change">
            {change > 0 ? '↑' : '↓'} {formatNumber(Math.abs(change))} {unit} sinds{' '}
            {formatDate(points[0].date)}
          </Text>
        )}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>
          Hoogste: {formatNumber(max)} {unit}
        </Text>
        <Text style={styles.label}>
          Laagste: {formatNumber(min)} {unit}
        </Text>
      </View>
      <Svg width={width} height={HEIGHT}>
        <Line
          x1={PAD}
          y1={HEIGHT - PAD}
          x2={width - PAD}
          y2={HEIGHT - PAD}
          stroke={Colors.border}
          strokeWidth={1}
        />
        <Line x1={PAD} y1={PAD} x2={width - PAD} y2={PAD} stroke={Colors.border} strokeWidth={1} />
        {xy.length > 1 && (
          <Polyline
            points={xy.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={Colors.accent}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
        {xy.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={4} fill={Colors.accent} />
        ))}
      </Svg>
      <View style={styles.labels}>
        <Text style={styles.label}>{formatDate(points[0].date)}</Text>
        {points.length > 1 && <Text style={styles.label}>{formatDate(last.date)}</Text>}
      </View>
    </View>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    headline: {
      flexDirection: 'row',
      alignItems: 'baseline',
      flexWrap: 'wrap',
      gap: Spacing.two,
      marginBottom: Spacing.one,
    },
    big: {
      color: Colors.text,
      fontSize: 34,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    change: { color: Colors.textSecondary, fontSize: 15 },
    labels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.one,
    },
    label: { color: Colors.textSecondary, fontSize: 13 },
  });
