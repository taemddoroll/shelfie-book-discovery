import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import {DetailsScreen} from '../../features/books/screens/DetailsScreen';
import {FavouritesScreen} from '../../features/favourites/screens/FavouritesScreen';
import {useTheme} from '../../theme';
import {FavouritesStackParamList} from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

export function FavouritesStack() {
  const {colors} = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: colors.surface},
        headerTintColor: colors.text,
      }}>
      <Stack.Screen name="FavouritesList" component={FavouritesScreen} options={{headerShown: false}} />
      <Stack.Screen name="BookDetails" component={DetailsScreen} options={{title: 'Book'}} />
    </Stack.Navigator>
  );
}
