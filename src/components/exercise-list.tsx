import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ExerciseAnimation } from '@/components/exercise-animation';
import { Spacing, type Palette } from '@/constants/theme';
import { EXERCISES, GROUP_ORDER, type EquipmentGroup, type Exercise } from '@/data/exercises';
import { useColors, useThemed } from '@/lib/theme';

const CHIP_LABEL: { [G in EquipmentGroup]: string } = {
  'Toestellen: benen en billen': 'Toestellen benen',
  'Toestellen: bovenlichaam': 'Toestellen bovenlichaam',
  Kabeltoestellen: 'Kabels',
  'Vrije gewichten': 'Vrije gewichten',
  'Lichaamsgewicht en functioneel': 'Lichaamsgewicht',
  Cardio: 'Cardio',
};

const matches = (e: Exercise, q: string) =>
  [e.name, e.equipment, e.group, ...e.primary, ...e.secondary].some((s) =>
    s.toLowerCase().includes(q),
  );

type Props = {
  onSelect: (exercise: Exercise) => void;
  /** Oefeningen die al gekozen zijn krijgen een vinkje. */
  selectedIds?: string[];
};

/** Doorzoekbare lijst van alle oefeningen, gegroepeerd per soort toestel. */
export function ExerciseList({ onSelect, selectedIds = [] }: Props) {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<EquipmentGroup | null>(null);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = q ? EXERCISES.filter((e) => matches(e, q)) : EXERCISES;
    return GROUP_ORDER.filter((g) => group === null || g === group)
      .map((g) => ({ title: g, data: found.filter((e) => e.group === g) }))
      .filter((s) => s.data.length > 0);
  }, [query, group]);

  const chip = (label: string, value: EquipmentGroup | null) => (
    <Pressable
      key={label}
      onPress={() => setGroup(value)}
      accessibilityRole="button"
      accessibilityState={{ selected: group === value }}
      accessibilityLabel={`Filter: ${label}`}
      testID={`chip-${label}`}
      style={[styles.chip, group === value && styles.chipOn]}>
      <Text style={[styles.chipText, group === value && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(e) => e.id}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.header}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Zoek op toestel, oefening of spier"
            placeholderTextColor={Colors.textSecondary}
            style={styles.search}
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Zoek een oefening"
            testID="search"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.chips}>
            {chip('Alles', null)}
            {GROUP_ORDER.map((g) => chip(CHIP_LABEL[g], g))}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>Geen oefeningen gevonden.</Text>}
      renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onSelect(item)}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          accessibilityRole="button"
          accessibilityLabel={`${item.name}, ${item.primary.join(', ')}`}
          testID={`exercise-${item.id}`}>
          <ExerciseAnimation anim={item.anim} size={64} playing={false} />
          <View style={styles.rowText}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.primary.join(' · ')}</Text>
          </View>
          <Text style={[styles.chevron, selectedIds.includes(item.id) && styles.check]}>
            {selectedIds.includes(item.id) ? '✓' : '›'}
          </Text>
        </Pressable>
      )}
    />
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    content: { padding: Spacing.three, paddingBottom: Spacing.five },
    header: { gap: Spacing.two },
    chips: { gap: Spacing.two, paddingVertical: Spacing.one },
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
    search: {
      backgroundColor: Colors.card,
      color: Colors.text,
      borderRadius: 12,
      paddingHorizontal: Spacing.three,
      minHeight: 48,
      fontSize: 16,
    },
    section: {
      color: Colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginTop: Spacing.four,
      marginBottom: Spacing.two,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
      paddingVertical: Spacing.two,
      minHeight: 72,
    },
    rowPressed: { opacity: 0.6 },
    rowText: { flex: 1, gap: 2 },
    name: { color: Colors.text, fontSize: 17, fontWeight: '600' },
    meta: { color: Colors.textSecondary, fontSize: 14 },
    chevron: {
      color: Colors.textSecondary,
      fontSize: 24,
      minWidth: 24,
      textAlign: 'center',
    },
    check: { color: Colors.accent, fontSize: 20, fontWeight: '700' },
    empty: {
      color: Colors.textSecondary,
      fontSize: 16,
      marginTop: Spacing.four,
      textAlign: 'center',
    },
  });
