import { useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { makeBackup, parseBackup, type BackupData } from '@/lib/backup';
import { plural } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useColors, useThemed } from '@/lib/theme';

const summary = (d: BackupData) =>
  [
    plural(d.entries.length, 'gelogde set', 'gelogde sets'),
    plural(d.measurements.length, 'lichaamsmeting', 'lichaamsmetingen'),
    plural(Object.keys(d.notes).length, 'notitie', 'notities'),
    plural(d.routines.length, 'schema', "schema's"),
  ].join(', ');

/** Back-up maken en terugzetten, als tekst die je zelf ergens bewaart. */
export default function BackupScreen() {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const { entries, notes, measurements, routines, importAll } = useStore();
  const [made, setMade] = useState('');
  const [pasted, setPasted] = useState('');
  const [error, setError] = useState('');
  const [checked, setChecked] = useState<BackupData | null>(null);
  const [done, setDone] = useState(false);
  const current: BackupData = { entries, notes, measurements, routines };

  const make = () => {
    const text = makeBackup(current, new Date());
    setMade(text);
    // In de browser bestaat het deelvenster niet; daar kopieer je de tekst uit het vak.
    if (Platform.OS !== 'web') Share.share({ message: text }).catch(() => {});
  };

  const check = () => {
    setDone(false);
    const result = parseBackup(pasted, (id) => getExercise(id) !== undefined);
    setChecked(result.ok ? result.data : null);
    setError(result.ok ? '' : result.error);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.heading}>Back-up maken</Text>
        <Text style={styles.muted}>
          Je gegevens staan alleen op dit toestel. Een back-up is een stuk tekst met al je sets,
          lichaamsmaten, notities en schema&apos;s. Bewaar die tekst ergens veilig, bijvoorbeeld in
          een mail aan jezelf of in je notities.
        </Text>
        <Text style={styles.text} testID="backup-summary">
          Nu op dit toestel: {summary(current)}.
        </Text>
        <Button label="Back-up maken en delen" testID="backup-make" onPress={make} />
        {made !== '' && (
          <>
            <Text style={styles.muted}>
              Lukt delen niet? Selecteer en kopieer dan de tekst hieronder.
            </Text>
            <TextInput
              value={made}
              editable={false}
              multiline
              selectTextOnFocus
              style={styles.box}
              accessibilityLabel="Tekst van de back-up"
              testID="backup-text"
            />
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Back-up terugzetten</Text>
        <Text style={styles.muted}>
          Plak hier de volledige tekst van een back-up. Terugzetten vervangt alles wat nu op dit
          toestel staat.
        </Text>
        <TextInput
          value={pasted}
          onChangeText={(text) => {
            setPasted(text);
            setChecked(null);
            setError('');
          }}
          multiline
          autoCorrect={false}
          autoCapitalize="none"
          placeholder="Plak hier je back-up"
          placeholderTextColor={Colors.textSecondary}
          style={styles.box}
          accessibilityLabel="Plak hier je back-up"
          testID="restore-input"
        />
        {error !== '' && (
          <Text style={styles.error} accessibilityLiveRegion="polite" testID="restore-error">
            {error}
          </Text>
        )}
        {checked ? (
          <>
            <Text style={styles.text} accessibilityLiveRegion="polite" testID="restore-summary">
              Deze back-up bevat {summary(checked)}. Je huidige gegevens ({summary(current)}) worden
              vervangen.
            </Text>
            <Button
              label="Ja, zet deze back-up terug"
              variant="danger"
              testID="restore-confirm"
              onPress={() => {
                importAll(checked);
                setChecked(null);
                setPasted('');
                setDone(true);
              }}
            />
            <Button label="Annuleren" variant="secondary" onPress={() => setChecked(null)} />
          </>
        ) : (
          <Button
            label="Back-up controleren"
            variant="secondary"
            testID="restore-check"
            onPress={check}
          />
        )}
        {done && (
          <Text style={styles.text} accessibilityLiveRegion="polite" testID="restore-done">
            De back-up is teruggezet.
          </Text>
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
      gap: Spacing.three,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    card: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.two,
    },
    heading: { color: Colors.text, fontSize: 19, fontWeight: '700' },
    text: { color: Colors.text, fontSize: 16, lineHeight: 23 },
    muted: { color: Colors.textSecondary, fontSize: 15, lineHeight: 21 },
    error: { color: Colors.dangerText, fontSize: 14 },
    box: {
      backgroundColor: Colors.background,
      borderColor: Colors.border,
      borderWidth: 1,
      borderRadius: 12,
      color: Colors.text,
      fontSize: 13,
      minHeight: 96,
      maxHeight: 180,
      padding: Spacing.two,
      textAlignVertical: 'top',
    },
  });
