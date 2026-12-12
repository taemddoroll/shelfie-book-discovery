import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useCallback, useState} from 'react';
import {FlatList, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {SearchBar} from '../../../components/SearchBar';
import {EmptyView} from '../../../components/StateViews';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {NotesStackParamList} from '../../../app/navigation/types';
import {ColorPalette, radii, spacing, typography, useTheme} from '../../../theme';
import {coverImageUrl} from '../../../utils/openLibrary';
import {BookNote, deleteNote, selectNotesList} from '../libraryNotesSlice';

type Props = NativeStackScreenProps<NotesStackParamList, 'NotesList'>;

export function NotesScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const notes = useAppSelector(selectNotesList);
  const [searchText, setSearchText] = useState('');
  const {colors} = useTheme();
  const styles = createStyles(colors);

  const query = searchText.trim().toLowerCase();

  const filteredNotes = notes.filter(
    note =>
      !query ||
      note.title.toLowerCase().includes(query) ||
      note.authors.some(author => author.toLowerCase().includes(query)) ||
      note.note.toLowerCase().includes(query),
  );

  const handleOpenDetails = useCallback(
    (note: BookNote) => {
      navigation.navigate('BookDetails', {bookId: note.id, title: note.title});
    },
    [navigation],
  );

  const handleDelete = useCallback(
    (bookId: string) => {
      dispatch(deleteNote(bookId));
    },
    [dispatch],
  );

  const handleClearSearch = useCallback(() => setSearchText(''), []);

  return (
    <ScreenContainer edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.heading}>My Notes</Text>
        <Text style={styles.subheading}>
          {notes.length} {notes.length === 1 ? 'book' : 'books'} rated or noted
        </Text>
      </View>

      {notes.length === 0 ? (
        <EmptyView
          icon="edit-3"
          title="No notes yet"
          message="Rate a book and jot a private note on its Details screen to see it here."
        />
      ) : (
        <>
          <SearchBar
            value={searchText}
            onChangeText={setSearchText}
            onSubmit={() => {}}
            onClear={handleClearSearch}
            placeholder="Search your notes by title, author or text"
          />

          {filteredNotes.length === 0 ? (
            <EmptyView icon="search" title="No matching notes" message="Try a different search term." />
          ) : (
            <FlatList
              data={filteredNotes}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={({item}) => (
                <NoteCard
                  note={item}
                  onPress={() => handleOpenDetails(item)}
                  onDelete={() => handleDelete(item.id)}
                />
              )}
            />
          )}
        </>
      )}
    </ScreenContainer>
  );
}

function NoteCard({
  note,
  onPress,
  onDelete,
}: {
  note: BookNote;
  onPress: () => void;
  onDelete: () => void;
}) {
  const cover = coverImageUrl(note.coverId, 'M');
  const authorLine = note.authors.length ? note.authors.join(', ') : 'Unknown author';
  const {colors} = useTheme();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress} testID={`note-card-${note.id}`}>
      <View style={styles.coverWrapper}>
        {cover ? (
          <Image source={{uri: cover}} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Icon name="book" size={24} color={colors.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {note.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {authorLine}
        </Text>

        {note.rating > 0 && (
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(star => (
              <Icon
                key={star}
                name="star"
                size={14}
                color={star <= note.rating ? colors.accent : colors.border}
              />
            ))}
          </View>
        )}

        {!!note.note && (
          <Text style={styles.notePreview} numberOfLines={2}>
            {note.note}
          </Text>
        )}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Delete note for ${note.title}`}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
        style={styles.deleteButton}
        onPress={onDelete}
        testID={`note-delete-${note.id}`}>
        <Icon name="trash-2" size={20} color={colors.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const COVER_WIDTH = 48;
const COVER_HEIGHT = 72;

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
    starsRow: {
      flexDirection: 'row',
      marginTop: spacing.xxs,
    },
    notePreview: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xxs,
    },
    deleteButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
