import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/button';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { LineChart } from '@/components/line-chart';
import { MuscleMap } from '@/components/muscle-map';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { describeEntry, formatDate, personalRecord, progressSeries, sessionsFor } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useColors, useThemed } from '@/lib/theme';

function Chips({ items, strong }: { items: string[]; strong?: boolean }) {
  const styles = useThemed(makeStyles);
  return (
    <>
      {items.map((m) => (
        <View key={m} style={[styles.chip, strong && styles.chipStrong]}>
          <Text style={[styles.chipText, strong && styles.chipTextStrong]}>{m}</Text>
        </View>
      ))}
    </>
  );
}

function Steps({ title, items, numbered }: { title: string; items: string[]; numbered?: boolean }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.block}>
      <Text style={styles.heading}>{title}</Text>
      {items.map((text, i) => (
        <View key={i} style={styles.step}>
          <Text style={styles.bullet}>{numbered ? `${i + 1}.` : '•'}</Text>
          <Text style={styles.stepText}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

export default function ExerciseScreen() {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { entries, todayIds, addToToday, notes, setNote } = useStore();
  const exercise = getExercise(id);

  if (!exercise) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Niet gevonden' }} />
        <Text style={styles.stepText}>Deze oefening bestaat niet.</Text>
      </View>
    );
  }

  const inner = Math.min(width, 600) - Spacing.three * 2;
  const size = Math.min(inner, 340);
  const record = personalRecord(entries, exercise.id, exercise.kind);
  const series = progressSeries(entries, exercise.id, exercise.kind);
  const sessions = sessionsFor(entries, exercise.id);
  const inToday = todayIds.includes(exercise.id);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: exercise.name }} />
      <View style={styles.center}>
        <ExerciseAnimation anim={exercise.anim} size={size} />
      </View>
      <Text style={styles.title}>{exercise.name}</Text>
      <Text style={styles.equipment}>Toestel: {exercise.equipment}</Text>
      <View style={styles.chips}>
        <Chips items={exercise.primary} strong />
        <Chips items={exercise.secondary} />
      </View>
      <View style={styles.block}>
        <MuscleMap primary={exercise.primary} secondary={exercise.secondary} />
      </View>
      <View style={styles.block}>
        <Button
          label={inToday ? 'Naar de training van vandaag' : 'Toevoegen aan vandaag'}
          testID="add-to-today"
          onPress={() => {
            addToToday(exercise.id);
            router.dismissTo('/');
          }}
        />
      </View>
      <Steps title="Instellen" items={exercise.setup} />
      <View style={styles.noteBlock}>
        <Text style={styles.noteLabel}>Mijn instelling of notitie</Text>
        <TextInput
          value={notes[exercise.id] ?? ''}
          onChangeText={(text) => setNote(exercise.id, text)}
          placeholder="Bijvoorbeeld: zithoogte 4, rugleuning 2"
          placeholderTextColor={Colors.textSecondary}
          style={styles.note}
          maxLength={200}
          multiline
          accessibilityLabel="Mijn instelling of notitie voor deze oefening"
          testID="note"
        />
      </View>
      <Steps title="Uitvoering" items={exercise.steps} numbered />
      <Steps title="Veelgemaakte fouten" items={exercise.mistakes} />

      <View style={styles.block}>
        <Text style={styles.heading}>Jouw vorderingen</Text>
        {sessions.length === 0 ? (
          <Text style={styles.muted}>Je hebt deze oefening nog niet gelogd.</Text>
        ) : (
          <>
            {record && (
              <View style={styles.record} testID="record">
                <Text style={styles.recordLabel}>★ Persoonlijk record</Text>
                <Text style={styles.recordValue}>{record.label}</Text>
                <Text style={styles.muted}>{formatDate(record.date, true)}</Text>
              </View>
            )}
            <LineChart points={series.points} unit={series.unit} width={inner} />
            {sessions.slice(0, 10).map((s) => (
              <View key={s.date} style={styles.session}>
                <Text style={styles.sessionDate}>{formatDate(s.date)}</Text>
                <Text style={styles.sessionSets}>{s.entries.map(describeEntry).join(' · ')}</Text>
              </View>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    content: {
      padding: Spacing.three,
      paddingBottom: Spacing.five,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    center: { alignItems: 'center' },
    missing: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.four,
    },
    title: {
      color: Colors.text,
      fontSize: 26,
      fontWeight: '700',
      marginTop: Spacing.three,
    },
    equipment: {
      color: Colors.textSecondary,
      fontSize: 15,
      marginTop: Spacing.one,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.two,
      marginTop: Spacing.three,
    },
    chip: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: Colors.cardRaised,
    },
    chipStrong: { backgroundColor: Colors.accent },
    chipText: { color: Colors.text, fontSize: 14 },
    chipTextStrong: { color: Colors.onAccent, fontWeight: '600' },
    block: { marginTop: Spacing.four, gap: Spacing.two },
    heading: { color: Colors.text, fontSize: 19, fontWeight: '700' },
    step: { flexDirection: 'row', gap: Spacing.two },
    bullet: {
      color: Colors.accent,
      fontSize: 16,
      lineHeight: 23,
      fontWeight: '700',
      minWidth: 20,
    },
    stepText: { color: Colors.text, fontSize: 16, lineHeight: 23, flex: 1 },
    noteBlock: { marginTop: Spacing.three, gap: Spacing.one },
    noteLabel: { color: Colors.textSecondary, fontSize: 13 },
    note: {
      backgroundColor: Colors.card,
      borderRadius: 12,
      color: Colors.text,
      fontSize: 16,
      minHeight: 48,
      paddingHorizontal: Spacing.three,
      paddingVertical: 12,
    },
    muted: { color: Colors.textSecondary, fontSize: 15 },
    record: {
      backgroundColor: Colors.card,
      borderRadius: 14,
      padding: Spacing.three,
      gap: 2,
    },
    recordLabel: {
      color: Colors.record,
      fontSize: 13,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    recordValue: { color: Colors.text, fontSize: 24, fontWeight: '800' },
    session: {
      flexDirection: 'row',
      gap: Spacing.three,
      paddingVertical: Spacing.one,
    },
    sessionDate: { color: Colors.textSecondary, fontSize: 15, width: 84 },
    sessionSets: { color: Colors.text, fontSize: 15, flex: 1, lineHeight: 21 },
  });
