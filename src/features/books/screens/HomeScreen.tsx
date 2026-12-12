import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useCallback, useState} from 'react';
import {ActivityIndicator, FlatList, StyleSheet, Text, View} from 'react-native';
import {GenreChips} from '../../../components/GenreChips';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {SearchBar} from '../../../components/SearchBar';
import {EmptyView, ErrorView, LoadingView} from '../../../components/StateViews';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {HomeStackParamList} from '../../../app/navigation/types';
import {ColorPalette, spacing, typography, useTheme} from '../../../theme';
import {GENRES} from '../../../services/apiConfig';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetBooksQuery} from '../booksApi';
import {BookCard} from '../components/BookCard';
import {Book, BooksQueryArgs} from '../types';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeList'>;

export function HomeScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const favouriteIds = useAppSelector(state => state.favourites.items);

  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [committedQuery, setCommittedQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>(GENRES[0].subject);

  const queryArgs: BooksQueryArgs = committedQuery
    ? {mode: 'search', query: committedQuery, page}
    : {mode: 'subject', subject: selectedGenre, page};

  const genreChipItems = GENRES.map(g => ({label: g.label, value: g.subject}));
  const selectedGenreLabel = GENRES.find(g => g.subject === selectedGenre)?.label ?? selectedGenre;

  const {data, isLoading, isFetching, isError, refetch} = useGetBooksQuery(queryArgs);

  const books = data?.items ?? [];
  const hasMore = data?.hasMore ?? false;
  const isLoadingMore = isFetching && page > 1;

  const handleEndReached = useCallback(() => {
    if (!isFetching && hasMore) {
      setPage(prev => prev + 1);
    }
  }, [isFetching, hasMore]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleSubmitSearch = useCallback(() => {
    setPage(1);
    setCommittedQuery(searchText.trim());
  }, [searchText]);

  const handleClearSearch = useCallback(() => {
    setSearchText('');
    setPage(1);
    setCommittedQuery('');
  }, []);

  const handleSelectGenre = useCallback((subject: string | null) => {
    setPage(1);
    setSelectedGenre(subject ?? GENRES[0].subject);
  }, []);

  const handleOpenDetails = useCallback(
    (book: Book) => {
      navigation.navigate('BookDetails', {bookId: book.id, title: book.title});
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (book: Book) => {
      dispatch(toggleFavourite(book));
    },
    [dispatch],
  );

  const firstName = useAppSelector(state => state.auth.user?.firstName);
  const {colors} = useTheme();
  const styles = createStyles(colors);

  return (
    <ScreenContainer edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{firstName ? `Hi, ${firstName}` : 'Discover books'}</Text>
        </View>
        <Text style={styles.subheading}>
          {committedQuery ? `Results for "${committedQuery}"` : `Trending in ${selectedGenreLabel}`}
        </Text>
      </View>

      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        onSubmit={handleSubmitSearch}
        onClear={handleClearSearch}
      />

      {!committedQuery && (
        <View style={styles.genreChipsWrapper}>
          <GenreChips
            items={genreChipItems}
            selectedValue={selectedGenre}
            onSelect={handleSelectGenre}
            showAllOption={false}
            testID="home-genre-chips"
          />
        </View>
      )}

      {isLoading ? (
        <LoadingView label="Finding books…" />
      ) : isError && books.length === 0 ? (
        <ErrorView message="Could not reach Open Library. Check your connection and try again." onRetry={refetch} />
      ) : books.length === 0 ? (
        <EmptyView
          icon="search"
          title="No books found"
          message={committedQuery ? 'Try a different title or author.' : undefined}
        />
      ) : (
        <FlatList
          data={books}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({item}) => (
            <BookCard
              book={item}
              isFavourite={!!favouriteIds[item.id]}
              onPress={() => handleOpenDetails(item)}
              onToggleFavourite={() => handleToggleFavourite(item)}
            />
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.footer}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : undefined
          }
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
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    genreChipsWrapper: {
      marginBottom: spacing.xs,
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
    footer: {
      paddingVertical: spacing.lg,
    },
  });
}
