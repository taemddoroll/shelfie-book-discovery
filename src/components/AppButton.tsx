import React from 'react';
import {
  ActivityIndicator,
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {ColorPalette, minTouchSize, radii, spacing, typography, useTheme} from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  testID,
}: Props) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        styles.variants[variant],
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.textInverse : colors.primary} />
      ) : (
        <Text style={[styles.label, styles.textVariants[variant]]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

function createStyles(colors: ColorPalette) {
  const base = StyleSheet.create({
    base: {
      minHeight: minTouchSize,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      flexDirection: 'row',
    },
    label: {
      ...typography.subtitle,
    },
    disabled: {
      opacity: 0.5,
    },
  });

  const variants: Record<Variant, ViewStyle> = StyleSheet.create({
    primary: {
      backgroundColor: colors.primary,
    },
    secondary: {
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
  });

  const textVariants = StyleSheet.create({
    primary: {color: colors.textInverse},
    secondary: {color: colors.text},
    ghost: {color: colors.primary},
  });

  return {...base, variants, textVariants};
}
