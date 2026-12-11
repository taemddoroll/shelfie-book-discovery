import {configureStore, createListenerMiddleware, isAnyOf} from '@reduxjs/toolkit';
import {authApi} from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import {booksApi} from '../features/books/booksApi';
import favouritesReducer, {
  addFavourite,
  removeFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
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

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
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
