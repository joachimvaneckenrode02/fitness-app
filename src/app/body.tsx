import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { LineChart } from '@/components/line-chart';
import { Spacing, type Palette } from '@/constants/theme';
import {
  MEASURES,
  measurementsFor,
  measureSeries,
  validateMeasure,
  type MeasureKey,
} from '@/lib/body';
import { tap } from '@/lib/haptics';
import { dateKey, formatDate, formatNumber } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useColors, useThemed } from '@/lib/theme';

/** Lichaamsmaten invullen en opvolgen: gewicht, vetpercentage en omtrekken. */
export default function BodyScreen() {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const { measurements, addMeasurement, removeMeasurement } = useStore();
  const { width } = useWindowDimensions();
  const [key, setKey] = useState<MeasureKey>('weight');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const measure = MEASURES.find((m) => m.key === key)!;
  const history = measurementsFor(measurements, key);
  const points = measureSeries(measurements, key);
  const today = dateKey(new Date());
  const hasToday = history.some((m) => m.date === today);
  const inner = Math.min(width, 600) - Spacing.three * 4;

  const submit = () => {
    const result = validateMeasure(key, text);
    if (!result.ok) return setError(result.error);
    addMeasurement(key, result.value);
    tap();
    setText('');
    setError('');
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.content}>
      <View style={styles.chips}>
        {MEASURES.map((m) => (
          <Pressable
            key={m.key}
            onPress={() => {
              setKey(m.key);
              setText('');
              setError('');
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: key === m.key }}
            accessibilityLabel={m.label}
            testID={`measure-${m.key}`}
            style={[styles.chip, key === m.key && styles.chipOn]}>
            <Text style={[styles.chipText, key === m.key && styles.chipTextOn]}>{m.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>
          {measure.label} vandaag ({measure.unit})
        </Text>
        <View style={styles.row}>
          <TextInput
            value={text}
            onChangeText={setText}
            keyboardType="decimal-pad"
            inputMode="decimal"
            maxLength={6}
            placeholder={history[0] ? formatNumber(history[0].value) : '0'}
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
            onSubmitEditing={submit}
            accessibilityLabel={`${measure.label} in ${measure.unit}`}
            testID="measure-input"
          />
          <Pressable
            onPress={submit}
            accessibilityRole="button"
            accessibilityLabel="Meting opslaan"
            testID="measure-save"
            style={({ pressed }) => [styles.save, pressed && { opacity: 0.7 }]}>
            <Text style={styles.saveText}>✓</Text>
          </Pressable>
        </View>
        {hasToday && <Text style={styles.muted}>Een nieuwe meting vervangt die van vandaag.</Text>}
        {error !== '' && (
          <Text style={styles.error} accessibilityLiveRegion="polite" testID="measure-error">
            {error}
          </Text>
        )}
      </View>

      {history.length === 0 ? (
        <Text style={styles.muted}>
          Nog geen metingen voor {measure.label.toLowerCase()}. Meet bij voorkeur telkens op
          hetzelfde moment, bijvoorbeeld ’s ochtends.
        </Text>
      ) : (
        <View style={styles.card}>
          <LineChart
            points={points}
            unit={measure.unit}
            width={inner}
            noun={['meting', 'metingen']}
          />
        </View>
      )}

      {history.map((m, i) => (
        <View key={m.id} style={styles.item}>
          <Text style={styles.itemDate}>{formatDate(m.date, true)}</Text>
          <Text style={styles.itemValue} testID={`measure-row-${i}`}>
            {formatNumber(m.value)} {measure.unit}
          </Text>
          <Pressable
            onPress={() => removeMeasurement(m.id)}
            accessibilityRole="button"
            accessibilityLabel={`Meting van ${formatDate(m.date, true)} verwijderen`}
            testID={`measure-remove-${i}`}
            style={styles.remove}>
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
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
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
    chip: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: Spacing.three,
      borderRadius: 24,
      backgroundColor: Colors.card,
    },
    chipOn: { backgroundColor: Colors.accent },
    chipText: { color: Colors.text, fontSize: 15, fontWeight: '600' },
    chipTextOn: { color: Colors.onAccent },
    card: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.two,
    },
    label: { color: Colors.textSecondary, fontSize: 14 },
    row: { flexDirection: 'row', gap: Spacing.two },
    input: {
      flex: 1,
      minWidth: 0,
      backgroundColor: Colors.background,
      borderColor: Colors.border,
      borderWidth: 1,
      borderRadius: 10,
      color: Colors.text,
      fontSize: 22,
      fontWeight: '700',
      minHeight: 52,
      paddingHorizontal: Spacing.three,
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
    muted: { color: Colors.textSecondary, fontSize: 15, lineHeight: 21 },
    error: { color: Colors.dangerText, fontSize: 14 },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.card,
      borderRadius: 12,
      paddingLeft: Spacing.three,
      minHeight: 52,
    },
    itemDate: { color: Colors.textSecondary, fontSize: 15, flex: 1 },
    itemValue: { color: Colors.text, fontSize: 17, fontWeight: '700' },
    remove: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    removeText: { color: Colors.textSecondary, fontSize: 16 },
  });
