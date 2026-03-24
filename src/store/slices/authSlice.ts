import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  userData: any | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  userData: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUserData: (state, action: PayloadAction<any>) => {
      state.userData = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    logout: (state) => {
      state.userData = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setAuthUserData, logout } = authSlice.actions;
export default authSlice.reducer;
