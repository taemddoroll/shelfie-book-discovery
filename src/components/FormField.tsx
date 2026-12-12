import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import {Icon} from './Icon';
import {ColorPalette, minTouchSize, radii, spacing, typography, useTheme} from '../theme';

type Props = TextInputProps & {
  label: string;
  error?: string;
  secure?: boolean;
  testID?: string;
};

export function FormField({label, error, secure, style, testID, ...inputProps}: Props) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  const [hidden, setHidden] = useState(!!secure);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, !!error && styles.inputRowError]}>
        <TextInput
          testID={testID}
          style={[styles.input, style]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
        />
        {secure && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            onPress={() => setHidden(prev => !prev)}>
            <Icon name={hidden ? 'eye' : 'eye-off'} size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {!!error && (
        <Text style={styles.error} testID={testID ? `${testID}-error` : undefined}>
          {error}
        </Text>
      )}
    </View>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: {
      marginBottom: spacing.md,
    },
    label: {
      ...typography.label,
      color: colors.textMuted,
      marginBottom: spacing.xxs,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: minTouchSize,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.sm,
    },
    inputRowError: {
      borderColor: colors.error,
    },
    input: {
      flex: 1,
      ...typography.body,
      color: colors.text,
      paddingVertical: spacing.sm,
    },
    error: {
      ...typography.caption,
      color: colors.error,
      marginTop: spacing.xxs,
    },
  });
}
