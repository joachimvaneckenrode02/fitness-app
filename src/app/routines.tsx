import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { plural } from '@/lib/log';
import { TEMPLATES } from '@/lib/routines';
import { useStore } from '@/lib/store';
import { useThemed } from '@/lib/theme';

const names = (ids: string[]) =>
  ids
    .map((id) => getExercise(id)?.name)
    .filter((n) => n !== undefined)
    .join(' · ');

/** Overzicht van eigen trainingsschema's en voorbeeldschema's. */
export default function RoutinesScreen() {
  const styles = useThemed(makeStyles);
  const router = useRouter();
  const { routines, addRoutine, addManyToToday } = useStore();

  const start = (ids: string[]) => {
    addManyToToday(ids);
    router.dismissTo('/');
  };
  const edit = (id: string) => router.push({ pathname: '/routine/[id]', params: { id } });

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Mijn schema&apos;s</Text>
      {routines.length === 0 && (
        <Text style={styles.muted} testID="no-routines">
          Je hebt nog geen eigen schema. Maak er een, of kopieer een voorbeeld hieronder.
        </Text>
      )}
      {routines.map((routine, i) => (
        <View key={routine.id} style={styles.card} testID={`routine-${i}`}>
          <Text style={styles.name} testID={`routine-name-${i}`}>
            {routine.name}
          </Text>
          <Text style={styles.muted}>
            {routine.exerciseIds.length === 0
              ? 'Nog geen oefeningen.'
              : `${plural(routine.exerciseIds.length, 'oefening', 'oefeningen')}: ${names(routine.exerciseIds)}`}
          </Text>
          {routine.exerciseIds.length > 0 && (
            <Button
              label="Start vandaag"
              testID={`routine-start-${i}`}
              onPress={() => start(routine.exerciseIds)}
            />
          )}
          <Button
            label="Bewerken"
            variant="secondary"
            testID={`routine-edit-${i}`}
            onPress={() => edit(routine.id)}
          />
        </View>
      ))}
      <Button
        label="Nieuw schema maken"
        variant={routines.length === 0 ? 'primary' : 'secondary'}
        testID="routine-new"
        onPress={() => edit(addRoutine('Nieuw schema', []))}
      />

      <Text style={[styles.heading, styles.spaced]}>Voorbeeldschema&apos;s</Text>
      {TEMPLATES.map((template, i) => (
        <View key={template.name} style={styles.card}>
          <Text style={styles.name}>{template.name}</Text>
          <Text style={styles.muted}>
            {template.text} {names(template.exerciseIds)}.
          </Text>
          <Button
            label="Start vandaag"
            variant="secondary"
            testID={`template-start-${i}`}
            onPress={() => start(template.exerciseIds)}
          />
          <Button
            label="Kopieer naar mijn schema's"
            variant="secondary"
            testID={`template-copy-${i}`}
            onPress={() => addRoutine(template.name, template.exerciseIds)}
          />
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
      gap: Spacing.three,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    heading: { color: Colors.text, fontSize: 19, fontWeight: '700' },
    spaced: { marginTop: Spacing.three },
    card: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.two,
    },
    name: { color: Colors.text, fontSize: 17, fontWeight: '700' },
    muted: { color: Colors.textSecondary, fontSize: 15, lineHeight: 21 },
  });
