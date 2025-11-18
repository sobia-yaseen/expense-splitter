/**
 * Formats a number as a currency string using the Intl.NumberFormat API.
 * @param amount The number to format.
 * @param currencyCode The ISO 4217 currency code (e.g., 'USD', 'EUR').
 * @returns A formatted currency string (e.g., "$1,234.56").
 */
export const formatCurrency = (amount: number, currencyCode: string): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    console.error('Failed to format currency:', error);
    // Fallback for invalid currency codes or other errors
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
};
