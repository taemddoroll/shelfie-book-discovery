import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {LoadingView} from '../../components/StateViews';
import {restoreSession} from '../../features/auth/authSlice';
import {restoreFavourites} from '../../features/favourites/favouritesSlice';
import {restoreLibraryNotes} from '../../features/library/libraryNotesSlice';
import {useAppDispatch, useAppSelector} from '../hooks';
import {AuthNavigator} from './AuthNavigator';
import {MainTabNavigator} from './MainTabNavigator';

// Sign-in is temporarily bypassed so the app opens straight into the main
// tabs. Flip this back to false to restore the Login/Register gate — the
// auth feature (DummyJSON login, SecureStore session) is untouched.
const SKIP_AUTH = true;

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);

  useEffect(() => {
    dispatch(restoreFavourites());
    dispatch(restoreLibraryNotes());
    dispatch(restoreSession());
  }, [dispatch]);

  if (SKIP_AUTH) {
    return (
      <NavigationContainer>
        <MainTabNavigator />
      </NavigationContainer>
    );
  }

  if (status === 'restoring') {
    return <LoadingView label="Loading Shelfie…" />;
  }

  return (
    <NavigationContainer>
      {status === 'authenticated' ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
