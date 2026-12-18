import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Colors, Spacing } from '@/constants/theme';
import { EXERCISES } from '@/data/exercises';
import { plural, workoutDays } from '@/lib/log';
import { useStore } from '@/lib/store';

export default function ProfileScreen() {
  const { entries, measurements, clearAll } = useStore();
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
        <Text style={styles.heading}>Over de app</Text>
        <Text style={styles.muted}>
          {EXERCISES.length} oefeningen met uitleg en bewegend voorbeeld. De uitleg is algemeen
          advies. Vraag bij twijfel of pijn hulp aan een trainer of arts.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Alles wissen</Text>
        <Text style={styles.muted}>
          Verwijdert al je trainingen, records, notities en lichaamsmaten van dit toestel. Dit kan
          niet ongedaan gemaakt worden.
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

const styles = StyleSheet.create({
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
});
