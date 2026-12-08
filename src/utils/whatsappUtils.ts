import { COMPANY_CONFIG } from '../config/company.config';
import type { CalculatedEstimate, CurrencyCode } from '../types/pricing';
import { formatCurrency } from './currencyFormatter';

export interface BuildWhatsAppMessageInput {
  estimate: CalculatedEstimate;
  quoteId: string;
  customerName?: string;
  projectTitle?: string;
  projectNotes?: string;
  shareUrl?: string;
  mode?: 'customer' | 'internal-to-client';
}

export function buildWhatsAppMessage(input: BuildWhatsAppMessageInput): string {
  const { estimate, quoteId, customerName, projectTitle, projectNotes, shareUrl, mode } = input;
  const currency: CurrencyCode = estimate.currency;

  const lines: string[] = [];

  if (mode === 'internal-to-client') {
    lines.push(
      `Hello${customerName?.trim() ? ` ${customerName.trim()}` : ''},`,
      '',
      `Here is your project estimate from *${COMPANY_CONFIG.companyName}* (${quoteId}):`
    );
  } else {
    lines.push(
      `Hello ${COMPANY_CONFIG.companyName}!`,
      '',
      "I'm interested in your services and generated a project estimate via QuadTricks Estimate.",
      ''
    );
    if (customerName?.trim()) {
      lines.push(`Client: ${customerName.trim()}`);
    }
  }

  if (projectTitle?.trim()) {
    lines.push(`Project: ${projectTitle.trim()}`);
  }

  lines.push(
    `Estimate ID: ${quoteId}`,
    `Service: ${estimate.serviceName}`,
    `Package: ${estimate.packageName}`,
    `Estimated Time: ${estimate.deliveryTimeline}`,
    ''
  );

  const selectedItems = [
    ...estimate.optionLines.filter((item) => item.totalInr > 0 || item.isIncluded),
    ...estimate.addonLines,
    ...estimate.customLineItems,
  ];

  if (selectedItems.length > 0) {
    lines.push('Selected Extra Features:');
    for (const item of selectedItems) {
      const qtyPart = item.quantity > 1 ? ` (x${item.quantity})` : '';
      const pricePart = item.isIncluded
        ? 'Included'
        : formatCurrency(item.totalInr, currency);
      lines.push(`- ${item.label}${qtyPart}: ${pricePart}`);
    }
    lines.push('');
  }

  if (estimate.includedAddonLines.length > 0) {
    lines.push(
      `Already Included: ${estimate.includedAddonLines.map((i) => i.label).join(', ')}`,
      ''
    );
  }

  const additionalOneTimeInr =
    estimate.oneTimeSubtotalInr - estimate.basePackagePriceInr;

  lines.push(`Base Package: ${formatCurrency(estimate.basePackagePriceInr, currency)}`);
  if (additionalOneTimeInr > 0) {
    lines.push(`Extra Features: ${formatCurrency(additionalOneTimeInr, currency)}`);
  }
  if (estimate.discountAmountInr > 0) {
    lines.push(
      `Discount (${estimate.discountLabel}): -${formatCurrency(estimate.discountAmountInr, currency)}`
    );
  }
  if (estimate.taxEnabled && estimate.taxAmountInr > 0) {
    lines.push(`${estimate.taxLabel}: ${formatCurrency(estimate.taxAmountInr, currency)}`);
  }

  lines.push(`*Estimated One-Time Total: ${formatCurrency(estimate.finalOneTimeTotalInr, currency)}*`);

  if (estimate.monthlyRecurringTotalInr > 0) {
    lines.push(
      `Monthly Cost (Separate): ${formatCurrency(estimate.monthlyRecurringTotalInr, currency)}/month`
    );
    for (const r of estimate.monthlyRecurringLines) {
      lines.push(`  • ${r.label}: ${formatCurrency(r.totalInr, currency)}/mo`);
    }
  }

  if (estimate.annualRecurringTotalInr > 0) {
    lines.push(
      `Yearly Cost (Separate): ${formatCurrency(estimate.annualRecurringTotalInr, currency)}/year`
    );
  }

  lines.push(`Currency: ${currency}`);
  if (currency !== 'INR') {
    lines.push(`(Amount in INR: ${formatCurrency(estimate.finalOneTimeTotalInr, 'INR')})`);
  }

  if (projectNotes?.trim()) {
    lines.push('', `Project Notes: ${projectNotes.trim()}`);
  }

  if (shareUrl && shareUrl.length <= 1900) {
    lines.push('', `View Estimate Link: ${shareUrl}`);
  }

  lines.push(
    '',
    mode === 'internal-to-client'
      ? `Reply here or reach us at ${COMPANY_CONFIG.whatsapp.display} to finalize scope.`
      : 'Please contact me to discuss this project further.',
    '',
    'Thank you!'
  );

  return lines.join('\n');
}

/**
 * Generates a wa.me URL targeting QuadTricks official WhatsApp (`+91 85905 53179`)
 * or a sanitized recipient number in Internal Mode.
 */
export function buildWhatsAppUrl(message: string, targetPhoneDigits?: string): string {
  const cleanDigits = targetPhoneDigits
    ? targetPhoneDigits.replace(/\D/g, '')
    : COMPANY_CONFIG.whatsapp.e164Digits;
  const recipient =
    cleanDigits.length >= 10 ? cleanDigits : COMPANY_CONFIG.whatsapp.e164Digits;
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    if (typeof document !== 'undefined') {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(el);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}
