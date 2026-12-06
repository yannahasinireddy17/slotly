import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme/colors';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  variant?: 'solid' | 'light';
  disabled?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  variant = 'solid',
  disabled = false,
}: PrimaryButtonProps) {
  const isLight = variant === 'light';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isLight ? styles.lightButton : styles.solidButton,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, isLight && styles.lightLabel]}>{label}</Text>
      {icon ? (
        <MaterialCommunityIcons
          color={isLight ? colors.purple : colors.white}
          name={icon}
          size={20}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 24,
  },
  solidButton: {
    backgroundColor: colors.purple,
  },
  lightButton: {
    backgroundColor: colors.lavender,
  },
  label: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  lightLabel: {
    color: colors.purple,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  disabled: { opacity: 0.6 },
});
