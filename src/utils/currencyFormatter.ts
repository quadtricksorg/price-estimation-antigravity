import { PRICING_CONFIG } from '../config/pricing.config';
import type { CurrencyCode, CurrencyDefinition } from '../types/pricing';

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return (
    typeof value === 'string' &&
    PRICING_CONFIG.currency.supported.includes(value as CurrencyCode)
  );
}

export function getCurrencyDefinition(currency: CurrencyCode): CurrencyDefinition {
  return PRICING_CONFIG.currency.rates[currency] ?? PRICING_CONFIG.currency.rates[PRICING_CONFIG.currency.default];
}

/**
 * Converts a master INR amount into the selected display currency using
 * manually configured offline exchange rates from `PRICING_CONFIG`.
 */
export function convertFromInr(amountInr: number, currency: CurrencyCode): number {
  const safeInr = Number.isFinite(amountInr) ? amountInr : 0;
  const def = getCurrencyDefinition(currency);
  if (def.code === 'INR') {
    return Math.round(safeInr);
  }
  const raw = safeInr * def.rateFromInr;
  const factor = Math.pow(10, def.decimals);
  return Math.round(raw * factor) / factor;
}

/**
 * Formats an INR base amount into the target currency using `Intl.NumberFormat`.
 */
export function formatCurrency(
  amountInr: number,
  currency: CurrencyCode,
  options?: { showApproximationTilde?: boolean }
): string {
  const def = getCurrencyDefinition(currency);
  const converted = convertFromInr(amountInr, def.code);

  const formatted = new Intl.NumberFormat(def.locale, {
    style: 'currency',
    currency: def.code,
    minimumFractionDigits: def.decimals,
    maximumFractionDigits: def.decimals,
  }).format(converted);

  if (options?.showApproximationTilde && def.code !== 'INR') {
    return `~${formatted}`;
  }

  return formatted;
}

/**
 * ASCII-safe currency formatting for client-side PDF standard fonts (where
 * Unicode rupee sign U+20B9 is not in standard WinAnsi fonts).
 */
export function formatCurrencyPdf(amountInr: number, currency: CurrencyCode): string {
  const def = getCurrencyDefinition(currency);
  const converted = convertFromInr(amountInr, def.code);

  const formattedNumber = new Intl.NumberFormat(def.locale, {
    minimumFractionDigits: def.decimals,
    maximumFractionDigits: def.decimals,
  }).format(converted);

  return `${def.code} ${formattedNumber}`;
}
