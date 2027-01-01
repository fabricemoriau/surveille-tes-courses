/**
 * Utility functions for currency and number formatting in Euros (€)
 */

export function formatEuro(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "0,00 €";
  }
  return `${amount.toFixed(2).replace(".", ",")} €`;
}

export function formatEuroShort(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "0 €";
  }
  return `${amount.toFixed(0)} €`;
}
