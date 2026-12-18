import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { Colors } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return (
      <Ionicons
        name={name}
        color={typeof color === 'string' ? color : Colors.textSecondary}
        size={size}
      />
    );
  };

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
        },
        // Anders schuift de tabbalk boven het toetsenbord en bedekt hij de invoervelden.
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textSecondary,
        sceneStyle: { backgroundColor: Colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Vandaag', tabBarIcon: icon('today-outline') }} />
      <Tabs.Screen
        name="exercises"
        options={{ title: 'Oefeningen', tabBarIcon: icon('barbell-outline') }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Voortgang',
          tabBarIcon: icon('stats-chart-outline'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profiel', tabBarIcon: icon('person-outline') }}
      />
    </Tabs>
  );
}
