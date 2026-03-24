import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LanguageKey } from '@/constants/languages';

interface LanguageState {
  language: LanguageKey;
}

const initialState: LanguageState = {
  language: 'en',
};

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<LanguageKey>) => {
      state.language = action.payload;
    },
  },
});

export const { setLanguage } = languageSlice.actions;
export default languageSlice.reducer;
