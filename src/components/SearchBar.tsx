import React from 'react';
import {StyleSheet, TextInput, TouchableOpacity, View} from 'react-native';
import {Icon} from './Icon';
import {ColorPalette, minTouchSize, radii, spacing, typography, useTheme} from '../theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  placeholder?: string;
};

export function SearchBar({value, onChangeText, onSubmit, onClear, placeholder}: Props) {
  const {colors} = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.row}>
      <Icon name="search" size={18} color={colors.textMuted} />
      <TextInput
        testID="search-input"
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        placeholder={placeholder ?? 'Search books by title or author'}
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
          onPress={onClear}
          testID="search-clear">
          <Icon name="x" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: minTouchSize,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.sm,
      marginHorizontal: spacing.md,
      marginBottom: spacing.sm,
    },
    input: {
      flex: 1,
      marginLeft: spacing.xs,
      ...typography.body,
      color: colors.text,
      paddingVertical: spacing.sm,
    },
  });
}
