import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {clearToken, getToken, saveToken} from '../../services/tokenStorage';
import {getItem, removeItem, setItem, StorageKeys} from '../../services/storage';
import {AuthUser} from './types';

type AuthStatus = 'restoring' | 'authenticated' | 'unauthenticated';

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  status: AuthStatus;
};

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'restoring',
};

async function cacheUser(user: AuthUser) {
  await setItem(StorageKeys.authUser, JSON.stringify(user));
}

/** Runs once on app launch: pulls the token out of SecureStore, if any. */
export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const credentials = await getToken();
  if (!credentials) {
    return null;
  }
  const cached = await getItem(StorageKeys.authUser);
  const user: AuthUser | null = cached ? JSON.parse(cached) : null;
  if (!user) {
    return null;
  }
  return {user, token: credentials.token};
});

export const completeLogin = createAsyncThunk(
  'auth/completeLogin',
  async ({user, token}: {user: AuthUser; token: string}) => {
    await saveToken(user.username, token);
    await cacheUser(user);
    return {user, token};
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await clearToken();
  await removeItem(StorageKeys.authUser);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action: PayloadAction<{user: AuthUser; token: string} | null>) => {
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.status = 'authenticated';
        } else {
          state.status = 'unauthenticated';
        }
      })
      .addCase(restoreSession.rejected, state => {
        state.status = 'unauthenticated';
      })
      .addCase(completeLogin.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.status = 'authenticated';
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
        state.token = null;
        state.status = 'unauthenticated';
      });
  },
});

export default authSlice.reducer;
