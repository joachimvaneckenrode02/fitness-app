import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { type ComponentRef, useEffect, useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { RestBar } from '@/components/rest-bar';
import { SetLogger } from '@/components/set-logger';
import { UndoBar } from '@/components/undo-bar';
import { Spacing, type Palette } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { dateKey, formatDate } from '@/lib/log';
import { useStore } from '@/lib/store';
import { useColors, useThemed } from '@/lib/theme';

export default function TodayScreen() {
  const Colors = useColors();
  const styles = useThemed(makeStyles);
  const router = useRouter();
  const { loaded, todayIds, removeFromToday, addRoutine } = useStore();
  const today = dateKey(new Date());
  const training = todayIds.length > 0;

  // Het scherm blijft aan zolang er een training bezig is.
  useEffect(() => {
    if (!training) return;
    activateKeepAwakeAsync('training').catch(() => {});
    return () => {
      deactivateKeepAwake('training').catch(() => {});
    };
  }, [training]);

  // Een pas toegevoegde oefening komt onderaan te staan: scrol ernaartoe zodat ze zichtbaar is.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const shownCount = useRef<number | null>(null);
  const scrollPending = useRef(false);
  const count = loaded ? todayIds.length : null;
  const scrollToNew = () => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    scroll.current?.scrollToEnd({ animated: true });
  };
  useEffect(() => {
    if (count === null) return;
    const previous = shownCount.current;
    shownCount.current = count;
    if (previous === null || count <= previous) return;
    // Scrol zodra de nieuwe kaart getekend is (onContentSizeChange), met een vangnet erachter.
    scrollPending.current = true;
    const timer = setTimeout(scrollToNew, 400);
    return () => clearTimeout(timer);
  }, [count]);

  if (!loaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} />
      </View>
    );
  }

  const exercises = todayIds.map(getExercise).filter((e) => e !== undefined);

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scroll}
        onContentSizeChange={scrollToNew}
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <Text style={styles.date}>{formatDate(today, true)}</Text>
        {exercises.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Nog geen training vandaag</Text>
            <Text style={styles.emptyText}>
              Kies het toestel of de oefening waar je mee begint. Je ziet de uitleg en kunt meteen
              je sets bijhouden.
            </Text>
          </View>
        )}
        {exercises.map((exercise) => (
          <View key={exercise.id} style={styles.card} testID={`card-${exercise.id}`}>
            <View style={styles.cardHead}>
              <Pressable
                style={styles.cardTitle}
                onPress={() =>
                  router.push({
                    pathname: '/exercise/[id]',
                    params: { id: exercise.id },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Uitleg van ${exercise.name}`}>
                <ExerciseAnimation anim={exercise.anim} size={56} playing={false} />
                <View style={styles.cardText}>
                  <Text style={styles.name}>{exercise.name}</Text>
                  <Text style={styles.link}>Uitleg en voorbeeld bekijken</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => removeFromToday(exercise.id)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${exercise.name} uit de training van vandaag halen`}
                testID={`drop-${exercise.id}`}
                style={styles.drop}>
                <Text style={styles.dropText}>Verwijder</Text>
              </Pressable>
            </View>
            <SetLogger exercise={exercise} />
          </View>
        ))}
        <Button
          label="Oefening toevoegen"
          onPress={() => router.push('/pick')}
          testID="add-exercise"
        />
        {exercises.length === 0 ? (
          <Button
            label="Schema starten"
            variant="secondary"
            onPress={() => router.push('/routines')}
            testID="start-routine"
          />
        ) : (
          <Button
            label="Bewaar deze training als schema"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: '/routine/[id]',
                params: { id: addRoutine(`Training van ${formatDate(today)}`, todayIds) },
              })
            }
            testID="save-as-routine"
          />
        )}
      </ScrollView>
      <UndoBar />
      <RestBar />
    </View>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
    screen: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    content: {
      padding: Spacing.three,
      paddingBottom: Spacing.five,
      gap: Spacing.three,
    },
    date: { color: Colors.textSecondary, fontSize: 15 },
    empty: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.four,
      gap: Spacing.two,
    },
    emptyTitle: { color: Colors.text, fontSize: 20, fontWeight: '700' },
    emptyText: { color: Colors.textSecondary, fontSize: 16, lineHeight: 23 },
    card: {
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.three,
    },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
    cardTitle: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    cardText: { flex: 1, gap: 2 },
    name: { color: Colors.text, fontSize: 18, fontWeight: '700' },
    link: { color: Colors.accent, fontSize: 14 },
    drop: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: Spacing.two,
    },
    dropText: { color: Colors.textSecondary, fontSize: 14 },
  });
