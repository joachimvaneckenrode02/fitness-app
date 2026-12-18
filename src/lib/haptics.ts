import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Kort tikje bij een gelogde set. Doet niets waar trillen niet bestaat (web). */
export function tap() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Duidelijker signaal: nieuw record of rusttijd voorbij. */
export function success() {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
