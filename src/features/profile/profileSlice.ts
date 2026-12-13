import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {getItem, StorageKeys} from '../../services/storage';

// A local-only override layered on top of the DummyJSON user, since DummyJSON
// has no real profile-update endpoint — edits here never leave the device.
export type ProfileOverride = {
  firstName: string | null;
  lastName: string | null;
  avatarUri: string | null;
};

const initialState: ProfileOverride = {
  firstName: null,
  lastName: null,
  avatarUri: null,
};

function sanitizeOverride(value: unknown): ProfileOverride {
  const override = value as Partial<ProfileOverride> | null;
  return {
    firstName: typeof override?.firstName === 'string' ? override.firstName : null,
    lastName: typeof override?.lastName === 'string' ? override.lastName : null,
    avatarUri: typeof override?.avatarUri === 'string' ? override.avatarUri : null,
  };
}

/** Runs once on app launch: hydrates any saved profile edits from AsyncStorage. */
export const restoreProfileOverride = createAsyncThunk('profile/restore', async () => {
  const raw = await getItem(StorageKeys.profileOverride);
  if (!raw) {
    return initialState;
  }
  try {
    return sanitizeOverride(JSON.parse(raw));
  } catch {
    return initialState;
  }
});

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfileOverride(state, action: PayloadAction<Partial<ProfileOverride>>) {
      Object.assign(state, action.payload);
    },
  },
  extraReducers: builder => {
    builder.addCase(restoreProfileOverride.fulfilled, (_state, action) => action.payload);
  },
});

export const {updateProfileOverride} = profileSlice.actions;
export default profileSlice.reducer;
