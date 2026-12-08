import { describe, expect, it } from 'vitest';
import { PRICING_CONFIG } from '../../config/pricing.config';
import { convertFromInr, formatCurrency, formatCurrencyPdf } from '../currencyFormatter';

describe('currencyFormatter', () => {
  it('supports INR, USD, and AED using rates from PRICING_CONFIG (no GBP)', () => {
    expect(PRICING_CONFIG.currency.supported).toEqual(['INR', 'USD', 'AED']);
    expect(convertFromInr(10000, 'INR')).toBe(10000);
    expect(convertFromInr(10000, 'USD')).toBe(
      Math.round(10000 * PRICING_CONFIG.currency.rates.USD.rateFromInr)
    );
    expect(convertFromInr(10000, 'AED')).toBe(
      Math.round(10000 * PRICING_CONFIG.currency.rates.AED.rateFromInr)
    );
  });

  it('formats currencies via Intl.NumberFormat and provides ASCII-safe PDF formatting', () => {
    expect(formatCurrency(30999, 'INR')).toContain('30,999');
    expect(formatCurrency(30999, 'USD')).toContain('$');
    expect(formatCurrencyPdf(30999, 'INR')).toBe('INR 30,999');
  });
});
