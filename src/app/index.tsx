import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { ExerciseAnimation } from '@/components/exercise-animation';
import { Colors, Spacing } from '@/constants/theme';
import { EXERCISES, GROUP_ORDER, type Exercise } from '@/data/exercises';

const matches = (e: Exercise, q: string) =>
  [e.name, e.equipment, ...e.primary, ...e.secondary].some((s) => s.toLowerCase().includes(q));

export default function LibraryScreen() {
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = q ? EXERCISES.filter((e) => matches(e, q)) : EXERCISES;
    return GROUP_ORDER.map((group) => ({
      title: group,
      data: found.filter((e) => e.group === group),
    })).filter((s) => s.data.length > 0);
  }, [query]);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(e) => e.id}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Zoek op toestel, oefening of spier"
          placeholderTextColor={Colors.textSecondary}
          style={styles.search}
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Zoek een oefening"
        />
      }
      ListEmptyComponent={<Text style={styles.empty}>Geen oefeningen gevonden.</Text>}
      renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/exercise/[id]', params: { id: item.id } }} asChild>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.primary.join(', ')}`}>
            <ExerciseAnimation anim={item.anim} size={64} playing={false} />
            <View style={styles.rowText}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.primary.join(' · ')}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, paddingBottom: Spacing.five },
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
  chevron: { color: Colors.textSecondary, fontSize: 24 },
  empty: { color: Colors.textSecondary, fontSize: 16, marginTop: Spacing.four, textAlign: 'center' },
});
