import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import {DetailsScreen} from '../../features/books/screens/DetailsScreen';
import {HomeScreen} from '../../features/books/screens/HomeScreen';
import {useTheme} from '../../theme';
import {HomeStackParamList} from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const {colors} = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: colors.surface},
        headerTintColor: colors.text,
      }}>
      <Stack.Screen name="HomeList" component={HomeScreen} options={{headerShown: false}} />
      <Stack.Screen name="BookDetails" component={DetailsScreen} options={{title: 'Book'}} />
    </Stack.Navigator>
  );
}
