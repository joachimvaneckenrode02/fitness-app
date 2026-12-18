import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { success, tap } from '@/lib/haptics';
import {
  dateKey,
  describeEntry,
  entriesFor,
  formatDate,
  formatNumber,
  isNewRecord,
  previousSession,
  stepNumber,
  stepReps,
  stepWeight,
  validateCardio,
  validateStrength,
  type LogEntry,
} from '@/lib/log';
import { REST_SECONDS, useStore } from '@/lib/store';

const text = (n: number | undefined) => (n === undefined || n === 0 ? '' : formatNumber(n));

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  whole?: boolean;
  testID: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChange}
        keyboardType={props.whole ? 'number-pad' : 'decimal-pad'}
        inputMode={props.whole ? 'numeric' : 'decimal'}
        // Op het web selecteert dit de tekst opnieuw tijdens het typen, waardoor cijfers verloren gaan.
        selectTextOnFocus={Platform.OS !== 'web'}
        maxLength={7}
        placeholder="0"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        accessibilityLabel={props.label}
        testID={props.testID}
      />
    </View>
  );
}

function Step(props: { label: string; hint: string; onPress: () => void; testID: string }) {
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.hint}
      testID={props.testID}
      style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.6 }]}>
      <Text style={styles.stepText}>{props.label}</Text>
    </Pressable>
  );
}

/**
 * Logt sets (kracht) of sessies (cardio) voor één oefening op vandaag.
 * De velden zijn vooraf ingevuld met de laatste set van vandaag of anders van de vorige keer,
 * zodat dezelfde set herhalen één tik op het vinkje is.
 */
export function SetLogger({ exercise }: { exercise: Exercise }) {
  const { entries, addEntry, removeEntry, restoreEntry, startRest } = useStore();
  const today = dateKey(new Date());
  const cardio = exercise.kind === 'cardio';
  const noun = cardio ? 'Sessie' : 'Set';
  const todays = entriesFor(entries, exercise.id).filter((e) => e.date === today);
  const previous = previousSession(entries, exercise.id, today);
  // Voorstel voor de volgende set: de laatste van vandaag, of dezelfde set van de vorige keer.
  const suggestion =
    todays[todays.length - 1] ?? previous[Math.min(todays.length, previous.length - 1)];

  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [record, setRecord] = useState('');
  const [removed, setRemoved] = useState<LogEntry | null>(null);
  const first = a ?? text(cardio ? suggestion?.minutes : suggestion?.weight);
  const second = b ?? text(cardio ? suggestion?.km : suggestion?.reps);

  // "Ongedaan maken" blijft vijf seconden staan.
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 5000);
    return () => clearTimeout(timer);
  }, [removed]);

  // Zodra je een veld aanpast, verdwijnt de foutmelding van de vorige poging.
  const changeA = (value: string) => {
    setA(value);
    setError('');
  };
  const changeB = (value: string) => {
    setB(value);
    setError('');
  };

  const submit = () => {
    let values: {
      weight?: number;
      reps?: number;
      minutes?: number;
      km?: number;
    };
    if (cardio) {
      const result = validateCardio(first, second);
      if (!result.ok) return setError(result.error);
      values = { minutes: result.minutes, km: result.km };
    } else {
      const result = validateStrength(first, second);
      if (!result.ok) return setError(result.error);
      values = { weight: result.weight, reps: result.reps };
    }
    const isRecord = isNewRecord(entries, exercise.id, values);
    addEntry({ exerciseId: exercise.id, ...values });
    setRecord(
      isRecord
        ? describeEntry({
            id: '',
            exerciseId: exercise.id,
            date: today,
            ts: 0,
            ...values,
          })
        : '',
    );
    if (isRecord) success();
    else tap();
    // Het toetsenbord gaat dicht, zodat de gelogde set en de rest van het scherm zichtbaar zijn.
    Keyboard.dismiss();
    if (!cardio) startRest(REST_SECONDS);
    setError('');
    // Terug naar het voorstel, dat nu de zonet gelogde set is.
    setA(null);
    setB(null);
  };

  return (
    <View style={styles.wrap}>
      {previous.length > 0 && (
        <Text style={styles.previous} testID={`previous-${exercise.id}`}>
          Vorige keer ({formatDate(previous[0].date)}): {previous.map(describeEntry).join(' · ')}
        </Text>
      )}
      {todays.map((e, i) => (
        <View
          key={e.id}
          style={styles.logged}
          accessible
          accessibilityLabel={`${noun} ${i + 1}, ${describeEntry(e)}, voltooid`}>
          <Text style={styles.done}>✓</Text>
          <Text style={styles.loggedIndex}>
            {noun} {i + 1}
          </Text>
          <Text style={styles.loggedText} testID={`logged-${exercise.id}-${i}`}>
            {describeEntry(e)}
          </Text>
          <Pressable
            onPress={() => {
              removeEntry(e.id);
              setRemoved(e);
              setRecord('');
            }}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={`${noun} ${i + 1} verwijderen`}
            testID={`remove-${exercise.id}-${i}`}
            style={styles.remove}>
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        </View>
      ))}
      {record !== '' && (
        <View
          style={styles.record}
          accessibilityLiveRegion="polite"
          testID={`record-${exercise.id}`}>
          <Text style={styles.recordText}>★ Nieuw persoonlijk record: {record}</Text>
        </View>
      )}
      {removed && (
        <View style={styles.undo} accessibilityLiveRegion="polite">
          <Text style={styles.undoText}>{noun} verwijderd.</Text>
          <Pressable
            onPress={() => {
              restoreEntry(removed);
              setRemoved(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Verwijderen ongedaan maken"
            testID={`undo-${exercise.id}`}
            style={styles.undoButton}>
            <Text style={styles.undoAction}>Ongedaan maken</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.row}>
        <Field
          label={cardio ? 'Minuten' : 'Gewicht (kg)'}
          value={first}
          onChange={changeA}
          testID={`input-a-${exercise.id}`}
        />
        <Field
          label={cardio ? 'Afstand (km)' : 'Herhalingen'}
          value={second}
          onChange={changeB}
          whole={!cardio}
          testID={`input-b-${exercise.id}`}
        />
        <Pressable
          onPress={submit}
          accessibilityRole="button"
          accessibilityLabel={`${noun} opslaan`}
          testID={`save-${exercise.id}`}
          style={({ pressed }) => [styles.save, pressed && { opacity: 0.7 }]}>
          <Text style={styles.saveText}>✓</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <View style={styles.steps}>
          <Step
            label={cardio ? '− 5' : '− 2,5'}
            hint={cardio ? '5 minuten minder' : '2,5 kilo minder'}
            onPress={() =>
              changeA(cardio ? stepNumber(first, -5, 1, 1440) : stepWeight(first, -2.5))
            }
            testID={`minus-${exercise.id}`}
          />
          <Step
            label={cardio ? '+ 5' : '+ 2,5'}
            hint={cardio ? '5 minuten meer' : '2,5 kilo meer'}
            onPress={() => changeA(cardio ? stepNumber(first, 5, 1, 1440) : stepWeight(first, 2.5))}
            testID={`plus-${exercise.id}`}
          />
        </View>
        <View style={styles.steps}>
          <Step
            label={cardio ? '− 0,5' : '− 1'}
            hint={cardio ? 'Een halve kilometer minder' : '1 herhaling minder'}
            onPress={() =>
              changeB(cardio ? stepNumber(second, -0.5, 0, 1000) : stepReps(second, -1))
            }
            testID={`reps-minus-${exercise.id}`}
          />
          <Step
            label={cardio ? '+ 0,5' : '+ 1'}
            hint={cardio ? 'Een halve kilometer meer' : '1 herhaling meer'}
            onPress={() => changeB(cardio ? stepNumber(second, 0.5, 0, 1000) : stepReps(second, 1))}
            testID={`reps-plus-${exercise.id}`}
          />
        </View>
        {/* Even breed als het vinkje erboven, zodat de knoppen onder hun veld staan. */}
        <View style={styles.saveSpacer} />
      </View>
      {error !== '' && (
        <Text style={styles.error} accessibilityLiveRegion="polite" testID={`error-${exercise.id}`}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  previous: { color: Colors.textSecondary, fontSize: 14, lineHeight: 20 },
  logged: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardRaised,
    borderRadius: 10,
    paddingLeft: Spacing.three,
    minHeight: 48,
  },
  done: { color: Colors.done, fontSize: 16, fontWeight: '800', width: 24 },
  loggedIndex: { color: Colors.textSecondary, fontSize: 14, width: 64 },
  loggedText: { color: Colors.text, fontSize: 16, fontWeight: '600', flex: 1 },
  remove: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { color: Colors.textSecondary, fontSize: 16 },
  record: {
    backgroundColor: Colors.record,
    borderRadius: 10,
    padding: Spacing.three,
  },
  recordText: { color: Colors.onAccent, fontSize: 15, fontWeight: '700' },
  undo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  undoText: { color: Colors.textSecondary, fontSize: 14 },
  undoButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  undoAction: { color: Colors.accent, fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two },
  field: { flex: 1, gap: Spacing.one },
  fieldLabel: { color: Colors.textSecondary, fontSize: 13 },
  input: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 10,
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
    minHeight: 52,
    paddingHorizontal: Spacing.three,
    minWidth: 0,
  },
  save: {
    width: 60,
    height: 52,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: Colors.onAccent, fontSize: 24, fontWeight: '800' },
  steps: { flex: 1, flexDirection: 'row', gap: Spacing.one },
  saveSpacer: { width: 60 },
  stepButton: {
    flex: 1,
    minHeight: 48,
    minWidth: 48,
    borderRadius: 10,
    backgroundColor: Colors.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  stepText: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  error: { color: Colors.dangerText, fontSize: 14 },
});
