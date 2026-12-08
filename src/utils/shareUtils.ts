import { COMPANY_CONFIG } from '../config/company.config';
import { PRICING_CONFIG } from '../config/pricing.config';
import type {
  CalculatorState,
  CustomLineItem,
  InternalWorkspaceSettings,
  ShareableEstimatePayload,
} from '../types/pricing';
import { isSupportedCurrency } from './currencyFormatter';
import { clampQuantity, isValidPackageTier, isValidServiceId } from './pricingCalculator';
import { STORAGE_VERSION, generateQuoteId } from './storage';

const MAX_SAFE_SHARE_URL_LENGTH = 1900;

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Strips ALL private customer PII (name, email, phone, company) and ALL
 * internal-only fields (internalNotes, priceOverrideInr, priceOverrideReason)
 * before building a shareable customer estimate payload.
 */
export function buildSanitizedSharePayload(
  state: CalculatorState,
  options?: {
    includeClientQuoteExtras?: boolean;
    internalSettings?: Partial<InternalWorkspaceSettings> | null;
    deliveryTimeline?: string;
  }
): ShareableEstimatePayload {
  const payload: ShareableEstimatePayload = {
    version: STORAGE_VERSION,
    quoteId: state.quoteId || generateQuoteId(),
    createdAt: new Date().toISOString(),
    selectedService: state.selectedService,
    selectedPackage: state.selectedPackage,
    selectedAddons: { ...state.selectedAddons },
    serviceOptions: { ...state.serviceOptions },
    currency: state.currency,
  };

  if (state.projectNotes.trim()) {
    payload.projectNotes = state.projectNotes.trim().slice(0, 500);
  }

  if (options?.deliveryTimeline) {
    payload.deliveryTimeline = options.deliveryTimeline;
  }

  if (options?.includeClientQuoteExtras && options.internalSettings) {
    const s = options.internalSettings;
    if (s.customDeliveryTimeline?.trim()) {
      payload.deliveryTimeline = s.customDeliveryTimeline.trim().slice(0, 80);
    }
    if (s.clientQuotationNotes?.trim()) {
      payload.clientQuotationNotes = s.clientQuotationNotes.trim().slice(0, 500);
    }
    if (s.discount && s.discount.type !== 'none' && s.discount.value > 0) {
      payload.discount = { ...s.discount };
    }
    if (typeof s.taxEnabled === 'boolean') {
      payload.taxEnabled = s.taxEnabled;
      payload.taxRate = s.taxRate;
    }
    if (Array.isArray(s.customLineItems) && s.customLineItems.length > 0) {
      payload.customLineItems = s.customLineItems.map((item) => ({
        id: item.id,
        title: item.title.slice(0, 100),
        description: item.description?.slice(0, 160),
        unitPriceInr: item.unitPriceInr,
        quantity: item.quantity,
        billingCycle: item.billingCycle,
      }));
    }
  }

  return payload;
}

export function encodeSharePayload(payload: ShareableEstimatePayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function createShareableEstimateUrl(
  state: CalculatorState,
  options?: {
    origin?: string;
    includeClientQuoteExtras?: boolean;
    internalSettings?: Partial<InternalWorkspaceSettings> | null;
    deliveryTimeline?: string;
  }
): {
  url: string;
  encoded: string;
  isTooLong: boolean;
  payload: ShareableEstimatePayload;
} {
  const payload = buildSanitizedSharePayload(state, options);
  const encoded = encodeSharePayload(payload);
  const origin =
    options?.origin ||
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : COMPANY_CONFIG.appUrl.replace(/\/$/, ''));
  const url = `${origin}/quote?e=${encoded}`;

  return {
    url,
    encoded,
    isTooLong: url.length > MAX_SAFE_SHARE_URL_LENGTH,
    payload,
  };
}

export function decodeShareableEstimate(
  encoded: string | null | undefined
): { ok: true; payload: ShareableEstimatePayload } | { ok: false; error: string } {
  if (!encoded || typeof encoded !== 'string' || encoded.trim().length < 4) {
    return { ok: false, error: 'This estimate link is empty or incomplete.' };
  }

  try {
    const json = fromBase64Url(encoded.trim());
    const parsed = JSON.parse(json) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'This estimate link could not be read.' };
    }
    const obj = parsed as Record<string, unknown>;

    const selectedService = isValidServiceId(obj.selectedService)
      ? obj.selectedService
      : null;
    const selectedPackage = isValidPackageTier(obj.selectedPackage)
      ? obj.selectedPackage
      : null;

    if (!selectedService || !selectedPackage) {
      return { ok: false, error: 'Shared link contains an unrecognized service or package.' };
    }

    const currency = isSupportedCurrency(obj.currency)
      ? obj.currency
      : PRICING_CONFIG.currency.default;

    const serviceConfig = PRICING_CONFIG.services[selectedService];
    const cleanAddons: Record<string, number> = {};
    if (obj.selectedAddons && typeof obj.selectedAddons === 'object') {
      for (const [id, val] of Object.entries(obj.selectedAddons as Record<string, unknown>)) {
        const addon = serviceConfig.addons[id];
        if (!addon || typeof val !== 'number' || !Number.isFinite(val) || val <= 0) continue;
        cleanAddons[id] = clampQuantity(val, 1, addon.kind === 'quantity' ? (addon.maxQty ?? 99) : 1);
      }
    }

    const rawOpts =
      obj.serviceOptions && typeof obj.serviceOptions === 'object'
        ? (obj.serviceOptions as Record<string, unknown>)
        : {};

    const cleanCustomItems: CustomLineItem[] | undefined = Array.isArray(obj.customLineItems)
      ? (obj.customLineItems as Array<Record<string, unknown>>)
          .filter((i) => i && typeof i.title === 'string' && i.title.trim())
          .slice(0, 20)
          .map((i, idx) => ({
            id: typeof i.id === 'string' ? i.id : `shared-custom-${idx}`,
            title: String(i.title).slice(0, 100),
            description: typeof i.description === 'string' ? i.description.slice(0, 160) : undefined,
            unitPriceInr:
              typeof i.unitPriceInr === 'number' && Number.isFinite(i.unitPriceInr)
                ? Math.max(0, Math.round(i.unitPriceInr))
                : 0,
            quantity:
              typeof i.quantity === 'number' && Number.isFinite(i.quantity)
                ? clampQuantity(i.quantity, 1, 999)
                : 1,
            billingCycle:
              i.billingCycle === 'monthly' || i.billingCycle === 'annual'
                ? i.billingCycle
                : 'one-time',
          }))
      : undefined;

    const rawDiscount =
      obj.discount && typeof obj.discount === 'object'
        ? (obj.discount as Record<string, unknown>)
        : null;

    const payload: ShareableEstimatePayload = {
      version: STORAGE_VERSION,
      quoteId:
        typeof obj.quoteId === 'string' && obj.quoteId.trim()
          ? obj.quoteId.trim().slice(0, 40)
          : generateQuoteId(),
      createdAt:
        typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
          ? obj.createdAt
          : new Date().toISOString(),
      selectedService,
      selectedPackage,
      selectedAddons: cleanAddons,
      serviceOptions: {
        mobilePlatform:
          rawOpts.mobilePlatform === 'android-only' || rawOpts.mobilePlatform === 'android-ios'
            ? rawOpts.mobilePlatform
            : undefined,
        videoDurationSeconds:
          typeof rawOpts.videoDurationSeconds === 'number'
            ? rawOpts.videoDurationSeconds
            : undefined,
        cloudHostingTier:
          typeof rawOpts.cloudHostingTier === 'string' ? rawOpts.cloudHostingTier : undefined,
      },
      currency,
      projectNotes: typeof obj.projectNotes === 'string' ? obj.projectNotes.slice(0, 500) : undefined,
      deliveryTimeline:
        typeof obj.deliveryTimeline === 'string' ? obj.deliveryTimeline.slice(0, 80) : undefined,
      clientQuotationNotes:
        typeof obj.clientQuotationNotes === 'string'
          ? obj.clientQuotationNotes.slice(0, 500)
          : undefined,
      customLineItems: cleanCustomItems,
      taxEnabled: typeof obj.taxEnabled === 'boolean' ? obj.taxEnabled : undefined,
      taxRate:
        typeof obj.taxRate === 'number' && Number.isFinite(obj.taxRate)
          ? Math.max(0, Math.min(1, obj.taxRate))
          : undefined,
      discount:
        rawDiscount &&
        (rawDiscount.type === 'percentage' || rawDiscount.type === 'fixed') &&
        typeof rawDiscount.value === 'number'
          ? {
              type: rawDiscount.type,
              value: Math.max(0, rawDiscount.value),
              label: typeof rawDiscount.label === 'string' ? rawDiscount.label.slice(0, 60) : undefined,
            }
          : undefined,
    };

    return { ok: true, payload };
  } catch {
    return { ok: false, error: 'Could not open this estimate link. Please check that the full link was copied.' };
  }
}

export function sharePayloadToCalculatorState(
  payload: ShareableEstimatePayload
): CalculatorState {
  return {
    version: STORAGE_VERSION,
    updatedAt: payload.createdAt,
    selectedService: payload.selectedService,
    selectedPackage: payload.selectedPackage,
    selectedAddons: { ...payload.selectedAddons },
    serviceOptions: { ...payload.serviceOptions },
    currency: payload.currency,
    projectNotes: payload.projectNotes ?? '',
    quoteId: payload.quoteId,
  };
}
