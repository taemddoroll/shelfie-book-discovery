import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Icon} from '../../../components/Icon';
import {ColorPalette, radii, spacing, typography, useTheme} from '../../../theme';
import {coverImageUrl} from '../../../utils/openLibrary';
import {Book} from '../types';

type Props = {
  book: Book;
  onPress: () => void;
  isFavourite: boolean;
  onToggleFavourite: () => void;
};

export function BookCard({book, onPress, isFavourite, onToggleFavourite}: Props) {
  const cover = coverImageUrl(book.coverId, 'M');
  const authorLine = book.authors.length ? book.authors.join(', ') : 'Unknown author';
  const {colors} = useTheme();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
      testID={`book-card-${book.id}`}>
      <View style={styles.coverWrapper}>
        {cover ? (
          <Image source={{uri: cover}} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Icon name="book" size={28} color={colors.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {authorLine}
        </Text>
        {!!book.firstPublishYear && <Text style={styles.year}>{book.firstPublishYear}</Text>}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
        style={styles.favouriteButton}
        onPress={onToggleFavourite}
        testID={`favourite-toggle-${book.id}`}>
        <Icon name="heart" size={22} color={isFavourite ? colors.error : colors.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const COVER_WIDTH = 56;
const COVER_HEIGHT = 84;

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      padding: spacing.sm,
      marginBottom: spacing.sm,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    coverWrapper: {
      marginRight: spacing.sm,
    },
    cover: {
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      borderRadius: radii.sm,
      backgroundColor: colors.surfaceAlt,
    },
    coverPlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    info: {
      flex: 1,
      justifyContent: 'center',
    },
    title: {
      ...typography.subtitle,
      color: colors.text,
    },
    author: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xxs,
    },
    year: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xxs,
    },
    favouriteButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
