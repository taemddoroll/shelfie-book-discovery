import {DefaultTheme, NavigationContainer, Theme} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {LoadingView} from '../../components/StateViews';
import {restoreSession} from '../../features/auth/authSlice';
import {restoreFavourites} from '../../features/favourites/favouritesSlice';
import {restoreLibraryNotes} from '../../features/library/libraryNotesSlice';
import {restoreProfileOverride} from '../../features/profile/profileSlice';
import {useTheme} from '../../theme';
import {useAppDispatch, useAppSelector} from '../hooks';
import {AuthNavigator} from './AuthNavigator';
import {MainTabNavigator} from './MainTabNavigator';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const {colors, mode} = useTheme();

  useEffect(() => {
    dispatch(restoreFavourites());
    dispatch(restoreLibraryNotes());
    dispatch(restoreProfileOverride());
    dispatch(restoreSession());
  }, [dispatch]);

  const navigationTheme: Theme = {
    ...DefaultTheme,
    dark: mode === 'dark',
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
      notification: colors.error,
    },
  };

  if (status === 'restoring') {
    return <LoadingView label="Loading Shelfie…" />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === 'authenticated' ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
