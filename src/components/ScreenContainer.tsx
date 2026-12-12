import React, {PropsWithChildren} from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import {SafeAreaView, Edge} from 'react-native-safe-area-context';
import {ColorPalette, useTheme} from '../theme';

type Props = PropsWithChildren<{
  edges?: Edge[];
  style?: ViewStyle;
}>;

export function ScreenContainer({children, edges = ['top', 'bottom'], style}: Props) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <View style={[styles.container, style]}>{children}</View>
    </SafeAreaView>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
    },
  });
}
