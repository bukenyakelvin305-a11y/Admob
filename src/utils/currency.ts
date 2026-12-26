export const PAYOUT_THRESHOLD_USD = 100;

// Monetary data stays in USD. Only inputs and rendered amounts change units.
function createCurrency(code: string, name: string, rate: number, digits: number) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: code,
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
  const minorUnits = 10 ** digits;
  const precision = rate * minorUnits;
  return {
    code,
    name,
    symbol: code === 'USD' ? '$' : code,
    step: 1 / minorUnits,
    precision,
    toInput: (usd: number) => Math.round(usd * precision) / minorUnits,
    fromInput: (value: number) => Math.round(value * minorUnits) / precision,
    formatCurrency: (usd: number) => formatter.format(Number.isFinite(usd) ? usd * rate : 0).replace(/\u00a0/g, ' '),
  };
}

export const currencies = {
  USD: createCurrency('USD', 'US dollar', 1, 2),
  UGX: createCurrency('UGX', 'Ugandan shilling', 4200, 0),
};

export type CurrencyCode = keyof typeof currencies;

// Keep the original cent-based breakdowns when switching currencies, but never
// round a user-entered shilling total to the nearest US cent before splitting it.
export function allocationPrecision(usd: number) {
  return currencies.USD.toInput(usd) === usd ? currencies.USD.precision : currencies.UGX.precision;
}