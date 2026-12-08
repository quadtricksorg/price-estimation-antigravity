import { describe, expect, it } from 'vitest';
import { COMPANY_CONFIG } from '../../config/company.config';
import { calculateEstimate } from '../pricingCalculator';
import { createShareableEstimateUrl, decodeShareableEstimate } from '../shareUtils';
import { createDefaultCalculatorState } from '../storage';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../whatsappUtils';

describe('shareUtils & whatsappUtils', () => {
  it('round-trips shareable estimate URLs and strips all internal/private fields', () => {
    const state = {
      ...createDefaultCalculatorState('INR'),
      selectedService: 'website' as const,
      selectedPackage: 'standard' as const,
      selectedAddons: {
        'additional-page': 2,
        'cms-integration': 1,
        'advanced-seo': 1,
      },
      projectNotes: 'Public launch scope',
    };

    const share = createShareableEstimateUrl(state, {
      origin: 'https://estimate.quadtricks.in',
      includeClientQuoteExtras: true,
      internalSettings: {
        internalNotes: 'SECRET MARGIN 45%',
        priceOverrideInr: 18000,
        priceOverrideReason: 'Internal VIP override',
        clientQuotationNotes: 'Includes training video',
      },
    });

    expect(share.url.startsWith('https://estimate.quadtricks.in/quote?e=')).toBe(true);

    const decoded = decodeShareableEstimate(new URL(share.url).searchParams.get('e'));
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload.selectedService).toBe('website');
      expect(decoded.payload.selectedAddons['additional-page']).toBe(2);
      expect(decoded.payload.clientQuotationNotes).toBe('Includes training video');
      const serialized = JSON.stringify(decoded.payload);
      expect(serialized).not.toContain('SECRET MARGIN');
      expect(serialized).not.toContain('Internal VIP override');
      expect(serialized).not.toContain('priceOverrideInr');
    }
  });

  it('rejects corrupted share tokens cleanly', () => {
    const res = decodeShareableEstimate('%%%not-valid-base64%%%');
    expect(res.ok).toBe(false);
  });

  it('generates dynamic WhatsApp messages targeting QuadTricks +91 85905 53179', () => {
    const state = {
      ...createDefaultCalculatorState('INR'),
      selectedService: 'website' as const,
      selectedPackage: 'standard' as const,
      selectedAddons: {
        'additional-page': 2,
        'cms-integration': 1,
        'advanced-seo': 1,
        maintenance: 1,
      },
      projectNotes: 'Need launch next month',
    };

    const estimate = calculateEstimate({ state });
    const message = buildWhatsAppMessage({
      estimate,
      quoteId: state.quoteId,
      customerName: 'Amina',
      projectNotes: state.projectNotes,
    });

    expect(message).toContain('Website Development');
    expect(message).toContain('Standard Website');
    expect(message).toContain('30,999');
    expect(message).toContain('1,999');
    expect(message).toContain('Amina');
    expect(message).toContain('Need launch next month');

    const waUrl = buildWhatsAppUrl(message);
    expect(waUrl.startsWith(`https://wa.me/${COMPANY_CONFIG.whatsapp.e164Digits}?text=`)).toBe(true);
    expect(waUrl).toContain('918590553179');
  });
});
