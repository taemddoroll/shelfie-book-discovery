# AI Usage

I used Claude Code (Anthropic) throughout this assignment, as an AI pair-programmer rather than a one-shot generator — most of the build happened in a single extended session where the AI scaffolded the React Native project, wrote the feature code, and I reviewed and adjusted it as it went.

## What I used AI for

- **Project scaffolding**: initially the React Native CLI + TypeScript project, wiring up native config for `react-native-vector-icons` (Android Gradle font task, iOS `Info.plist`/`UIAppFonts`); later migrated to Expo's managed workflow (`expo-secure-store`, `@react-native-async-storage/async-storage`, `@expo/vector-icons`, `jest-expo`) so the app runs in Expo Go without a local Android/iOS toolchain.
- **Boilerplate and repetitive structure**: the theme tokens, shared UI components (`AppButton`, `FormField`, `StateViews`, `SearchBar`), and the navigation type definitions.
- **API integration**: mapping DummyJSON's auth responses and Open Library's two different response shapes (`/subjects/{subject}.json` and `/search.json`) into one normalized `Book` type.
- **Drafting the RTK Query pagination/merge logic** for the infinite-scroll twist, and the Jest unit tests for the validation schemas, the favourites reducer, and the `openLibrary` utility functions.
- **Debugging tooling issues**: dependency version conflicts, Jest's default `transformIgnorePatterns` failing to transform `immer`'s ESM build, and missing `@types/jest`.

## Where I corrected or changed the AI's output

1. **Infinite-scroll caching strategy.** The AI's first pass at `booksApi.getBooks` used RTK Query's default caching, which keys each query by its *full* argument object — meaning every `{subject, page}` pair got its own separate cache entry instead of one growing list. That's fine for a cache, but wrong for infinite scroll: the Home screen would have needed to manually concatenate N separate query results itself. I had it rework the endpoint to key the cache by `subject`/`query` alone (via `serializeQueryArgs`) and do the page-accumulation inside RTK Query's `merge` option instead, which is the documented pattern for this exact use case and kept the component code to a simple `data.items` read. This is called out in the README's "Key decisions" section.

2. **React Native / React version pinned down.** The AI initially scaffolded against the newest React Native release the CLI offered (0.89, React 19.3), which failed to install several core dependencies (`react-native-keychain` in particular) because their published peer dependencies hadn't caught up yet. I asked for a reset to a recent *stable* release (0.76.5, React 18.3) instead of forcing the install with `--legacy-peer-deps`, since masking a real peer-dependency mismatch would have been more likely to cause runtime crashes than to fix anything.

3. **Token vs. profile storage split.** The AI's first draft of session restoration tried to keep the whole `AuthUser` object in Keychain alongside the token. I pushed back because Keychain's generic-password API is only two string fields (username/password) — not a place to serialize a growing profile object — and separated concerns instead: the token (sensitive) stays in Keychain, and the non-sensitive display profile is cached in MMKV, which is also where favourites already lived.

4. **Lint/type cleanup pass.** After the first full feature pass, `npm run lint` and `npx tsc --noEmit` were run deliberately as a verification step (not assumed to be clean), which caught a few real issues — unused destructured variables, a missing `curly` brace, and an unnecessary ESLint-disable comment — that were fixed before considering any feature "done."

5. **Expo migration: config merging, not replacing.** When moving to Expo, the AI's first `jest.config.js` for the `jest-expo` preset set `transformIgnorePatterns` and `setupFiles` directly, which silently *replaced* the preset's own (important) defaults instead of extending them — this broke the test run with an unrelated-looking ESM import error and a "NativeModule: AsyncStorage is null" error. I had it inspect `jest-expo`'s actual preset (`require('jest-expo/jest-preset')`) and merge our one extra entry (`immer`, and a small `jest.setup.js` that calls `jest.mock(...)` for AsyncStorage) into those defaults instead of overwriting them.

## What I verified myself

I ran `npx tsc --noEmit`, `npm run lint`, and `npm test` after each feature area to confirm the AI's output actually type-checked, linted cleanly, and passed its own tests, rather than accepting the code on the basis that it "looked right." I also read through the RTK Query `merge`/`serializeQueryArgs` configuration line by line to be able to explain it in the demo video, since it's the least obvious piece of code in the project.
