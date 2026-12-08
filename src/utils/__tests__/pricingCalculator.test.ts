import { describe, expect, it } from 'vitest';
import { PACKAGE_ORDER, PRICING_CONFIG, SERVICE_ORDER } from '../../config/pricing.config';
import type { CalculatorState, PackageTier, ServiceId } from '../../types/pricing';
import { calculateEstimate } from '../pricingCalculator';
import { createDefaultCalculatorState } from '../storage';

function makeState(
  service: ServiceId,
  pkg: PackageTier,
  addons: Record<string, number> = {},
  options: CalculatorState['serviceOptions'] = {}
): CalculatorState {
  const base = createDefaultCalculatorState('INR');
  return {
    ...base,
    selectedService: service,
    selectedPackage: pkg,
    selectedAddons: addons,
    serviceOptions: {
      ...base.serviceOptions,
      ...options,
    },
  };
}

describe('pricingCalculator engine', () => {
  it('supports all 6 service categories and all 18 packages with Standard highlighted Most Popular', () => {
    expect(SERVICE_ORDER).toHaveLength(6);
    expect(PACKAGE_ORDER).toHaveLength(3);

    const expectedPrices: Record<ServiceId, Record<PackageTier, number>> = {
      website: { starter: 5999, standard: 14999, premium: 29999 },
      'web-app': { starter: 24999, standard: 49999, premium: 99999 },
      'mobile-app': { starter: 49999, standard: 99999, premium: 199999 },
      branding: { starter: 4999, standard: 9999, premium: 19999 },
      video: { starter: 7999, standard: 19999, premium: 39999 },
      cloud: { starter: 4999, standard: 9999, premium: 19999 },
    };

    for (const serviceId of SERVICE_ORDER) {
      const svc = PRICING_CONFIG.services[serviceId];
      expect(svc.packages.standard.isPopular).toBe(true);
      expect(svc.packages.standard.badge).toBe('MOST POPULAR');

      for (const tier of PACKAGE_ORDER) {
        const defaultOpts: CalculatorState['serviceOptions'] =
          serviceId === 'mobile-app'
            ? { mobilePlatform: svc.packages[tier].defaultPlatform }
            : serviceId === 'video'
              ? { videoDurationSeconds: svc.packages[tier].includedDurationSeconds }
              : { cloudHostingTier: 'direct-provider' };

        const estimate = calculateEstimate({
          state: makeState(serviceId, tier, {}, defaultOpts),
        });
        expect(estimate.basePackagePriceInr).toBe(expectedPrices[serviceId][tier]);
        expect(estimate.finalOneTimeTotalInr).toBe(expectedPrices[serviceId][tier]);
      }
    }
  });

  it('computes the exact Website Standard example (₹14,999 + 2 pages + CMS + Advanced SEO = ₹30,999)', () => {
    const state = makeState('website', 'standard', {
      'additional-page': 2,
      'cms-integration': 1,
      'advanced-seo': 1,
    });
    const est = calculateEstimate({ state });
    expect(est.basePackagePriceInr).toBe(14999);
    expect(est.oneTimeSubtotalInr).toBe(30999);
    expect(est.discountAmountInr).toBe(0);
    expect(est.taxAmountInr).toBe(0);
    expect(est.finalOneTimeTotalInr).toBe(30999);
  });

  it('prevents duplicate charging when an add-on is already included in the selected package', () => {
    const webPremium = calculateEstimate({
      state: makeState('website', 'premium', {
        'advanced-scroll-animations': 1,
        'cms-integration': 1,
      }),
    });
    expect(webPremium.addonLines.map((a) => a.id)).toEqual(['cms-integration']);
    expect(webPremium.includedAddonLines.map((a) => a.id)).toContain('advanced-scroll-animations');
    expect(webPremium.finalOneTimeTotalInr).toBe(29999 + 8000);

    const webAppPremium = calculateEstimate({
      state: makeState('web-app', 'premium', {
        'advanced-dashboard': 1,
        'advanced-reporting': 1,
        'payment-gateway': 1,
        'realtime-notifications': 1,
        'advanced-search-filters': 1,
        'advanced-security': 1,
        'subscription-management': 1,
      }),
    });
    expect(webAppPremium.addonLines.map((a) => a.id)).toEqual(['subscription-management']);
    expect(webAppPremium.finalOneTimeTotalInr).toBe(99999 + 10000);
  });

  it('handles Mobile platform choices and conditional additional platform pricing cleanly', () => {
    const starterAndroidOnly = calculateEstimate({
      state: makeState('mobile-app', 'starter', {}, { mobilePlatform: 'android-only' }),
    });
    expect(starterAndroidOnly.finalOneTimeTotalInr).toBe(49999);

    const starterBoth = calculateEstimate({
      state: makeState('mobile-app', 'starter', {}, { mobilePlatform: 'android-ios' }),
    });
    expect(starterBoth.finalOneTimeTotalInr).toBe(49999 + 25000);

    const standardBoth = calculateEstimate({
      state: makeState(
        'mobile-app',
        'standard',
        { 'push-notifications': 1, 'additional-platform': 1 },
        { mobilePlatform: 'android-ios' }
      ),
    });
    // Push notifications included in Standard (0); additional-platform conditional rate on Standard = 18000
    expect(standardBoth.finalOneTimeTotalInr).toBe(99999 + 18000);
  });

  it('handles Video duration selection across tiers without duplicate charges', () => {
    const starter60s = calculateEstimate({
      state: makeState('video', 'starter', { subtitles: 1 }, { videoDurationSeconds: 60 }),
    });
    expect(starter60s.finalOneTimeTotalInr).toBe(7999 + 3000 + 1000);

    const standard60s = calculateEstimate({
      state: makeState('video', 'standard', {}, { videoDurationSeconds: 60 }),
    });
    expect(standard60s.finalOneTimeTotalInr).toBe(19999);
  });

  it('keeps recurring charges separate from one-time project totals', () => {
    const websiteWithMaint = calculateEstimate({
      state: makeState('website', 'starter', { maintenance: 1 }),
    });
    expect(websiteWithMaint.finalOneTimeTotalInr).toBe(5999);
    expect(websiteWithMaint.monthlyRecurringTotalInr).toBe(1999);

    const cloudWithManagedOps = calculateEstimate({
      state: makeState('cloud', 'standard', { 'additional-server': 2 }, { cloudHostingTier: 'managed-production' }),
    });
    expect(cloudWithManagedOps.finalOneTimeTotalInr).toBe(9999 + 10000);
    expect(cloudWithManagedOps.monthlyRecurringTotalInr).toBe(3999);
  });

  it('applies custom line items, percentage/fixed discounts, taxes, and price overrides accurately', () => {
    const baseState = makeState('branding', 'standard', { letterhead: 1 }); // 9999 + 1500 = 11499
    const est = calculateEstimate({
      state: baseState,
      internalSettings: {
        customLineItems: [
          {
            id: 'c1',
            title: 'Packaging Mockups',
            unitPriceInr: 2501,
            quantity: 1,
            billingCycle: 'one-time',
          },
          {
            id: 'c2',
            title: 'Monthly Asset Updates',
            unitPriceInr: 1000,
            quantity: 2,
            billingCycle: 'monthly',
          },
        ],
        discount: { type: 'percentage', value: 10, label: 'Partner 10%' },
        taxEnabled: true,
        taxRate: 0.18,
      },
    });

    // Subtotal = 9999 + 1500 + 2501 = 14000
    expect(est.oneTimeSubtotalInr).toBe(14000);
    expect(est.discountAmountInr).toBe(1400);
    expect(est.discountedSubtotalInr).toBe(12600);
    expect(est.taxAmountInr).toBe(2268);
    expect(est.finalOneTimeTotalInr).toBe(14868);
    expect(est.monthlyRecurringTotalInr).toBe(2000);

    const overridden = calculateEstimate({
      state: baseState,
      internalSettings: {
        priceOverrideInr: 9500,
      },
    });
    expect(overridden.isPriceOverridden).toBe(true);
    expect(overridden.finalOneTimeTotalInr).toBe(9500);
  });

  it('safely clamps negative/overflow quantities and invalid enum inputs', () => {
    const invalidState = {
      ...createDefaultCalculatorState('INR'),
      selectedService: 'non-existent' as ServiceId,
      selectedPackage: 'enterprise' as PackageTier,
      selectedAddons: {
        'additional-page': -5,
        'unknown-addon': 4,
      },
    };
    const est = calculateEstimate({ state: invalidState });
    expect(est.serviceId).toBe('website');
    expect(est.packageTier).toBe('standard');
    expect(est.finalOneTimeTotalInr).toBe(14999);
  });
});
