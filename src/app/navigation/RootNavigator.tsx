import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {LoadingView} from '../../components/StateViews';
import {restoreSession} from '../../features/auth/authSlice';
import {restoreFavourites} from '../../features/favourites/favouritesSlice';
import {useAppDispatch, useAppSelector} from '../hooks';
import {AuthNavigator} from './AuthNavigator';
import {MainTabNavigator} from './MainTabNavigator';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);

  useEffect(() => {
    dispatch(restoreFavourites());
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'restoring') {
    return <LoadingView label="Loading Shelfie…" />;
  }

  return (
    <NavigationContainer>
      {status === 'authenticated' ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
