import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  testID?: string;
};

export function Button({ label, onPress, variant = 'primary', testID }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed]}>
      <Text style={[styles.label, variant !== 'primary' && styles.labelLight]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  primary: { backgroundColor: Colors.accent },
  secondary: { backgroundColor: Colors.cardRaised },
  danger: { backgroundColor: Colors.danger },
  pressed: { opacity: 0.7 },
  label: { color: Colors.onAccent, fontSize: 17, fontWeight: '700' },
  labelLight: { color: Colors.text },
});
