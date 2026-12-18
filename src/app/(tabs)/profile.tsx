import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Spacing, type Palette } from '@/constants/theme';
import { EXERCISES } from '@/data/exercises';
import { plural, workoutDays } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useTheme, useThemed } from '@/lib/theme';

export default function ProfileScreen() {
  const styles = useThemed(makeStyles);
  const router = useRouter();
  const { name: themeName, setTheme } = useTheme();
  const { entries, measurements, routines, clearAll } = useStore();
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.heading}>Jouw gegevens</Text>
        <Text style={styles.text} testID="profile-summary">
          {plural(workoutDays(entries).length, 'training', 'trainingen')},{' '}
          {plural(entries.length, 'gelogde set', 'gelogde sets')} en{' '}
          {plural(measurements.length, 'lichaamsmeting', 'lichaamsmetingen')}.
        </Text>
        <Text style={styles.muted}>
          Alles wordt alleen op dit toestel bewaard. Er is geen account en er gaat niets naar het
          internet. Als je de app verwijdert, zijn je gegevens ook weg.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Trainingsschema&apos;s</Text>
        <Text style={styles.muted}>
          {routines.length === 0
            ? 'Bewaar je vaste trainingen als schema en start ze met één tik.'
            : `Je hebt ${plural(routines.length, 'eigen schema', "eigen schema's")}.`}
        </Text>
        <Button
          label="Schema's bekijken"
          variant="secondary"
          testID="open-routines"
          onPress={() => router.push('/routines')}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Weergave</Text>
        <View style={styles.choice}>
          {(['donker', 'licht'] as const).map((option) => (
            <View key={option} style={styles.choiceItem}>
              <Button
                label={option === 'donker' ? 'Donker' : 'Licht'}
                variant={themeName === option ? 'primary' : 'secondary'}
                testID={`theme-${option}`}
                onPress={() => setTheme(option)}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Back-up</Text>
        <Text style={styles.muted}>
          Bewaar een kopie van je gegevens of zet ze over naar een ander toestel.
        </Text>
        <Button
          label="Back-up maken of terugzetten"
          variant="secondary"
          testID="open-backup"
          onPress={() => router.push('/backup')}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Over de app</Text>
        <Text style={styles.muted}>
          {EXERCISES.length} oefeningen met uitleg en bewegend voorbeeld. De uitleg is algemeen
          advies. Vraag bij twijfel of pijn hulp aan een trainer of arts.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Alles wissen</Text>
        <Text style={styles.muted}>
          Verwijdert al je trainingen, records, notities, lichaamsmaten en schema&apos;s van dit
          toestel. Dit kan niet ongedaan gemaakt worden.
        </Text>
        {confirming ? (
          <View style={styles.confirm}>
            <Text style={styles.text}>Weet je het zeker?</Text>
            <Button
              label="Ja, wis alles"
              variant="danger"
              testID="confirm-clear"
              onPress={() => {
                clearAll();
                setConfirming(false);
                setCleared(true);
              }}
            />
            <Button label="Annuleren" variant="secondary" onPress={() => setConfirming(false)} />
          </View>
        ) : (
          <Button
            label="Alle gegevens wissen"
            variant="secondary"
            testID="clear"
            onPress={() => {
              setCleared(false);
              setConfirming(true);
            }}
          />
        )}
        {cleared && (
          <Text style={styles.text} accessibilityLiveRegion="polite">
            Alle gegevens zijn gewist.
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
    confirm: { gap: Spacing.two },
    choice: { flexDirection: 'row', gap: Spacing.two },
    choiceItem: { flex: 1 },
  });
