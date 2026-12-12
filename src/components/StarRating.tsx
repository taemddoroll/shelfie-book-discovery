import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {Icon} from './Icon';
import {minTouchSize, spacing, useTheme} from '../theme';

type Props = {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  readonly?: boolean;
  testID?: string;
};

const STAR_VALUES = [1, 2, 3, 4, 5];

/** Tapping the already-selected star clears the rating back to 0. */
export function StarRating({value, onChange, size = 28, readonly = false, testID}: Props) {
  const {colors} = useTheme();
  const styles = createStyles();

  return (
    <View style={styles.row} testID={testID}>
      {STAR_VALUES.map(star => (
        <TouchableOpacity
          key={star}
          disabled={readonly || !onChange}
          onPress={() => onChange?.(star === value ? 0 : star)}
          accessibilityRole="button"
          accessibilityLabel={`Rate ${star} star${star > 1 ? 's' : ''}`}
          accessibilityState={{selected: star <= value}}
          style={styles.starButton}>
          <Icon name="star" size={size} color={star <= value ? colors.accent : colors.border} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

function createStyles() {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
    },
    starButton: {
      minWidth: minTouchSize,
      minHeight: minTouchSize,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: -spacing.xs,
    },
  });
}
