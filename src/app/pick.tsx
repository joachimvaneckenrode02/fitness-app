import { useRouter } from 'expo-router';

import { ExerciseList } from '@/components/exercise-list';
import { useStore } from '@/lib/store';

/** Kiest een oefening voor de training van vandaag. */
export default function PickScreen() {
  const router = useRouter();
  const { addToToday, todayIds } = useStore();
  return (
    <ExerciseList
      selectedIds={todayIds}
      onSelect={(e) => {
        addToToday(e.id);
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
    />
  );
}
