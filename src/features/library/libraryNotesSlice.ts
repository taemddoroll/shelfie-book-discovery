import {createAsyncThunk, createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Book} from '../books/types';
import {getItem, StorageKeys} from '../../services/storage';

// Stores a snapshot of the book alongside the rating/note (same pattern as
// FavouriteBook) so the Notes screen can list these without refetching.
export type BookNote = Book & {
  rating: number; // 0 = unrated, otherwise 1-5
  note: string;
  updatedAt: number;
};

export type LibraryNotesState = {
  items: Record<string, BookNote>;
};

const initialState: LibraryNotesState = {
  items: {},
};

// Entries saved under an older shape (missing id/title/authors) are
// normalized here instead of discarded outright, except when the core
// book identity fields are missing.
function sanitizeBookNote(value: unknown): BookNote | null {
  const note = value as Partial<BookNote> | null;
  if (!note || typeof note.id !== 'string' || typeof note.title !== 'string' || !Array.isArray(note.authors)) {
    return null;
  }
  return {
    id: note.id,
    title: note.title,
    authors: note.authors,
    coverId: note.coverId,
    firstPublishYear: note.firstPublishYear,
    editionCount: note.editionCount,
    rating: typeof note.rating === 'number' ? note.rating : 0,
    note: typeof note.note === 'string' ? note.note : '',
    updatedAt: typeof note.updatedAt === 'number' ? note.updatedAt : Date.now(),
  };
}

/** Runs once on app launch: hydrates personal ratings/notes from AsyncStorage. */
export const restoreLibraryNotes = createAsyncThunk('libraryNotes/restore', async () => {
  const raw = await getItem(StorageKeys.libraryNotes);
  if (!raw) {
    return {};
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const sanitized: Record<string, BookNote> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const clean = sanitizeBookNote(value);
      if (clean) {
        sanitized[key] = clean;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
});

const libraryNotesSlice = createSlice({
  name: 'libraryNotes',
  initialState,
  reducers: {
    // A blank rating+note removes the entry instead of storing an empty
    // record, so "save" also doubles as "clear" once both fields are empty.
    saveNote(state, action: PayloadAction<{book: Book; rating: number; note: string}>) {
      const {book, rating, note} = action.payload;
      if (rating === 0 && note.trim() === '') {
        delete state.items[book.id];
        return;
      }
      state.items[book.id] = {...book, rating, note, updatedAt: Date.now()};
    },
    deleteNote(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },
  },
  extraReducers: builder => {
    builder.addCase(restoreLibraryNotes.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export const {saveNote, deleteNote} = libraryNotesSlice.actions;
export default libraryNotesSlice.reducer;

type RootStateSlice = {libraryNotes: LibraryNotesState};

export const selectNoteForBook =
  (bookId: string) =>
  (state: RootStateSlice): BookNote | undefined =>
    state.libraryNotes.items[bookId];

export const selectNotesList = createSelector(
  (state: RootStateSlice) => state.libraryNotes.items,
  items => Object.values(items).sort((a, b) => b.updatedAt - a.updatedAt),
);
