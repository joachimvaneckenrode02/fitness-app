import { useRouter } from 'expo-router';

import { ExerciseList } from '@/components/exercise-list';

export default function LibraryScreen() {
  const router = useRouter();
  return (
    <ExerciseList
      onSelect={(e) => router.push({ pathname: '/exercise/[id]', params: { id: e.id } })}
    />
  );
}
