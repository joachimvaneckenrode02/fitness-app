import { useLocalSearchParams, useRouter } from 'expo-router';

import { ExerciseList } from '@/components/exercise-list';
import { useStore } from '@/lib/store';

/** Kiest een oefening voor de training van vandaag, of voor een schema (parameter `routine`). */
export default function PickScreen() {
  const router = useRouter();
  const { routine: routineId } = useLocalSearchParams<{ routine?: string }>();
  const { addToToday, todayIds, routines, updateRoutine } = useStore();
  const routine = routineId ? routines.find((r) => r.id === routineId) : undefined;
  return (
    <ExerciseList
      selectedIds={routine ? routine.exerciseIds : todayIds}
      onSelect={(e) => {
        if (routine) {
          if (!routine.exerciseIds.includes(e.id))
            updateRoutine(routine.id, { exerciseIds: [...routine.exerciseIds, e.id] });
        } else addToToday(e.id);
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
    />
  );
}
