import {RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useLayoutEffect} from 'react';
import {Image, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {ErrorView, LoadingView} from '../../../components/StateViews';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {BookDetailsParams} from '../../../app/navigation/types';
import {colors, minTouchSize, radii, spacing, typography} from '../../../theme';
import {coverImageUrl} from '../../../utils/openLibrary';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetBookDetailsQuery} from '../booksApi';

// Mounted inside both HomeStack and FavouritesStack, so it only depends on
// the one route it needs rather than either stack's full param list.
type DetailsRouteParamList = {BookDetails: BookDetailsParams};

type Props = {
  route: RouteProp<DetailsRouteParamList, 'BookDetails'>;
  navigation: NativeStackNavigationProp<DetailsRouteParamList, 'BookDetails'>;
};

export function DetailsScreen({route, navigation}: Props) {
  const {bookId, title} = route.params;
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state => !!state.favourites.items[bookId]);

  const {data, isLoading, isError, refetch} = useGetBookDetailsQuery(bookId);

  useLayoutEffect(() => {
    navigation.setOptions({title: title ?? data?.title ?? 'Book'});
  }, [navigation, title, data?.title]);

  function handleToggleFavourite() {
    if (!data) {
      return;
    }
    dispatch(
      toggleFavourite({
        id: data.id,
        title: data.title,
        authors: data.authors,
        coverId: data.coverId,
      }),
    );
  }

  if (isLoading) {
    return (
      <ScreenContainer edges={[]}>
        <LoadingView label="Loading book…" />
      </ScreenContainer>
    );
  }

  if (isError || !data) {
    return (
      <ScreenContainer edges={[]}>
        <ErrorView message="Could not load this book's details." onRetry={refetch} />
      </ScreenContainer>
    );
  }

  const cover = coverImageUrl(data.coverId, 'L');

  return (
    <ScreenContainer edges={[]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.coverRow}>
          <View style={styles.coverWrapper}>
            {cover ? (
              <Image source={{uri: cover}} style={styles.cover} resizeMode="cover" />
            ) : (
              <View style={[styles.cover, styles.coverPlaceholder]}>
                <Icon name="book" size={40} color={colors.textMuted} />
              </View>
            )}
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.title}>{data.title}</Text>
            <Text style={styles.author}>
              {data.authors.length ? data.authors.join(', ') : 'Unknown author'}
            </Text>
            {!!data.firstPublishDate && (
              <Text style={styles.meta}>First published {data.firstPublishDate}</Text>
            )}

            <TouchableOpacity
              style={[styles.favouriteButton, isFavourite && styles.favouriteButtonActive]}
              onPress={handleToggleFavourite}
              accessibilityRole="button"
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              testID="details-favourite-toggle">
              <Icon
                name="heart"
                size={18}
                color={isFavourite ? colors.textInverse : colors.primary}
              />
              <Text style={[styles.favouriteLabel, isFavourite && styles.favouriteLabelActive]}>
                {isFavourite ? 'In favourites' : 'Add to favourites'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {!!data.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{data.description}</Text>
          </View>
        )}

        {!!data.subjects.length && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subjects</Text>
            <View style={styles.chipRow}>
              {data.subjects.slice(0, 10).map(subject => (
                <View key={subject} style={styles.chip}>
                  <Text style={styles.chipLabel}>{subject}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const COVER_WIDTH = 120;
const COVER_HEIGHT = 180;

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  coverRow: {
    flexDirection: 'row',
  },
  coverWrapper: {
    marginRight: spacing.md,
  },
  cover: {
    width: COVER_WIDTH,
    height: COVER_HEIGHT,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceAlt,
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  author: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  favouriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: minTouchSize,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.sm,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  favouriteButtonActive: {
    backgroundColor: colors.primary,
  },
  favouriteLabel: {
    ...typography.label,
    color: colors.primary,
    marginLeft: spacing.xxs,
  },
  favouriteLabelActive: {
    color: colors.textInverse,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.body,
    color: colors.text,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
