export type CurrencyCode = 'INR' | 'USD' | 'AED';

export type ServiceId =
  | 'website'
  | 'web-app'
  | 'mobile-app'
  | 'branding'
  | 'video'
  | 'cloud';

export type PackageTier = 'starter' | 'standard' | 'premium';

export type AddonKind = 'fixed' | 'quantity' | 'recurring' | 'conditional';

export type AddonBillingCycle = 'one-time' | 'monthly' | 'annual';

export type MobilePlatformOption = 'android-only' | 'android-ios';

export type DiscountType = 'none' | 'percentage' | 'fixed';

export interface CurrencyDefinition {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  /** Units of this currency per 1 INR (e.g., 1 INR = 0.012 USD). */
  rateFromInr: number;
  decimals: number;
}

export interface PackageConfig {
  id: PackageTier;
  name: string;
  shortName: string;
  badge?: string;
  isPopular?: boolean;
  /** Base price in master currency (INR). */
  basePriceInr: number;
  tagline: string;
  description: string;
  deliveryEstimate: string;
  includedFeatures: string[];
  optionalHighlights?: string[];
  excludedNote?: string;
  /** For video package: base duration included in seconds. */
  includedDurationSeconds?: number;
  /** For mobile package: default supported platforms. */
  defaultPlatform?: MobilePlatformOption;
}

export interface AddonConfig {
  id: string;
  name: string;
  description: string;
  kind: AddonKind;
  billingCycle: AddonBillingCycle;
  /** Price in INR per unit (or flat fee for fixed add-ons). */
  priceInr: number;
  unitLabel?: string;
  minQty?: number;
  maxQty?: number;
  /** Packages where this feature is already included at ₹0 (prevents duplicate charging). */
  includedInPackages?: PackageTier[];
  /** Optional conditional price override keyed by package tier or option. */
  conditionalPriceByPackage?: Partial<Record<PackageTier, number>>;
  /** Optional guidance shown when conditional rule applies. */
  conditionalNote?: string;
}

export interface ServiceOptionChoice {
  id: string;
  label: string;
  description: string;
  billingCycle: AddonBillingCycle;
  /** Price in INR; can vary by selected package via priceByPackage. */
  defaultPriceInr: number;
  priceByPackage?: Partial<Record<PackageTier, number>>;
  includedInPackages?: PackageTier[];
}

export interface ServiceConfig {
  id: ServiceId;
  name: string;
  shortName: string;
  eyebrow: string;
  iconName:
    | 'LayoutPanelTop'
    | 'CodeXml'
    | 'Smartphone'
    | 'Palette'
    | 'Clapperboard'
    | 'Cloud';
  summary: string;
  constraintNote?: string;
  packages: Record<PackageTier, PackageConfig>;
  addons: Record<string, AddonConfig>;
  /** Service-specific configurators (e.g., Mobile platform, Video duration, Cloud recurring ops). */
  specialConfig?: {
    kind: 'mobile-platform' | 'video-duration' | 'cloud-recurring';
    label: string;
    helperText: string;
    choices: ServiceOptionChoice[];
  };
}

export interface CustomLineItem {
  id: string;
  title: string;
  description?: string;
  unitPriceInr: number;
  quantity: number;
  billingCycle: AddonBillingCycle;
}

export interface DiscountSetting {
  type: DiscountType;
  value: number;
  label?: string;
}

export interface ServiceOptionSelections {
  mobilePlatform?: MobilePlatformOption;
  videoDurationSeconds?: number;
  cloudHostingTier?: string;
}

export interface CalculatorState {
  version: number;
  updatedAt: string;
  selectedService: ServiceId;
  selectedPackage: PackageTier;
  selectedAddons: Record<string, number>;
  serviceOptions: ServiceOptionSelections;
  currency: CurrencyCode;
  projectNotes: string;
  quoteId: string;
}

export interface CustomerDetails {
  version: number;
  updatedAt: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  projectTitle: string;
  notes: string;
}

export interface InternalWorkspaceSettings {
  version: number;
  updatedAt: string;
  customLineItems: CustomLineItem[];
  discount: DiscountSetting;
  taxEnabled: boolean;
  taxRate: number;
  priceOverrideInr: number | null;
  priceOverrideReason: string;
  customDeliveryTimeline: string;
  internalNotes: string;
  clientQuotationNotes: string;
}

export interface CalculatedLineItem {
  id: string;
  label: string;
  description?: string;
  category: 'package' | 'option' | 'addon' | 'custom';
  billingCycle: AddonBillingCycle;
  unitPriceInr: number;
  quantity: number;
  totalInr: number;
  isIncluded: boolean;
  note?: string;
}

export interface CalculatedEstimate {
  serviceId: ServiceId;
  serviceName: string;
  packageTier: PackageTier;
  packageName: string;
  currency: CurrencyCode;
  basePackagePriceInr: number;
  optionLines: CalculatedLineItem[];
  addonLines: CalculatedLineItem[];
  includedAddonLines: CalculatedLineItem[];
  customLineItems: CalculatedLineItem[];
  oneTimeSubtotalInr: number;
  discountAmountInr: number;
  discountLabel: string;
  discountedSubtotalInr: number;
  taxRate: number;
  taxLabel: string;
  taxEnabled: boolean;
  taxAmountInr: number;
  calculatedOneTimeTotalInr: number;
  finalOneTimeTotalInr: number;
  isPriceOverridden: boolean;
  monthlyRecurringLines: CalculatedLineItem[];
  monthlyRecurringTotalInr: number;
  annualRecurringLines: CalculatedLineItem[];
  annualRecurringTotalInr: number;
  deliveryTimeline: string;
  hasRecurringCharges: boolean;
}

export interface SavedEstimateRecord {
  id: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  label: string;
  sourceMode: 'customer' | 'internal';
  calculatorState: CalculatorState;
  customerDetails?: Partial<CustomerDetails>;
  internalSettings?: Partial<InternalWorkspaceSettings>;
  cachedTotalInr: number;
  cachedMonthlyInr: number;
}

export interface ShareableEstimatePayload {
  version: number;
  quoteId: string;
  createdAt: string;
  selectedService: ServiceId;
  selectedPackage: PackageTier;
  selectedAddons: Record<string, number>;
  serviceOptions: ServiceOptionSelections;
  currency: CurrencyCode;
  projectNotes?: string;
  deliveryTimeline?: string;
  discount?: DiscountSetting;
  taxEnabled?: boolean;
  taxRate?: number;
  customLineItems?: CustomLineItem[];
  clientQuotationNotes?: string;
}

export interface AppPreferences {
  version: number;
  updatedAt: string;
  preferredCurrency: CurrencyCode;
  internalPinHash: string | null;
  internalUnlocked: boolean;
}
