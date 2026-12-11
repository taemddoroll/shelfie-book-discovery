import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {useAppDispatch} from '../app/hooks';
import {logout} from '../features/auth/authSlice';
import {colors, minTouchSize} from '../theme';
import {Icon} from './Icon';

export function LogoutButton() {
  const dispatch = useAppDispatch();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Log out"
      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
      style={styles.button}
      onPress={() => dispatch(logout())}
      testID="logout-button">
      <Icon name="log-out" size={22} color={colors.text} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
