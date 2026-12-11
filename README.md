# Shelfie — Book Discovery App

IN3210 Mobile Applications Development — Assignment 2. Domain: **Books & Reading**. Twist: **Infinite scroll**.

Shelfie lets a signed-in user browse books from the [Open Library](https://openlibrary.org/developers/api) API, search by title/author, open a book's details, and save favourites that persist across restarts. The Home and Search lists load in pages as the user scrolls (infinite scroll), with pull-to-refresh and no duplicate items.

## Features

- **Auth** — login/registration against [DummyJSON](https://dummyjson.com/docs/auth), validated with `react-hook-form` + `zod`. The session token is stored in the device Keychain/Keystore via `expo-secure-store`, never in AsyncStorage.
- **Navigation** — `@react-navigation`: a Login/Register stack while signed out, and bottom tabs (Home, Favourites) once signed in, each with its own Home → Details stack. All route params are typed (`src/app/navigation/types.ts`).
- **Home** — Open Library books as cards (cover, title, author, year), with loading, error (with retry) and empty states.
- **Infinite scroll (twist)** — the list fetches another page as you approach the bottom, shows a "loading more" spinner in the footer, supports pull-to-refresh, and never shows a duplicate book (see `mergeUniqueById` in `src/utils/openLibrary.ts` and the RTK Query `merge` config in `booksApi.ts`).
- **Search** — a search bar swaps the feed from "trending" (Open Library Subjects API) to Open Library's Search API, still paginated with infinite scroll.
- **Details** — receives only a book **id** via route params, fetches its own data (work description, subjects, authors), and includes a favourite toggle.
- **Favourites** — add/remove from the list or from Details; a dedicated Favourites tab; persisted locally with **AsyncStorage** so they survive an app restart.
- **Theming** — a single `src/theme` module for colours, spacing and typography; all icons come from Feather (`@expo/vector-icons`); touch targets are ≥48dp.

## Tech stack

| Concern | Choice |
|---|---|
| Language | TypeScript |
| Platform | Expo (managed workflow) |
| Navigation | React Navigation (native stack + bottom tabs) |
| State / data fetching | Redux Toolkit + **RTK Query** |
| Forms & validation | react-hook-form + zod |
| Secure token storage | expo-secure-store (Keychain/Keystore) |
| Local persistence | @react-native-async-storage/async-storage |
| Icons | @expo/vector-icons (Feather) |
| Testing | Jest (`jest-expo` preset, unit tests) |

## Project structure

```
App.tsx, index.ts                 # Expo app entry point
src/
  app/
    store.ts, hooks.ts            # Redux store, typed hooks
    navigation/                   # Auth/Main navigators, typed param lists
  features/
    auth/                         # login/register API, validation, screens, session slice
    books/                        # Open Library API, types, BookCard, Home & Details screens
    favourites/                   # favourites slice (+ AsyncStorage persistence), Favourites screen
  components/                     # shared UI: buttons, form fields, state views, icon, search bar
  services/                       # apiConfig, tokenStorage (expo-secure-store), storage (AsyncStorage)
  theme/                          # colours, spacing, typography
  utils/                          # pure helpers (id mapping, cover URLs, de-duplication)
```

## Setup

### Prerequisites

Node.js and the [Expo Go](https://expo.dev/go) app on a physical device (or an Android/iOS emulator/simulator) — no native Android Studio/Xcode setup is required for day-to-day development.

### Install & run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for an Android emulator / `i` for an iOS simulator.

### Login

DummyJSON only recognises its own seeded users. Use one of its test accounts, for example:

- Username: `emilys`
- Password: `emilyspass`

Registration (`Create an account`) simulates a sign-up against `POST /users/add` and then returns you to the Login screen, as DummyJSON doesn't let newly "created" users actually authenticate.

### Running tests & lint

```bash
npm test             # Jest unit tests (validation rules, a reducer, a utility)
npm run lint          # ESLint (expo lint)
npm run typecheck     # TypeScript check
```

## Architecture overview

- **Data layer**: two RTK Query APIs — `authApi` (DummyJSON) and `booksApi` (Open Library) — keep fetching, caching and loading/error state out of the UI. `booksApi.getBooks` is the twist's core: it keys its cache per subject/search term (not per page) and `merge`s each new page into that one growing, de-duplicated list, which is what makes scrolling further simply append instead of re-rendering the whole screen.
- **Session layer**: `authSlice` tracks `{ user, token, status }`. `completeLogin`/`restoreSession`/`logout` are thunks because they have side effects (writing to SecureStore, reading it back on launch) that don't belong inside a reducer.
- **Favourites layer**: `favouritesSlice` is a plain, side-effect-free reducer (easy to unit test). Persistence to AsyncStorage is handled separately by a Redux listener middleware in `store.ts` plus a `restoreFavourites` thunk dispatched on launch, so the reducer stays pure and the storage concern stays in one place.
- **Navigation**: `RootNavigator` renders `AuthNavigator` or `MainTabNavigator` based on `auth.status`, so there's no separate "logged out" screen state to manage — the whole stack swaps.

## Key decisions

1. **RTK Query over plain thunks for data fetching, but thunks for auth.** Reading data (`books`, work `details`) benefits from RTK Query's caching, automatic loading/error flags and, most importantly here, its `serializeQueryArgs`/`merge` hooks, which are exactly what's needed to implement infinite scroll without hand-rolling a page-accumulator reducer. Logging in/out, on the other hand, has side effects outside Redux (SecureStore read/write) that need to run in a specific order around the request, so those are `createAsyncThunk`s instead of RTK Query mutations wired to extra reducers.

2. **Token in SecureStore, everything else in AsyncStorage, deliberately split.** The brief requires the auth token specifically to live in Keychain/Keystore. `expo-secure-store` is Expo's wrapper around exactly that. Favourites and the cached (non-sensitive) user profile don't need that protection, so they go through plain AsyncStorage. Keeping the two storages' responsibilities separate (`tokenStorage.ts` vs `storage.ts`) made it obvious during development which data was sensitive — and it's also what let the project move from the React Native CLI (which used `react-native-keychain`/`react-native-mmkv`) to Expo managed workflow by swapping two small files instead of touching the Redux logic.

3. **Infinite scroll keyed by search term, not by page.** My first attempt gave each `{subject/query, page}` combination its own RTK Query cache entry, which is correct for *caching* but wrong for *infinite scroll* — the UI needs one growing list per search, not N separate pages to stitch together in the component. Moving the page number out of `serializeQueryArgs` and into the `merge` function (which appends page 2+ and replaces on page 1, for pull-to-refresh) fixed duplicate-item flicker and made the component logic trivial: it just reads `data.items`.

4. **Details screens take an id, not a book object.** Both the Home list and the Favourites list navigate to the same `BookDetails` route with just `{ bookId, title }`. This matches the brief's requirement, keeps the route serializable (works for deep linking later), and means Details is always showing fresh, independently-fetched data rather than a possibly-stale object carried over from the list.

5. **Expo managed workflow over the bare React Native CLI.** The app was originally scaffolded with the React Native CLI, which needs a locally configured Android/iOS toolchain to run at all. Switching to Expo's managed workflow (and `expo-secure-store`/`@react-native-async-storage/async-storage`/`@expo/vector-icons` in place of their bare-RN, native-module equivalents) means the whole app runs in Expo Go via a QR code, with no Android Studio or Xcode install needed to try it out.

## Screenshots

_Add screenshots here after running the app: Login, Home (with infinite scroll), Details, Favourites, and the search/empty state._

| Login | Home | Details | Favourites |
|---|---|---|---|
| _screenshot_ | _screenshot_ | _screenshot_ | _screenshot_ |

## AI usage

See [AI_USAGE.md](./AI_USAGE.md).
