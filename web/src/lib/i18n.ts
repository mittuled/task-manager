// Localization infrastructure for web (FR-099, FR-101)
// English-only at launch; infrastructure supports adding languages later.

import en from "@/locales/en.json";

type LocaleStrings = typeof en;
type LocaleKey = keyof LocaleStrings;

const locales: Record<string, LocaleStrings> = { en };

let currentLocale = "en";

export function setLocale(locale: string) {
  if (locales[locale]) {
    currentLocale = locale;
  }
}

export function t(key: LocaleKey): string {
  return locales[currentLocale]?.[key] ?? key;
}

export function getLocale(): string {
  return currentLocale;
}
