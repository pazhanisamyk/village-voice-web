import en from './en';
import ta from './ta';

export const languages = {
    en,
    ta
};

export type LanguageType = typeof en;
export type LanguageKey = keyof typeof languages;
