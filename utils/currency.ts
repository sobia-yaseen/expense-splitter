import { SUPPORTED_CURRENCIES } from '../constants';

const localeCurrencyMap: { [key: string]: string } = {
  'en-US': 'USD',
  'en-GB': 'GBP',
  'en-AU': 'AUD',
  'en-CA': 'CAD',
  'en-IN': 'INR',
  'de': 'EUR',
  'de-DE': 'EUR',
  'fr': 'EUR',
  'fr-FR': 'EUR',
  'es': 'EUR',
  'es-ES': 'EUR',
  'it': 'EUR',
  'it-IT': 'EUR',
  'nl': 'EUR',
  'nl-NL': 'EUR',
  'ja': 'JPY',
  'ja-JP': 'JPY',
  'zh': 'CNY',
  'zh-CN': 'CNY',
  'ko': 'KRW',
  'ko-KR': 'KRW',
  'pt': 'BRL',
  'pt-BR': 'BRL',
  'sv': 'SEK',
  'sv-SE': 'SEK',
  'fr-CH': 'CHF',
  'de-CH': 'CHF',
  'it-CH': 'CHF',
};

/**
 * Determines the default currency code based on the user's browser locale.
 * It uses a predefined map and falls back to 'USD'.
 * @returns The ISO 4217 currency code string.
 */
export const getDefaultCurrency = (): string => {
  try {
    const userLocale = navigator.language;
    const supportedCurrencyCodes = new Set(SUPPORTED_CURRENCIES.map(c => c.code));

    // Try to match the full locale first (e.g., 'en-GB')
    if (userLocale in localeCurrencyMap) {
      const currency = localeCurrencyMap[userLocale];
      if (supportedCurrencyCodes.has(currency)) {
        return currency;
      }
    }

    // If no full match, try to match the language part only (e.g., 'en')
    const lang = userLocale.split('-')[0];
    if (lang in localeCurrencyMap) {
      const currency = localeCurrencyMap[lang];
      if (supportedCurrencyCodes.has(currency)) {
        return currency;
      }
    }

  } catch (error) {
    console.warn('Could not determine locale currency, defaulting to USD.', error);
  }

  return 'USD'; // Default fallback
};
