import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing, type Palette } from '@/constants/theme';
import { success } from '@/lib/haptics';
import { formatClock } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useKeyboardVisible } from '@/lib/use-keyboard-visible';
import { useThemed } from '@/lib/theme';

/** Balk met de aflopende rusttijd. Start vanzelf na elke krachtset. */
export function RestBar() {
  const styles = useThemed(makeStyles);
  const { restEnd, startRest, stopRest } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const typing = useKeyboardVisible();

  useEffect(() => {
    if (restEnd === null) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [restEnd]);

  const remaining = restEnd === null ? 0 : (restEnd - now) / 1000;
  const done = restEnd !== null && remaining <= 0;

  useEffect(() => {
    if (!done) return;
    success();
    // Laat "Rust voorbij" nog even staan en ruim dan op.
    const timer = setTimeout(stopRest, 4000);
    return () => clearTimeout(timer);
  }, [done, stopRest]);

  // Tijdens het typen maakt de balk plaats voor de invoervelden; de timer loopt gewoon door.
  if (restEnd === null || typing) return null;

  return (
    <View
      style={[styles.bar, done && styles.barDone]}
      accessibilityLiveRegion="polite"
      testID="rest-bar">
      <View style={styles.text}>
        <Text style={[styles.label, done && styles.onDone]}>{done ? 'Rust voorbij' : 'Rust'}</Text>
        {!done && (
          <Text style={styles.clock} testID="rest-clock">
            {formatClock(remaining)}
          </Text>
        )}
      </View>
      {!done && (
        <Pressable
          onPress={() => startRest(Math.max(0, remaining) + 30)}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel="30 seconden langer rusten"
          testID="rest-more">
          <Text style={styles.buttonText}>+30 s</Text>
        </Pressable>
      )}
      <Pressable
        onPress={stopRest}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={done ? 'Sluiten' : 'Rust overslaan'}
        testID="rest-skip">
        <Text style={[styles.buttonText, done && styles.onDone]}>
          {done ? 'Sluiten' : 'Overslaan'}
        </Text>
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
      borderTopColor: Colors.border,
      paddingHorizontal: Spacing.three,
      minHeight: 60,
    },
    barDone: { backgroundColor: Colors.accent },
    text: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: Spacing.two,
    },
    label: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },
    onDone: { color: Colors.onAccent },
    clock: {
      color: Colors.text,
      fontSize: 30,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    button: {
      minHeight: 48,
      minWidth: 48,
      justifyContent: 'center',
      paddingHorizontal: Spacing.two,
    },
    buttonText: { color: Colors.accent, fontSize: 16, fontWeight: '700' },
  });
