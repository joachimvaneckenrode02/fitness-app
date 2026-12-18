import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing, type Palette } from '@/constants/theme';
import { dateKey, MONTH_NAMES, monthGrid } from '@/lib/log';
import { useThemed } from '@/lib/theme';

const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

/** Maandkalender waarop trainingsdagen gekleurd zijn. */
export function Calendar({ trainedDays }: { trainedDays: Set<string> }) {
  const styles = useThemed(makeStyles);
  const now = new Date();
  const [offset, setOffset] = useState(0);
  const shown = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const today = dateKey(now);
  const weeks = monthGrid(shown.getFullYear(), shown.getMonth());
  const count = weeks.flat().filter((d) => d && trainedDays.has(d)).length;

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Pressable
          onPress={() => setOffset(offset - 1)}
          style={styles.nav}
          accessibilityRole="button"
          accessibilityLabel="Vorige maand"
          testID="cal-prev">
          <Text style={styles.navText}>‹</Text>
        </Pressable>
        <Text style={styles.title} testID="cal-title">
          {MONTH_NAMES[shown.getMonth()]} {shown.getFullYear()}
        </Text>
        <Pressable
          onPress={() => setOffset(offset + 1)}
          disabled={offset >= 0}
          style={[styles.nav, offset >= 0 && styles.navOff]}
          accessibilityRole="button"
          accessibilityLabel="Volgende maand"
          testID="cal-next">
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>
      <View style={styles.week}>
        {WEEKDAYS.map((d) => (
          <Text key={d} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>
      {weeks.map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((day, j) => {
            const trained = !!day && trainedDays.has(day);
            return (
              <View key={j} style={styles.cell}>
                {day && (
                  <View
                    style={[
                      styles.day,
                      trained && styles.dayTrained,
                      day === today && styles.dayToday,
                    ]}
                    accessible
                    accessibilityLabel={`${Number(day.slice(8))} ${MONTH_NAMES[shown.getMonth()]}${trained ? ', getraind' : ''}`}
                    testID={trained ? 'cal-trained' : undefined}>
                    <Text style={[styles.dayText, trained && styles.dayTextTrained]}>
                      {Number(day.slice(8))}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      ))}
      <Text style={styles.summary}>
        {count === 1 ? '1 trainingsdag' : `${count} trainingsdagen`} deze maand
      </Text>
    </View>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.one,
    },
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: Colors.text,
      fontSize: 17,
      fontWeight: '700',
      textTransform: 'capitalize',
    },
    nav: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navOff: { opacity: 0.25 },
    navText: { color: Colors.text, fontSize: 28 },
    week: { flexDirection: 'row' },
    weekday: {
      flex: 1,
      textAlign: 'center',
      color: Colors.textSecondary,
      fontSize: 13,
      paddingVertical: Spacing.one,
    },
    cell: { flex: 1, alignItems: 'center', paddingVertical: 3 },
    day: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayTrained: { backgroundColor: Colors.accent },
    dayToday: { borderWidth: 2, borderColor: Colors.text },
    dayText: { color: Colors.text, fontSize: 15 },
    dayTextTrained: { color: Colors.onAccent, fontWeight: '800' },
    summary: {
      color: Colors.textSecondary,
      fontSize: 14,
      marginTop: Spacing.one,
    },
  });
