import { PRICING_CONFIG, SERVICE_ORDER } from '../config/pricing.config';
import type {
  AddonConfig,
  CalculatedEstimate,
  CalculatedLineItem,
  CalculatorState,
  CustomLineItem,
  DiscountSetting,
  InternalWorkspaceSettings,
  PackageTier,
  ServiceId,
  ServiceOptionChoice,
} from '../types/pricing';

export function isValidServiceId(value: unknown): value is ServiceId {
  return typeof value === 'string' && SERVICE_ORDER.includes(value as ServiceId);
}

export function isValidPackageTier(value: unknown): value is PackageTier {
  return value === 'starter' || value === 'standard' || value === 'premium';
}

export function clampQuantity(value: number, min = 0, max = 99): number {
  if (!Number.isFinite(value)) return min;
  const intVal = Math.floor(value);
  return Math.max(min, Math.min(max, intVal));
}

export function getEffectiveAddonPriceInr(
  addon: AddonConfig,
  packageTier: PackageTier
): { unitPriceInr: number; isIncluded: boolean } {
  if (addon.includedInPackages?.includes(packageTier)) {
    return { unitPriceInr: 0, isIncluded: true };
  }
  const conditional = addon.conditionalPriceByPackage?.[packageTier];
  return {
    unitPriceInr: typeof conditional === 'number' ? conditional : addon.priceInr,
    isIncluded: false,
  };
}

export function getEffectiveServiceChoicePriceInr(
  choice: ServiceOptionChoice,
  packageTier: PackageTier
): { unitPriceInr: number; isIncluded: boolean } {
  if (choice.includedInPackages?.includes(packageTier)) {
    return { unitPriceInr: 0, isIncluded: true };
  }
  const pkgSpecific = choice.priceByPackage?.[packageTier];
  return {
    unitPriceInr: typeof pkgSpecific === 'number' ? pkgSpecific : choice.defaultPriceInr,
    isIncluded: false,
  };
}

export function computeDiscountInr(
  subtotalInr: number,
  discount?: DiscountSetting | null
): { discountAmountInr: number; discountLabel: string } {
  if (!discount || discount.type === 'none' || !Number.isFinite(discount.value) || discount.value <= 0) {
    return { discountAmountInr: 0, discountLabel: 'None' };
  }

  const safeSubtotal = Math.max(0, subtotalInr);

  if (discount.type === 'percentage') {
    const clampedPct = Math.max(0, Math.min(100, discount.value));
    const amount = Math.round((safeSubtotal * clampedPct) / 100);
    return {
      discountAmountInr: amount,
      discountLabel: discount.label?.trim() || `${clampedPct}% Discount`,
    };
  }

  const flat = Math.min(safeSubtotal, Math.max(0, Math.round(discount.value)));
  return {
    discountAmountInr: flat,
    discountLabel: discount.label?.trim() || 'Custom Discount',
  };
}

export interface CalculateEstimateInput {
  state: CalculatorState;
  internalSettings?: Partial<InternalWorkspaceSettings> | null;
}

/**
 * Pure calculation engine for QuadTricks Estimate.
 * Always computes in master currency (INR) and separates one-time charges
 * from monthly and annual recurring charges while preventing duplicate billing.
 */
export function calculateEstimate(input: CalculateEstimateInput): CalculatedEstimate {
  const { state, internalSettings } = input;

  const serviceId: ServiceId = isValidServiceId(state.selectedService)
    ? state.selectedService
    : 'website';
  const packageTier: PackageTier = isValidPackageTier(state.selectedPackage)
    ? state.selectedPackage
    : 'standard';

  const service = PRICING_CONFIG.services[serviceId];
  const pkg = service.packages[packageTier];
  const basePackagePriceInr = pkg.basePriceInr;

  const optionLines: CalculatedLineItem[] = [];
  const addonLines: CalculatedLineItem[] = [];
  const includedAddonLines: CalculatedLineItem[] = [];
  const customLineItems: CalculatedLineItem[] = [];
  const monthlyRecurringLines: CalculatedLineItem[] = [];
  const annualRecurringLines: CalculatedLineItem[] = [];

  // 1. Evaluate service-specific configuration options (platform, duration, recurring cloud ops)
  if (service.specialConfig) {
    const spec = service.specialConfig;
    let selectedChoiceId: string | undefined;

    if (spec.kind === 'mobile-platform') {
      selectedChoiceId = state.serviceOptions?.mobilePlatform ?? pkg.defaultPlatform ?? 'android-only';
    } else if (spec.kind === 'video-duration') {
      const dur = state.serviceOptions?.videoDurationSeconds ?? pkg.includedDurationSeconds ?? 30;
      selectedChoiceId = String(dur);
    } else if (spec.kind === 'cloud-recurring') {
      selectedChoiceId = state.serviceOptions?.cloudHostingTier ?? 'direct-provider';
    }

    const choice = spec.choices.find((c) => c.id === selectedChoiceId) ?? spec.choices[0];
    if (choice) {
      const { unitPriceInr, isIncluded } = getEffectiveServiceChoicePriceInr(choice, packageTier);
      const line: CalculatedLineItem = {
        id: `option:${choice.id}`,
        label: `${spec.label.replace(/\s*\(Optional\)/i, '')}: ${choice.label}`,
        description: choice.description,
        category: 'option',
        billingCycle: choice.billingCycle,
        unitPriceInr,
        quantity: 1,
        totalInr: unitPriceInr,
        isIncluded,
      };

      if (choice.billingCycle === 'monthly') {
        if (unitPriceInr > 0) {
          monthlyRecurringLines.push(line);
        } else {
          optionLines.push(line);
        }
      } else if (choice.billingCycle === 'annual') {
        if (unitPriceInr > 0) {
          annualRecurringLines.push(line);
        }
      } else {
        optionLines.push(line);
      }
    }
  }

  // 2. Evaluate add-ons in canonical config order (prevents duplicate charging or stale IDs)
  for (const addon of Object.values(service.addons)) {
    const rawQty = state.selectedAddons?.[addon.id] ?? 0;
    const { unitPriceInr, isIncluded } = getEffectiveAddonPriceInr(addon, packageTier);

    if (isIncluded) {
      includedAddonLines.push({
        id: addon.id,
        label: addon.name,
        description: addon.description,
        category: 'addon',
        billingCycle: addon.billingCycle,
        unitPriceInr: 0,
        quantity: 1,
        totalInr: 0,
        isIncluded: true,
        note: `Included in ${pkg.shortName} package`,
      });
      continue;
    }

    const minQty = addon.minQty ?? 0;
    const maxQty = addon.kind === 'quantity' ? (addon.maxQty ?? 99) : 1;
    const qty =
      addon.kind === 'quantity'
        ? clampQuantity(rawQty, minQty, maxQty)
        : rawQty > 0
          ? 1
          : 0;

    if (qty <= 0) {
      continue;
    }

    const totalInr = unitPriceInr * qty;
    const line: CalculatedLineItem = {
      id: addon.id,
      label: addon.name,
      description: addon.description,
      category: 'addon',
      billingCycle: addon.billingCycle,
      unitPriceInr,
      quantity: qty,
      totalInr,
      isIncluded: false,
      note: addon.conditionalNote,
    };

    if (addon.billingCycle === 'monthly') {
      monthlyRecurringLines.push(line);
    } else if (addon.billingCycle === 'annual') {
      annualRecurringLines.push(line);
    } else {
      addonLines.push(line);
    }
  }

  // 3. Evaluate internal/custom line items (if any)
  const rawCustomItems: CustomLineItem[] = Array.isArray(internalSettings?.customLineItems)
    ? internalSettings.customLineItems
    : [];

  for (const item of rawCustomItems) {
    if (!item || !item.title?.trim()) continue;
    const qty = clampQuantity(item.quantity ?? 1, 1, 999);
    const unitPriceInr = Number.isFinite(item.unitPriceInr) ? Math.max(0, Math.round(item.unitPriceInr)) : 0;
    const totalInr = unitPriceInr * qty;

    const line: CalculatedLineItem = {
      id: item.id,
      label: item.title.trim(),
      description: item.description?.trim(),
      category: 'custom',
      billingCycle: item.billingCycle ?? 'one-time',
      unitPriceInr,
      quantity: qty,
      totalInr,
      isIncluded: false,
    };

    if (line.billingCycle === 'monthly') {
      monthlyRecurringLines.push(line);
    } else if (line.billingCycle === 'annual') {
      annualRecurringLines.push(line);
    } else {
      customLineItems.push(line);
    }
  }

  // 4. Subtotal -> Discount -> Tax -> Override
  const optionOneTimeSum = optionLines
    .filter((l) => l.billingCycle === 'one-time')
    .reduce((acc, l) => acc + l.totalInr, 0);
  const addonOneTimeSum = addonLines.reduce((acc, l) => acc + l.totalInr, 0);
  const customOneTimeSum = customLineItems.reduce((acc, l) => acc + l.totalInr, 0);

  const oneTimeSubtotalInr = basePackagePriceInr + optionOneTimeSum + addonOneTimeSum + customOneTimeSum;

  const { discountAmountInr, discountLabel } = computeDiscountInr(
    oneTimeSubtotalInr,
    internalSettings?.discount ?? PRICING_CONFIG.discounts.defaultDiscount
  );

  const discountedSubtotalInr = Math.max(0, oneTimeSubtotalInr - discountAmountInr);

  const taxEnabled =
    typeof internalSettings?.taxEnabled === 'boolean'
      ? internalSettings.taxEnabled
      : PRICING_CONFIG.tax.defaultEnabled;
  const taxRate =
    typeof internalSettings?.taxRate === 'number' && Number.isFinite(internalSettings.taxRate)
      ? Math.max(0, Math.min(1, internalSettings.taxRate))
      : PRICING_CONFIG.tax.defaultRate;

  const taxAmountInr = taxEnabled ? Math.round(discountedSubtotalInr * taxRate) : 0;
  const taxLabel = taxEnabled ? `GST (${Math.round(taxRate * 100)}%)` : 'Tax (0%)';

  const calculatedOneTimeTotalInr = discountedSubtotalInr + taxAmountInr;

  const hasValidOverride =
    typeof internalSettings?.priceOverrideInr === 'number' &&
    Number.isFinite(internalSettings.priceOverrideInr) &&
    internalSettings.priceOverrideInr >= 0;

  const finalOneTimeTotalInr = hasValidOverride
    ? Math.round(internalSettings!.priceOverrideInr!)
    : calculatedOneTimeTotalInr;

  const monthlyRecurringTotalInr = monthlyRecurringLines.reduce((acc, l) => acc + l.totalInr, 0);
  const annualRecurringTotalInr = annualRecurringLines.reduce((acc, l) => acc + l.totalInr, 0);

  const deliveryTimeline =
    internalSettings?.customDeliveryTimeline?.trim() || pkg.deliveryEstimate;

  return {
    serviceId,
    serviceName: service.name,
    packageTier,
    packageName: pkg.name,
    currency: state.currency,
    basePackagePriceInr,
    optionLines,
    addonLines,
    includedAddonLines,
    customLineItems,
    oneTimeSubtotalInr,
    discountAmountInr,
    discountLabel,
    discountedSubtotalInr,
    taxRate,
    taxLabel,
    taxEnabled,
    taxAmountInr,
    calculatedOneTimeTotalInr,
    finalOneTimeTotalInr,
    isPriceOverridden: hasValidOverride,
    monthlyRecurringLines,
    monthlyRecurringTotalInr,
    annualRecurringLines,
    annualRecurringTotalInr,
    deliveryTimeline,
    hasRecurringCharges: monthlyRecurringTotalInr > 0 || annualRecurringTotalInr > 0,
  };
}
