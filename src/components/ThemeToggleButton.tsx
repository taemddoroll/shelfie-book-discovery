import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {ColorPalette, minTouchSize, useTheme} from '../theme';
import {Icon} from './Icon';

export function ThemeToggleButton() {
  const {colors, mode, toggleMode} = useTheme();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
      style={styles.button}
      onPress={toggleMode}
      testID="theme-toggle-button">
      <Icon name={mode === 'dark' ? 'sun' : 'moon'} size={22} color={colors.text} />
    </TouchableOpacity>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    button: {
      width: minTouchSize,
      height: minTouchSize,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
