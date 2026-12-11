import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {getItem, StorageKeys} from '../../services/storage';

export type BookNote = {
  bookId: string;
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

/** Runs once on app launch: hydrates personal ratings/notes from AsyncStorage. */
export const restoreLibraryNotes = createAsyncThunk('libraryNotes/restore', async () => {
  const raw = await getItem(StorageKeys.libraryNotes);
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as Record<string, BookNote>;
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
    saveNote(state, action: PayloadAction<{bookId: string; rating: number; note: string}>) {
      const {bookId, rating, note} = action.payload;
      if (rating === 0 && note.trim() === '') {
        delete state.items[bookId];
        return;
      }
      state.items[bookId] = {bookId, rating, note, updatedAt: Date.now()};
    },
  },
  extraReducers: builder => {
    builder.addCase(restoreLibraryNotes.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export const {saveNote} = libraryNotesSlice.actions;
export default libraryNotesSlice.reducer;

type RootStateSlice = {libraryNotes: LibraryNotesState};

export const selectNoteForBook =
  (bookId: string) =>
  (state: RootStateSlice): BookNote | undefined =>
    state.libraryNotes.items[bookId];
