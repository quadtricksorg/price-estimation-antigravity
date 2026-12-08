/**
 * ============================================================================
 * QUADTRICKS COMPANY CONFIGURATION
 * ============================================================================
 * Update all brand identity, contact channels, WhatsApp number, studio details,
 * quotation validity, and legal terms in this single file.
 *
 * How to update the WhatsApp number:
 * 1. Change `whatsapp.e164Digits` (digits only, with country code, no "+" or spaces).
 * 2. Change `whatsapp.display` (formatted number shown in UI, PDFs, and footer).
 * 3. Save — all WhatsApp share buttons, wa.me URLs, PDF footers, and headers
 *    automatically reflect the updated number.
 * ============================================================================
 */

export const COMPANY_CONFIG = {
  companyName: 'QuadTricks',
  legalName: 'QuadTricks Digital Solutions',
  appName: 'QuadTricks Estimate',
  shortAppName: 'QT Estimate',
  tagline: 'Your Idea. Your Features. Your Estimate.',
  heroHeadline: "Let's calculate your next big idea.",
  heroSubheadline:
    'Pick a service, choose the features you need, and see your project estimate right away.',

  websiteUrl: 'https://quadtricks.in/',
  appUrl: 'https://estimate.quadtricks.in/',
  email: 'info.quadtricks@gmail.com',

  whatsapp: {
    /** Digits-only international format used for https://wa.me/<digits> */
    e164Digits: '918590553179',
    /** Human-readable format displayed in UI & PDF quotations */
    display: '+91 85905 53179',
    /** Direct WhatsApp URL base */
    waMeBaseUrl: 'https://wa.me/918590553179',
  },

  secondaryPhone: {
    display: '+91 95627 70735',
    waMeUrl: 'https://wa.me/919562770735',
  },

  studio: {
    city: 'Kochi, India',
    serviceRegions: 'Serving India, Middle East and Worldwide.',
    fullAddress: 'Kochi, Kerala, India · Serving India, GCC & Worldwide',
  },

  branding: {
    emblemWebpPath: '/quadtricks-emblem.webp',
    emblemPngPath: '/icons/icon-192.png',
    faviconPath: '/favicon.webp',
    accentHex: '#E0242F',
    accentGlowHex: '#FF6A00',
    darkSurfaceHex: '#090A10',
  },

  social: [
    {
      label: 'Official Website',
      url: 'https://quadtricks.in/',
    },
    {
      label: 'WhatsApp',
      url: 'https://wa.me/918590553179',
    },
    {
      label: 'Email',
      url: 'mailto:info.quadtricks@gmail.com',
    },
  ],

  quotation: {
    idPrefix: 'QT-EST',
    validityDays: 14,
    validityLabel: '14 calendar days from issue date',
    termsAndConditions: [
      'This is an initial project estimate created with QuadTricks Estimate. Final details are confirmed after a quick discussion with our team.',
      'All base prices are in Indian Rupees (INR). USD and AED figures are approximate conversions for convenience.',
      'Monthly hosting, domain renewals, app store accounts, and paid outside services are billed separately from one-time project fees unless noted.',
      'Standard payment plan: 40% to start, 30% after design approval, and 30% when your project is ready to go live.',
      'Includes 12 months of free bug-fix support on the agreed features. New additions requested later are priced separately.',
      'Generated estimates remain valid for 14 days from the issue date.',
    ],
  },
} as const;

export type CompanyConfig = typeof COMPANY_CONFIG;
