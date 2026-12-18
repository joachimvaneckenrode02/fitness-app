import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider } from '@/lib/store';
import { AppThemeProvider, useTheme } from '@/lib/theme';

function Screens() {
  const { name, colors } = useTheme();
  const base = name === 'licht' ? DefaultTheme : DarkTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      primary: colors.accent,
      border: colors.border,
    },
  };
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={name === 'licht' ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerBackTitle: 'Terug',
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="exercise/[id]" options={{ title: '' }} />
        <Stack.Screen name="pick" options={{ title: 'Oefening kiezen', presentation: 'modal' }} />
        <Stack.Screen name="body" options={{ title: 'Lichaamsmaten' }} />
        <Stack.Screen name="routines" options={{ title: "Trainingsschema's" }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Schema' }} />
        <Stack.Screen name="backup" options={{ title: 'Back-up' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <StoreProvider>
        <Screens />
      </StoreProvider>
    </AppThemeProvider>
  );
}
