import {configureStore, createListenerMiddleware, isAnyOf} from '@reduxjs/toolkit';
import {authApi} from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import {booksApi} from '../features/books/booksApi';
import favouritesReducer, {
  addFavourite,
  removeFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import libraryNotesReducer, {deleteNote, saveNote} from '../features/library/libraryNotesSlice';
import profileReducer, {updateProfileOverride} from '../features/profile/profileSlice';
import {setItem, StorageKeys} from '../services/storage';

const listenerMiddleware = createListenerMiddleware();

// Keep the reducer itself pure/testable; persistence is a side effect that
// lives here, outside of favouritesSlice.
listenerMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite),
  effect: async (_action, api) => {
    const {favourites} = api.getState() as {favourites: {items: unknown}};
    await setItem(StorageKeys.favourites, JSON.stringify(favourites.items));
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(saveNote, deleteNote),
  effect: async (_action, api) => {
    const {libraryNotes} = api.getState() as {libraryNotes: {items: unknown}};
    await setItem(StorageKeys.libraryNotes, JSON.stringify(libraryNotes.items));
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(updateProfileOverride),
  effect: async (_action, api) => {
    const {profile} = api.getState() as {profile: unknown};
    await setItem(StorageKeys.profileOverride, JSON.stringify(profile));
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    libraryNotes: libraryNotesReducer,
    profile: profileReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(listenerMiddleware.middleware)
      .concat(authApi.middleware, booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
