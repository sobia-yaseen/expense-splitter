import type { Category, Currency } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: '🍔 Food' },
  { id: 'transport', name: '🚗 Transport' },
  { id: 'entertainment', name: '🎬 Entertainment' },
  { id: 'groceries', name: '🛒 Groceries' },
  { id: 'utilities', name: '💡 Utilities' },
  { id: 'housing', name: '🏠 Housing' },
  { id: 'other', name: '📎 Other' },
];

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', name: 'United States Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
];