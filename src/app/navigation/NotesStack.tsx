import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import {DetailsScreen} from '../../features/books/screens/DetailsScreen';
import {NotesScreen} from '../../features/library/screens/NotesScreen';
import {useTheme} from '../../theme';
import {NotesStackParamList} from './types';

const Stack = createNativeStackNavigator<NotesStackParamList>();

export function NotesStack() {
  const {colors} = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: colors.surface},
        headerTintColor: colors.text,
      }}>
      <Stack.Screen name="NotesList" component={NotesScreen} options={{headerShown: false}} />
      <Stack.Screen name="BookDetails" component={DetailsScreen} options={{title: 'Book'}} />
    </Stack.Navigator>
  );
}
