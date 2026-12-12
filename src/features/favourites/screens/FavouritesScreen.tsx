import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useCallback} from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {EmptyView} from '../../../components/StateViews';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {FavouritesStackParamList} from '../../../app/navigation/types';
import {ColorPalette, spacing, typography, useTheme} from '../../../theme';
import {BookCard} from '../../books/components/BookCard';
import {Book} from '../../books/types';
import {FavouriteBook, selectFavouritesList, toggleFavourite} from '../favouritesSlice';

type Props = NativeStackScreenProps<FavouritesStackParamList, 'FavouritesList'>;

export function FavouritesScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavouritesList);
  const {colors} = useTheme();
  const styles = createStyles(colors);

  const handleOpenDetails = useCallback(
    (book: FavouriteBook) => {
      navigation.navigate('BookDetails', {bookId: book.id, title: book.title});
    },
    [navigation],
  );

  const handleRemove = useCallback(
    (book: Book) => {
      dispatch(toggleFavourite(book));
    },
    [dispatch],
  );

  return (
    <ScreenContainer edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.heading}>Favourites</Text>
        <Text style={styles.subheading}>
          {favourites.length} {favourites.length === 1 ? 'book' : 'books'} saved
        </Text>
      </View>

      {favourites.length === 0 ? (
        <EmptyView
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any book to save it here."
        />
      ) : (
        <FlatList
          data={favourites}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({item}) => (
            <BookCard
              book={item}
              isFavourite
              onPress={() => handleOpenDetails(item)}
              onToggleFavourite={() => handleRemove(item)}
            />
          )}
        />
      )}
    </ScreenContainer>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    header: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
    },
    heading: {
      ...typography.heading,
      color: colors.text,
    },
    subheading: {
      ...typography.body,
      color: colors.textMuted,
      marginTop: spacing.xxs,
      marginBottom: spacing.sm,
    },
    listContent: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl,
    },
  });
}
