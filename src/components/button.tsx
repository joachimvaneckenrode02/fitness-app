import { Pressable, StyleSheet, Text } from 'react-native';

import { Spacing, type Palette } from '@/constants/theme';
import { useThemed } from '@/lib/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  testID?: string;
};

export function Button({ label, onPress, variant = 'primary', testID }: Props) {
  const styles = useThemed(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed]}>
      <Text
        style={[
          styles.label,
          variant === 'secondary' && styles.labelLight,
          variant === 'danger' && styles.labelDanger,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const makeStyles = (Colors: Palette) =>
  StyleSheet.create({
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
    labelDanger: { color: Colors.onDanger },
  });
