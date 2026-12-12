import {createAsyncThunk, createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Book} from '../books/types';
import {getItem, StorageKeys} from '../../services/storage';

export type FavouriteBook = Book & {addedAt: number};

export type FavouritesState = {
  items: Record<string, FavouriteBook>;
};

const initialState: FavouritesState = {
  items: {},
};

/** Runs once on app launch: hydrates favourites from AsyncStorage. */
export const restoreFavourites = createAsyncThunk('favourites/restore', async () => {
  const raw = await getItem(StorageKeys.favourites);
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as Record<string, FavouriteBook>;
  } catch {
    return {};
  }
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<Book>) {
      const book = action.payload;
      state.items[book.id] = {...book, addedAt: Date.now()};
    },
    removeFavourite(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },
    toggleFavourite(state, action: PayloadAction<Book>) {
      const book = action.payload;
      if (state.items[book.id]) {
        delete state.items[book.id];
      } else {
        state.items[book.id] = {...book, addedAt: Date.now()};
      }
    },
  },
  extraReducers: builder => {
    builder.addCase(restoreFavourites.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export const {addFavourite, removeFavourite, toggleFavourite} = favouritesSlice.actions;
export default favouritesSlice.reducer;

type RootStateSlice = {favourites: FavouritesState};

export const selectFavouritesList = createSelector(
  (state: RootStateSlice) => state.favourites.items,
  items => Object.values(items).sort((a, b) => b.addedAt - a.addedAt),
);

export const selectIsFavourite =
  (id: string) =>
  (state: RootStateSlice): boolean =>
    !!state.favourites.items[id];
