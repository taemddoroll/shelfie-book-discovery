import {RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useLayoutEffect, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {AppButton} from '../../../components/AppButton';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {StarRating} from '../../../components/StarRating';
import {ErrorView, LoadingView} from '../../../components/StateViews';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {BookDetailsParams} from '../../../app/navigation/types';
import {ColorPalette, minTouchSize, radii, spacing, typography, useTheme} from '../../../theme';
import {coverImageUrl} from '../../../utils/openLibrary';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {saveNote} from '../../library/libraryNotesSlice';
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
  const existingNote = useAppSelector(state => state.libraryNotes.items[bookId]);

  const {data, isLoading, isError, refetch} = useGetBookDetailsQuery(bookId);
  const {colors} = useTheme();
  const styles = createStyles(colors);

  const [rating, setRating] = useState(existingNote?.rating ?? 0);
  const [noteText, setNoteText] = useState(existingNote?.note ?? '');
  const [hasLoadedExisting, setHasLoadedExisting] = useState(!!existingNote);
  // Start in the editor only if there's nothing saved yet; once something is
  // saved, show the read-only "submitted" view until the user taps Edit.
  const [isEditing, setIsEditing] = useState(!existingNote);
  const [lastSeenNote, setLastSeenNote] = useState(existingNote);

  // Restoring a saved note from AsyncStorage can resolve after this screen
  // has already mounted and set its initial (empty) state, so sync once the
  // real value shows up — but only once, so it never clobbers live edits.
  // Done during render (not an effect) per the React-recommended pattern for
  // adjusting state from a changed value, which avoids an extra render pass.
  if (existingNote !== lastSeenNote) {
    setLastSeenNote(existingNote);
    if (!hasLoadedExisting && existingNote) {
      setRating(existingNote.rating);
      setNoteText(existingNote.note);
      setHasLoadedExisting(true);
      setIsEditing(false);
    }
  }

  // Clearing a note removes the saved entry, so fall back to the editor
  // even if `isEditing` was left false by the previous save.
  const showEditor = isEditing || !existingNote;
  const isDirty = rating !== (existingNote?.rating ?? 0) || noteText !== (existingNote?.note ?? '');

  function handleSaveNote() {
    if (!data) {
      return;
    }
    dispatch(
      saveNote({
        book: {id: data.id, title: data.title, authors: data.authors, coverId: data.coverId},
        rating,
        note: noteText.trim(),
      }),
    );
    setIsEditing(false);
  }

  function handleEditNote() {
    setIsEditing(true);
  }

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

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your rating &amp; notes</Text>
          <Text style={styles.noteHint}>Private — only visible to you.</Text>

          {showEditor ? (
            <>
              <StarRating value={rating} onChange={setRating} testID="details-star-rating" />

              <TextInput
                testID="details-note-input"
                style={styles.noteInput}
                placeholder="What did you think? Jot down your own notes…"
                placeholderTextColor={colors.textMuted}
                value={noteText}
                onChangeText={setNoteText}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              <View style={styles.noteActionsRow}>
                <AppButton
                  testID="details-save-note"
                  label="Submit"
                  variant={isDirty ? 'primary' : 'secondary'}
                  disabled={!isDirty}
                  onPress={handleSaveNote}
                  style={styles.saveNoteButton}
                />
                {!!existingNote && (
                  <AppButton
                    testID="details-cancel-edit-note"
                    label="Cancel"
                    variant="ghost"
                    onPress={() => {
                      setRating(existingNote.rating);
                      setNoteText(existingNote.note);
                      setIsEditing(false);
                    }}
                    style={styles.cancelNoteButton}
                  />
                )}
              </View>
            </>
          ) : (
            <View testID="details-note-submitted">
              <Text style={styles.savedLabel} testID="details-note-saved-label">
                Submitted
              </Text>

              <StarRating value={rating} readonly testID="details-star-rating-readonly" />

              {!!noteText && <Text style={styles.noteReadonly}>{noteText}</Text>}

              <AppButton
                testID="details-edit-note"
                label="Edit"
                variant="secondary"
                onPress={handleEditNote}
                style={styles.saveNoteButton}
              />
            </View>
          )}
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

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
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
    noteHint: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: -spacing.xxs,
      marginBottom: spacing.xs,
    },
    noteInput: {
      ...typography.body,
      color: colors.text,
      minHeight: 96,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      padding: spacing.sm,
      marginTop: spacing.sm,
    },
    noteActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.sm,
    },
    saveNoteButton: {
      minWidth: 120,
    },
    cancelNoteButton: {
      minWidth: 100,
      marginLeft: spacing.sm,
    },
    savedLabel: {
      ...typography.label,
      color: colors.success,
      marginBottom: spacing.xs,
    },
    noteReadonly: {
      ...typography.body,
      color: colors.text,
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },
  });
}
