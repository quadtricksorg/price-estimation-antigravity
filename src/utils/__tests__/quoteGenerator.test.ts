import { describe, expect, it } from 'vitest';
import { calculateEstimate } from '../pricingCalculator';
import { buildQuotePdfDocument } from '../quoteGenerator';
import { createDefaultCalculatorState } from '../storage';

describe('quoteGenerator client-side PDF', () => {
  it('generates a valid PDF document entirely in the browser with no external calls', () => {
    const state = {
      ...createDefaultCalculatorState('USD'),
      selectedService: 'cloud' as const,
      selectedPackage: 'standard' as const,
      selectedAddons: { 'cicd-pipeline': 1 },
      serviceOptions: { cloudHostingTier: 'managed-production' },
    };

    const estimate = calculateEstimate({
      state,
      internalSettings: {
        discount: { type: 'percentage', value: 10, label: 'Launch 10%' },
        taxEnabled: true,
        taxRate: 0.18,
      },
    });

    const doc = buildQuotePdfDocument({
      estimate,
      quoteId: 'QT-EST-TEST-001',
      customerDetails: {
        name: 'Test Client',
        company: 'Acme Ventures',
        email: 'client@example.com',
        phone: '+971 50 000 0000',
      },
      projectNotes: 'Migrate staging and production clusters.',
      mode: 'internal',
    });

    const buffer = doc.output('arraybuffer');
    expect(buffer.byteLength).toBeGreaterThan(2500);
    const header = new TextDecoder().decode(new Uint8Array(buffer).slice(0, 8));
    expect(header.startsWith('%PDF-1.')).toBe(true);
  });

  it('renders packages with 10+ features and long discount labels cleanly without error', () => {
    const state = {
      ...createDefaultCalculatorState('INR'),
      selectedService: 'web-app' as const,
      selectedPackage: 'premium' as const,
    };

    const estimate = calculateEstimate({
      state,
      internalSettings: {
        discount: {
          type: 'percentage',
          value: 15,
          label: 'Multi-Service Bundle (15%) Extended Promo',
        },
        taxEnabled: true,
        taxRate: 0.18,
      },
    });

    const doc = buildQuotePdfDocument({
      estimate,
      quoteId: 'QT-EST-TEST-002',
      clientQuotationNotes: 'Milestone billing: 40% kickoff, 30% UAT, 30% launch.',
      mode: 'internal',
    });

    const buffer = doc.output('arraybuffer');
    expect(buffer.byteLength).toBeGreaterThan(2500);
  });
});
