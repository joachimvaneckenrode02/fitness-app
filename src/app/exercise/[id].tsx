import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ExerciseAnimation } from '@/components/exercise-animation';
import { Colors, Spacing } from '@/constants/theme';
import { getExercise } from '@/data/exercises';

function Chips({ items, strong }: { items: string[]; strong?: boolean }) {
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
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const exercise = getExercise(id);

  if (!exercise) {
    return (
      <View style={styles.missing}>
        <Text style={styles.stepText}>Deze oefening bestaat niet.</Text>
      </View>
    );
  }

  const size = Math.min(width - Spacing.three * 2, 360);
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
      <Steps title="Instellen" items={exercise.setup} />
      <Steps title="Uitvoering" items={exercise.steps} numbered />
      <Steps title="Veelgemaakte fouten" items={exercise.mistakes} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, paddingBottom: Spacing.five },
  center: { alignItems: 'center' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { color: Colors.text, fontSize: 26, fontWeight: '700', marginTop: Spacing.three },
  equipment: { color: Colors.textSecondary, fontSize: 15, marginTop: Spacing.one },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.three },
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
  bullet: { color: Colors.accent, fontSize: 16, lineHeight: 23, fontWeight: '700', minWidth: 20 },
  stepText: { color: Colors.text, fontSize: 16, lineHeight: 23, flex: 1 },
});
