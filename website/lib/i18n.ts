import { defineI18n } from 'fumadocs-core/i18n';

export type Language = 'en' | 'pt-br';
export const languages: Language[] = ['en', 'pt-br'];

export const i18n = defineI18n({
  defaultLanguage: 'en',
  languages,
});

export function isLanguage(language: string): language is Language {
  return languages.some((supportedLanguage) => supportedLanguage === language);
}
