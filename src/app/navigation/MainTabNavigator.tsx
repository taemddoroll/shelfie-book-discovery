import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React from 'react';
import {Icon} from '../../components/Icon';
import {useTheme} from '../../theme';
import {FavouritesStack} from './FavouritesStack';
import {HomeStack} from './HomeStack';
import {NotesStack} from './NotesStack';
import {ProfileStack} from './ProfileStack';
import {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function HomeTabIcon({color, size}: {color: string; size: number}) {
  return <Icon name="home" size={size} color={color} />;
}

function FavouritesTabIcon({color, size}: {color: string; size: number}) {
  return <Icon name="heart" size={size} color={color} />;
}

function NotesTabIcon({color, size}: {color: string; size: number}) {
  return <Icon name="edit-3" size={size} color={color} />;
}

function ProfileTabIcon({color, size}: {color: string; size: number}) {
  return <Icon name="user" size={size} color={color} />;
}

export function MainTabNavigator() {
  const {colors} = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {backgroundColor: colors.surface, borderTopColor: colors.border},
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{title: 'Home', tabBarIcon: HomeTabIcon}}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{title: 'Favourites', tabBarIcon: FavouritesTabIcon}}
      />
      <Tab.Screen
        name="NotesTab"
        component={NotesStack}
        options={{title: 'Notes', tabBarIcon: NotesTabIcon}}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{title: 'Profile', tabBarIcon: ProfileTabIcon}}
      />
    </Tab.Navigator>
  );
}
