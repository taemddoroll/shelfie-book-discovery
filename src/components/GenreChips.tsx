import React from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity} from 'react-native';
import {ColorPalette, minTouchSize, radii, spacing, typography, useTheme} from '../theme';

export type GenreChipItem = {label: string; value: string};

type Props = {
  items: GenreChipItem[];
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
  showAllOption?: boolean;
  allLabel?: string;
  testID?: string;
};

/** Horizontal single-select chip row used to browse Home by genre and to filter the Notes list by genre. */
export function GenreChips({
  items,
  selectedValue,
  onSelect,
  showAllOption = true,
  allLabel = 'All',
  testID,
}: Props) {
  const data: (GenreChipItem | null)[] = showAllOption ? [null, ...items] : items;
  const {colors} = useTheme();
  const styles = createStyles(colors);

  return (
    <FlatList
      testID={testID}
      horizontal
      showsHorizontalScrollIndicator={false}
      data={data}
      keyExtractor={item => item?.value ?? '__all__'}
      contentContainerStyle={styles.row}
      renderItem={({item}) => {
        const isSelected = item ? item.value === selectedValue : selectedValue === null;
        return (
          <TouchableOpacity
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => onSelect(item ? item.value : null)}
            accessibilityRole="button"
            accessibilityState={{selected: isSelected}}
            accessibilityLabel={item ? item.label : allLabel}
            testID={`genre-chip-${item?.value ?? 'all'}`}>
            <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
              {item ? item.label : allLabel}
            </Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  row: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  chip: {
    minHeight: minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipLabel: {
    ...typography.label,
    color: colors.text,
  },
    chipLabelSelected: {
      color: colors.textInverse,
    },
  });
}
