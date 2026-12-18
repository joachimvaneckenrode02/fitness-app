import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Calendar } from '@/components/calendar';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { getMeasure, latestMeasurement } from '@/lib/body';
import { daysThisWeek, formatDate, formatNumber, personalRecord, workoutDays } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useThemed } from '@/lib/theme';

function Stat({ value, label, testID }: { value: number; label: string; testID: string }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} testID={testID}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const styles = useThemed(makeStyles);
  const router = useRouter();
  const { entries, measurements } = useStore();
  const weight = latestMeasurement(measurements, 'weight');
  const fat = latestMeasurement(measurements, 'fat');
  const bodyLine = [weight, fat]
    .filter((m) => m !== undefined)
    .map((m) => `${formatNumber(m.value)} ${getMeasure(m.type).unit}`)
    .join(' · ');
  const days = workoutDays(entries);
  const week = daysThisWeek(entries, new Date());
  const exerciseIds = [
    ...new Set([...entries].sort((a, b) => b.ts - a.ts).map((e) => e.exerciseId)),
  ];
  const open = (id: string) => router.push({ pathname: '/exercise/[id]', params: { id } });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.stats}>
        <Stat
          value={week}
          label={week === 1 ? 'training deze week' : 'trainingen deze week'}
          testID="stat-week"
        />
        <Stat
          value={days.length}
          label={days.length === 1 ? 'training in totaal' : 'trainingen in totaal'}
          testID="stat-total"
        />
      </View>

      <Calendar trainedDays={new Set(days.map((d) => d.date))} />

      <Pressable
        onPress={() => router.push('/body')}
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityLabel="Lichaamsmaten bekijken en invullen"
        testID="open-body">
        <View style={styles.rowText}>
          <Text style={styles.name}>Lichaamsmaten</Text>
          <Text style={styles.muted} testID="body-line">
            {bodyLine || 'Gewicht, vetpercentage en omtrekken bijhouden'}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      {entries.length === 0 && (
        <Text style={styles.muted}>
          Hier verschijnen je records, grafieken en eerdere trainingen zodra je je eerste set hebt
          gelogd.
        </Text>
      )}

      {exerciseIds.length > 0 && <Text style={styles.heading}>Records per oefening</Text>}
      {exerciseIds.map((id) => {
        const exercise = getExercise(id);
        if (!exercise) return null;
        const record = personalRecord(entries, id, exercise.kind);
        return (
          <Pressable
            key={id}
            onPress={() => open(id)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={`${exercise.name}, record ${record?.label ?? 'onbekend'}. Grafiek bekijken`}
            testID={`progress-${id}`}>
            <View style={styles.rowText}>
              <Text style={styles.name}>{exercise.name}</Text>
              <Text style={styles.muted}>Record: {record?.label}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        );
      })}

      {days.length > 0 && <Text style={styles.heading}>Eerdere trainingen</Text>}
      {days.slice(0, 30).map((day) => (
        <View key={day.date} style={styles.day}>
          <Text style={styles.dayDate}>{formatDate(day.date, true)}</Text>
          <Text style={styles.muted}>
            {day.exerciseIds.map((id) => getExercise(id)?.name ?? 'Onbekende oefening').join(', ')}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    content: {
      padding: Spacing.three,
      paddingBottom: Spacing.five,
      gap: Spacing.two,
    },
    stats: {
      flexDirection: 'row',
      gap: Spacing.three,
      marginBottom: Spacing.two,
    },
    stat: {
      flex: 1,
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
    },
    statValue: { color: Colors.accent, fontSize: 34, fontWeight: '800' },
    statLabel: { color: Colors.textSecondary, fontSize: 14 },
    heading: {
      color: Colors.text,
      fontSize: 19,
      fontWeight: '700',
      marginTop: Spacing.three,
    },
    muted: { color: Colors.textSecondary, fontSize: 15, lineHeight: 21 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.card,
      borderRadius: 14,
      padding: Spacing.three,
      minHeight: 64,
    },
    rowText: { flex: 1, gap: 2 },
    name: { color: Colors.text, fontSize: 17, fontWeight: '600' },
    chevron: { color: Colors.textSecondary, fontSize: 24 },
    day: {
      backgroundColor: Colors.card,
      borderRadius: 14,
      padding: Spacing.three,
      gap: 2,
    },
    dayDate: { color: Colors.text, fontSize: 16, fontWeight: '600' },
  });
