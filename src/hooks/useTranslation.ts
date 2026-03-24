'use client';

import { useAppSelector } from './useRedux';
import { languages } from '@/constants/languages';

export function useTranslation() {
  const language = useAppSelector((state) => state.language.language);
  return languages[language] || languages.en;
}
