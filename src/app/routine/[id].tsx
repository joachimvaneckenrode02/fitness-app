import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { MAX_ROUTINE_NAME, moveItem, validateRoutineName } from '@/lib/routines';
import { useStore } from '@/lib/store';
import { useColors, useThemed } from '@/lib/theme';

/** Eén trainingsschema bewerken: naam, oefeningen en volgorde. */
export default function RoutineScreen() {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { routines, updateRoutine, removeRoutine, addManyToToday } = useStore();
  const routine = routines.find((r) => r.id === id);
  const [name, setName] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);

  if (!routine) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Niet gevonden' }} />
        <Text style={styles.text}>Dit schema bestaat niet meer.</Text>
      </View>
    );
  }

  const changeName = (text: string) => {
    setName(text);
    const result = validateRoutineName(text);
    // Een geldige naam wordt meteen bewaard; een lege naam laat de vorige naam staan.
    if (result.ok) updateRoutine(routine.id, { name: result.name });
    setError(result.ok ? '' : result.error);
  };
  const setIds = (exerciseIds: string[]) => updateRoutine(routine.id, { exerciseIds });
  const ids = routine.exerciseIds;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: routine.name }} />
      <View style={styles.block}>
        <Text style={styles.label}>Naam van het schema</Text>
        <TextInput
          value={name ?? routine.name}
          onChangeText={changeName}
          maxLength={MAX_ROUTINE_NAME}
          placeholder="Bijvoorbeeld: Benen op maandag"
          placeholderTextColor={Colors.textSecondary}
          style={styles.input}
          accessibilityLabel="Naam van het schema"
          testID="routine-name-input"
        />
        {error !== '' && (
          <Text style={styles.error} accessibilityLiveRegion="polite" testID="routine-name-error">
            {error}
          </Text>
        )}
      </View>

      <Text style={styles.heading}>Oefeningen</Text>
      {ids.length === 0 && <Text style={styles.muted}>Voeg je eerste oefening toe.</Text>}
      {ids.map((exerciseId, i) => {
        const exercise = getExercise(exerciseId);
        if (!exercise) return null;
        return (
          <View key={exerciseId} style={styles.row} testID={`routine-item-${i}`}>
            <ExerciseAnimation anim={exercise.anim} size={44} playing={false} />
            <Text style={styles.rowName} testID={`routine-item-name-${i}`}>
              {exercise.name}
            </Text>
            <Pressable
              onPress={() => setIds(moveItem(ids, i, -1))}
              disabled={i === 0}
              accessibilityRole="button"
              accessibilityLabel={`${exercise.name} omhoog verplaatsen`}
              accessibilityState={{ disabled: i === 0 }}
              testID={`routine-up-${i}`}
              style={[styles.icon, i === 0 && styles.iconOff]}>
              <Text style={styles.iconText}>↑</Text>
            </Pressable>
            <Pressable
              onPress={() => setIds(moveItem(ids, i, 1))}
              disabled={i === ids.length - 1}
              accessibilityRole="button"
              accessibilityLabel={`${exercise.name} omlaag verplaatsen`}
              accessibilityState={{ disabled: i === ids.length - 1 }}
              testID={`routine-down-${i}`}
              style={[styles.icon, i === ids.length - 1 && styles.iconOff]}>
              <Text style={styles.iconText}>↓</Text>
            </Pressable>
            <Pressable
              onPress={() => setIds(ids.filter((x) => x !== exerciseId))}
              accessibilityRole="button"
              accessibilityLabel={`${exercise.name} uit het schema halen`}
              testID={`routine-remove-${i}`}
              style={styles.icon}>
              <Text style={styles.iconText}>✕</Text>
            </Pressable>
          </View>
        );
      })}
      <Button
        label="Oefening toevoegen"
        variant="secondary"
        testID="routine-add"
        onPress={() => router.push({ pathname: '/pick', params: { routine: routine.id } })}
      />
      {ids.length > 0 && (
        <Button
          label="Start vandaag"
          testID="routine-start"
          onPress={() => {
            addManyToToday(ids);
            router.dismissTo('/');
          }}
        />
      )}

      <View style={styles.block}>
        {confirming ? (
          <>
            <Text style={styles.text}>
              Dit schema verwijderen? Je gelogde sets blijven bewaard.
            </Text>
            <Button
              label="Ja, verwijder het schema"
              variant="danger"
              testID="routine-delete-confirm"
              onPress={() => {
                removeRoutine(routine.id);
                router.back();
              }}
            />
            <Button label="Annuleren" variant="secondary" onPress={() => setConfirming(false)} />
          </>
        ) : (
          <Button
            label="Schema verwijderen"
            variant="secondary"
            testID="routine-delete"
            onPress={() => setConfirming(true)}
          />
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
      gap: Spacing.two,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    missing: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
    block: { gap: Spacing.two, marginTop: Spacing.three },
    label: { color: Colors.textSecondary, fontSize: 13 },
    input: {
      backgroundColor: Colors.card,
      borderColor: Colors.border,
      borderWidth: 1,
      borderRadius: 12,
      color: Colors.text,
      fontSize: 17,
      minHeight: 52,
      paddingHorizontal: Spacing.three,
    },
    heading: { color: Colors.text, fontSize: 19, fontWeight: '700', marginTop: Spacing.three },
    text: { color: Colors.text, fontSize: 16, lineHeight: 23 },
    muted: { color: Colors.textSecondary, fontSize: 15 },
    error: { color: Colors.dangerText, fontSize: 14 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.one,
      backgroundColor: Colors.card,
      borderRadius: 14,
      paddingLeft: Spacing.two,
      minHeight: 60,
    },
    rowName: {
      color: Colors.text,
      fontSize: 16,
      fontWeight: '600',
      flex: 1,
      marginLeft: Spacing.two,
    },
    icon: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
    iconOff: { opacity: 0.3 },
    iconText: { color: Colors.accent, fontSize: 20, fontWeight: '700' },
  });
