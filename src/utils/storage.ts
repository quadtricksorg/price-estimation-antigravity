import { COMPANY_CONFIG } from '../config/company.config';
import { PRICING_CONFIG } from '../config/pricing.config';
import type {
  AppPreferences,
  CalculatorState,
  CurrencyCode,
  CustomerDetails,
  InternalWorkspaceSettings,
  SavedEstimateRecord,
} from '../types/pricing';
import { isSupportedCurrency } from './currencyFormatter';
import { clampQuantity, isValidPackageTier, isValidServiceId } from './pricingCalculator';

export const STORAGE_VERSION = 1;

export const STORAGE_KEYS = {
  calculatorState: 'quadtricks_calculator_state',
  customerDetails: 'quadtricks_customer_details',
  internalSettings: 'quadtricks_internal_settings',
  savedEstimates: 'quadtricks_saved_estimates',
  quotationDrafts: 'quadtricks_quotation_drafts',
  preferences: 'quadtricks_preferences',
} as const;

const MAX_SAVED_ESTIMATES = 30;
const MAX_QUOTATION_DRAFTS = 25;
const MAX_TEXT_LENGTH = 2000;

const lastWrittenSnapshots = new Map<string, string>();

export function generateQuoteId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${COMPANY_CONFIG.quotation.idPrefix}-${y}${m}${d}-${rand}`;
}

export function createDefaultCalculatorState(
  preferredCurrency: CurrencyCode = PRICING_CONFIG.currency.default
): CalculatorState {
  return {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    selectedService: 'website',
    selectedPackage: 'standard',
    selectedAddons: {},
    serviceOptions: {
      mobilePlatform: 'android-ios',
      videoDurationSeconds: 60,
      cloudHostingTier: 'direct-provider',
    },
    currency: isSupportedCurrency(preferredCurrency)
      ? preferredCurrency
      : PRICING_CONFIG.currency.default,
    projectNotes: '',
    quoteId: generateQuoteId(),
  };
}

export function createDefaultCustomerDetails(): CustomerDetails {
  return {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    name: '',
    company: '',
    email: '',
    phone: '',
    projectTitle: '',
    notes: '',
  };
}

export function createDefaultInternalSettings(): InternalWorkspaceSettings {
  return {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    customLineItems: [],
    discount: { ...PRICING_CONFIG.discounts.defaultDiscount },
    taxEnabled: PRICING_CONFIG.tax.defaultEnabled,
    taxRate: PRICING_CONFIG.tax.defaultRate,
    priceOverrideInr: null,
    priceOverrideReason: '',
    customDeliveryTimeline: '',
    internalNotes: '',
    clientQuotationNotes: '',
  };
}

export function createDefaultPreferences(): AppPreferences {
  return {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    preferredCurrency: PRICING_CONFIG.currency.default,
    internalPinHash: null,
    internalUnlocked: true,
  };
}

function sanitizeString(value: unknown, maxLen = MAX_TEXT_LENGTH): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function sanitizeCalculatorState(raw: unknown): CalculatorState {
  const defaults = createDefaultCalculatorState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;

  const selectedService = isValidServiceId(obj.selectedService)
    ? obj.selectedService
    : defaults.selectedService;
  const selectedPackage = isValidPackageTier(obj.selectedPackage)
    ? obj.selectedPackage
    : defaults.selectedPackage;
  const currency = isSupportedCurrency(obj.currency)
    ? obj.currency
    : defaults.currency;

  const serviceConfig = PRICING_CONFIG.services[selectedService];
  const rawAddons =
    obj.selectedAddons && typeof obj.selectedAddons === 'object'
      ? (obj.selectedAddons as Record<string, unknown>)
      : {};

  const sanitizedAddons: Record<string, number> = {};
  for (const [addonId, val] of Object.entries(rawAddons)) {
    const addon = serviceConfig.addons[addonId];
    if (!addon || typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
      continue;
    }
    const maxQty = addon.kind === 'quantity' ? (addon.maxQty ?? 99) : 1;
    sanitizedAddons[addonId] = clampQuantity(val, 1, maxQty);
  }

  const rawOptions =
    obj.serviceOptions && typeof obj.serviceOptions === 'object'
      ? (obj.serviceOptions as Record<string, unknown>)
      : {};

  const mobilePlatform =
    rawOptions.mobilePlatform === 'android-only' || rawOptions.mobilePlatform === 'android-ios'
      ? rawOptions.mobilePlatform
      : defaults.serviceOptions.mobilePlatform;

  const videoDurationSeconds =
    typeof rawOptions.videoDurationSeconds === 'number' &&
    [30, 60, 90, 120, 150].includes(rawOptions.videoDurationSeconds)
      ? rawOptions.videoDurationSeconds
      : defaults.serviceOptions.videoDurationSeconds;

  const cloudHostingTier =
    typeof rawOptions.cloudHostingTier === 'string' && rawOptions.cloudHostingTier.length > 0
      ? sanitizeString(rawOptions.cloudHostingTier, 64)
      : defaults.serviceOptions.cloudHostingTier;

  return {
    version: STORAGE_VERSION,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : defaults.updatedAt,
    selectedService,
    selectedPackage,
    selectedAddons: sanitizedAddons,
    serviceOptions: {
      mobilePlatform,
      videoDurationSeconds,
      cloudHostingTier,
    },
    currency,
    projectNotes: sanitizeString(obj.projectNotes, 1500),
    quoteId:
      typeof obj.quoteId === 'string' && obj.quoteId.trim().length > 0
        ? sanitizeString(obj.quoteId.trim(), 40)
        : defaults.quoteId,
  };
}

export function sanitizeCustomerDetails(raw: unknown): CustomerDetails {
  const defaults = createDefaultCustomerDetails();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  return {
    version: STORAGE_VERSION,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : defaults.updatedAt,
    name: sanitizeString(obj.name, 120),
    company: sanitizeString(obj.company, 140),
    email: sanitizeString(obj.email, 160),
    phone: sanitizeString(obj.phone, 40),
    projectTitle: sanitizeString(obj.projectTitle, 160),
    notes: sanitizeString(obj.notes, 1500),
  };
}

export function sanitizeInternalSettings(raw: unknown): InternalWorkspaceSettings {
  const defaults = createDefaultInternalSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const rawItems = Array.isArray(obj.customLineItems) ? obj.customLineItems : [];
  const customLineItems = rawItems
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, 40)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? sanitizeString(item.id, 60) : `custom-${idx}`,
      title: sanitizeString(item.title, 140),
      description: sanitizeString(item.description, 300),
      unitPriceInr:
        typeof item.unitPriceInr === 'number' && Number.isFinite(item.unitPriceInr)
          ? Math.max(0, Math.round(item.unitPriceInr))
          : 0,
      quantity:
        typeof item.quantity === 'number' && Number.isFinite(item.quantity)
          ? clampQuantity(item.quantity, 1, 999)
          : 1,
      billingCycle: (
        item.billingCycle === 'monthly' || item.billingCycle === 'annual'
          ? item.billingCycle
          : 'one-time'
      ) as 'one-time' | 'monthly' | 'annual',
    }))
    .filter((item) => item.title.length > 0);

  const rawDiscount =
    obj.discount && typeof obj.discount === 'object'
      ? (obj.discount as Record<string, unknown>)
      : {};
  const discountType =
    rawDiscount.type === 'percentage' || rawDiscount.type === 'fixed' ? rawDiscount.type : 'none';
  const discountValue =
    typeof rawDiscount.value === 'number' && Number.isFinite(rawDiscount.value)
      ? Math.max(0, rawDiscount.value)
      : 0;

  return {
    version: STORAGE_VERSION,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : defaults.updatedAt,
    customLineItems,
    discount: {
      type: discountType,
      value: discountType === 'percentage' ? Math.min(100, discountValue) : Math.round(discountValue),
      label: sanitizeString(rawDiscount.label, 80),
    },
    taxEnabled: typeof obj.taxEnabled === 'boolean' ? obj.taxEnabled : defaults.taxEnabled,
    taxRate:
      typeof obj.taxRate === 'number' && Number.isFinite(obj.taxRate)
        ? Math.max(0, Math.min(1, obj.taxRate))
        : defaults.taxRate,
    priceOverrideInr:
      typeof obj.priceOverrideInr === 'number' &&
      Number.isFinite(obj.priceOverrideInr) &&
      obj.priceOverrideInr >= 0
        ? Math.round(obj.priceOverrideInr)
        : null,
    priceOverrideReason: sanitizeString(obj.priceOverrideReason, 240),
    customDeliveryTimeline: sanitizeString(obj.customDeliveryTimeline, 80),
    internalNotes: sanitizeString(obj.internalNotes, 1500),
    clientQuotationNotes: sanitizeString(obj.clientQuotationNotes, 1500),
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export interface StorageWriteResult {
  ok: boolean;
  skipped?: boolean;
  quotaExceeded?: boolean;
  error?: string;
}

export function safeWriteStorage(key: string, value: unknown): StorageWriteResult {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'localStorage is unavailable in this environment.' };
  }

  try {
    const serialized = JSON.stringify(value);
    const currentInStorage = storage.getItem(key);
    const cached = lastWrittenSnapshots.get(key);
    if (currentInStorage !== null && (cached === serialized || currentInStorage === serialized)) {
      return { ok: true, skipped: true };
    }
    storage.setItem(key, serialized);
    lastWrittenSnapshots.set(key, serialized);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Browser storage quota exceeded. Export a JSON backup or delete older saved estimates.'
        : 'Unable to persist data in browser storage.',
    };
  }
}

export function loadCalculatorState(): {
  state: CalculatorState;
  wasCorrupted: boolean;
  hadExistingData: boolean;
} {
  const storage = getStorage();
  if (!storage) {
    return { state: createDefaultCalculatorState(), wasCorrupted: false, hadExistingData: false };
  }
  const rawString = storage.getItem(STORAGE_KEYS.calculatorState);
  if (!rawString) {
    return { state: createDefaultCalculatorState(), wasCorrupted: false, hadExistingData: false };
  }
  const parsed = safeParseJson<unknown>(rawString);
  if (!parsed || typeof parsed !== 'object') {
    return { state: createDefaultCalculatorState(), wasCorrupted: true, hadExistingData: false };
  }
  return {
    state: sanitizeCalculatorState(parsed),
    wasCorrupted: false,
    hadExistingData: true,
  };
}

export function saveCalculatorState(state: CalculatorState): StorageWriteResult {
  const payload: CalculatorState = {
    ...state,
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  return safeWriteStorage(STORAGE_KEYS.calculatorState, payload);
}

export function loadCustomerDetails(): CustomerDetails {
  const storage = getStorage();
  if (!storage) return createDefaultCustomerDetails();
  const parsed = safeParseJson<unknown>(storage.getItem(STORAGE_KEYS.customerDetails));
  return sanitizeCustomerDetails(parsed);
}

export function saveCustomerDetails(details: CustomerDetails): StorageWriteResult {
  const payload: CustomerDetails = {
    ...details,
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  return safeWriteStorage(STORAGE_KEYS.customerDetails, payload);
}

export function loadInternalSettings(): InternalWorkspaceSettings {
  const storage = getStorage();
  if (!storage) return createDefaultInternalSettings();
  const parsed = safeParseJson<unknown>(storage.getItem(STORAGE_KEYS.internalSettings));
  return sanitizeInternalSettings(parsed);
}

export function saveInternalSettings(settings: InternalWorkspaceSettings): StorageWriteResult {
  const payload: InternalWorkspaceSettings = {
    ...settings,
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  return safeWriteStorage(STORAGE_KEYS.internalSettings, payload);
}

export function sanitizeSavedRecords(raw: unknown): SavedEstimateRecord[] {
  if (!Array.isArray(raw)) return [];
  const results: SavedEstimateRecord[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    if (typeof rec.id !== 'string' || !rec.id) continue;
    results.push({
      id: sanitizeString(rec.id, 80),
      version: STORAGE_VERSION,
      createdAt:
        typeof rec.createdAt === 'string' && !Number.isNaN(Date.parse(rec.createdAt))
          ? rec.createdAt
          : new Date().toISOString(),
      updatedAt:
        typeof rec.updatedAt === 'string' && !Number.isNaN(Date.parse(rec.updatedAt))
          ? rec.updatedAt
          : new Date().toISOString(),
      label: sanitizeString(rec.label, 140) || 'Untitled Estimate',
      sourceMode: rec.sourceMode === 'internal' ? 'internal' : 'customer',
      calculatorState: sanitizeCalculatorState(rec.calculatorState),
      customerDetails: rec.customerDetails
        ? sanitizeCustomerDetails(rec.customerDetails)
        : undefined,
      internalSettings: rec.internalSettings
        ? sanitizeInternalSettings(rec.internalSettings)
        : undefined,
      cachedTotalInr:
        typeof rec.cachedTotalInr === 'number' && Number.isFinite(rec.cachedTotalInr)
          ? Math.max(0, Math.round(rec.cachedTotalInr))
          : 0,
      cachedMonthlyInr:
        typeof rec.cachedMonthlyInr === 'number' && Number.isFinite(rec.cachedMonthlyInr)
          ? Math.max(0, Math.round(rec.cachedMonthlyInr))
          : 0,
    });
  }
  return results;
}

export function loadSavedEstimates(
  key: string = STORAGE_KEYS.savedEstimates
): SavedEstimateRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  const parsed = safeParseJson<unknown>(storage.getItem(key));
  return sanitizeSavedRecords(parsed);
}

export function saveEstimateRecord(
  record: SavedEstimateRecord,
  key: string = STORAGE_KEYS.savedEstimates
): { records: SavedEstimateRecord[]; writeResult: StorageWriteResult } {
  const limit = key === STORAGE_KEYS.quotationDrafts ? MAX_QUOTATION_DRAFTS : MAX_SAVED_ESTIMATES;
  const existing = loadSavedEstimates(key).filter((item) => item.id !== record.id);
  const next = [record, ...existing].slice(0, limit);
  const writeResult = safeWriteStorage(key, next);
  return { records: next, writeResult };
}

export function deleteSavedEstimate(
  id: string,
  key: string = STORAGE_KEYS.savedEstimates
): { records: SavedEstimateRecord[]; writeResult: StorageWriteResult } {
  const next = loadSavedEstimates(key).filter((item) => item.id !== id);
  const writeResult = safeWriteStorage(key, next);
  return { records: next, writeResult };
}

export function loadPreferences(): AppPreferences {
  const storage = getStorage();
  const defaults = createDefaultPreferences();
  if (!storage) return defaults;
  const parsed = safeParseJson<unknown>(storage.getItem(STORAGE_KEYS.preferences));
  if (!parsed || typeof parsed !== 'object') return defaults;
  const obj = parsed as Record<string, unknown>;
  return {
    version: STORAGE_VERSION,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : defaults.updatedAt,
    preferredCurrency: isSupportedCurrency(obj.preferredCurrency)
      ? obj.preferredCurrency
      : defaults.preferredCurrency,
    internalPinHash:
      typeof obj.internalPinHash === 'string' && obj.internalPinHash.length > 0
        ? sanitizeString(obj.internalPinHash, 128)
        : null,
    internalUnlocked: typeof obj.internalUnlocked === 'boolean' ? obj.internalUnlocked : true,
  };
}

export function savePreferences(prefs: AppPreferences): StorageWriteResult {
  const payload: AppPreferences = {
    ...prefs,
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  return safeWriteStorage(STORAGE_KEYS.preferences, payload);
}

/**
 * Simple non-cryptographic convenience PIN obfuscator for local-only UX lock.
 * Not a security boundary — never stores sensitive credentials.
 */
export function encodeConveniencePin(pin: string): string {
  let hash = 2166136261;
  for (let i = 0; i < pin.length; i += 1) {
    hash ^= pin.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `qt-local-${(hash >>> 0).toString(16)}`;
}

export function clearAllQuadTricksStorage(): void {
  const storage = getStorage();
  if (!storage) return;
  for (const key of Object.values(STORAGE_KEYS)) {
    storage.removeItem(key);
    lastWrittenSnapshots.delete(key);
  }
}

export function createDebouncedCallback<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delayMs = 250
): ((...args: TArgs) => void) & { cancel: () => void; flush: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: TArgs | null = null;

  const wrapped = (...args: TArgs) => {
    lastArgs = args;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (lastArgs) {
        const pending = lastArgs;
        lastArgs = null;
        fn(...pending);
      }
    }, delayMs);
  };

  wrapped.cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    lastArgs = null;
  };

  wrapped.flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
      if (lastArgs) {
        const pending = lastArgs;
        lastArgs = null;
        fn(...pending);
      }
    }
  };

  return wrapped;
}
