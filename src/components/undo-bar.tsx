import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { tap } from '@/lib/haptics';
import { describeEntry } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useThemed } from '@/lib/theme';

const SECONDS = 6;

/**
 * Melding onderaan het scherm na het verwijderen van een set of sessie, met "Ongedaan maken".
 * Staat los van de oefeningkaart, zodat ze ook zichtbaar blijft als die kaart verdwijnt of
 * buiten beeld staat.
 */
export function UndoBar() {
  const styles = useThemed(makeStyles);
  const { removedEntry, undoRemove, dismissRemoved } = useStore();

  useEffect(() => {
    if (!removedEntry) return;
    const timer = setTimeout(dismissRemoved, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [removedEntry, dismissRemoved]);

  if (!removedEntry) return null;
  const cardio = getExercise(removedEntry.exerciseId)?.kind === 'cardio';

  return (
    <View style={styles.bar} accessibilityLiveRegion="polite" testID="undo-bar">
      <Text style={styles.text} numberOfLines={2} testID="undo-text">
        {cardio ? 'Sessie' : 'Set'} verwijderd: {describeEntry(removedEntry)}
      </Text>
      <Pressable
        onPress={() => {
          tap();
          undoRemove();
        }}
        accessibilityRole="button"
        accessibilityLabel="Verwijderen ongedaan maken"
        testID="undo"
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}>
        <Text style={styles.action}>Ongedaan maken</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      backgroundColor: Colors.cardRaised,
      borderTopWidth: 1,
      borderTopColor: Colors.accent,
      paddingLeft: Spacing.three,
      paddingRight: Spacing.one,
      minHeight: 56,
    },
    text: { flex: 1, color: Colors.text, fontSize: 15 },
    button: { minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two },
    action: { color: Colors.accent, fontSize: 16, fontWeight: '700' },
  });
