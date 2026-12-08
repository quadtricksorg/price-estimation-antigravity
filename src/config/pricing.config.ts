import type {
  CurrencyCode,
  CurrencyDefinition,
  DiscountSetting,
  PackageTier,
  ServiceConfig,
  ServiceId,
} from '../types/pricing';

/**
 * ============================================================================
 * QUADTRICKS CENTRAL PRICING CONFIGURATION
 * ============================================================================
 * STRICT SINGLE SOURCE OF TRUTH:
 * Every package price, add-on price, quantity step rate, recurring expense,
 * currency rate, tax setting, discount preset, delivery estimate, and
 * conditional rule lives ONLY in this file.
 *
 * HOW TO UPDATE PRICES:
 * 1. Package Base Prices:
 *    Edit `PRICING_CONFIG.services.<serviceId>.packages.<tier>.basePriceInr`.
 * 2. Add-On Prices:
 *    Edit `PRICING_CONFIG.services.<serviceId>.addons.<addonId>.priceInr`.
 * 3. Conditional / Package-Included Features:
 *    Edit `includedInPackages` or `conditionalPriceByPackage` on any add-on,
 *    or update `specialConfig.choices` for platform/duration/cloud tiers.
 * 4. Exchange Rates (Offline Manual Rates):
 *    Edit `PRICING_CONFIG.currency.rates.<CODE>.rateFromInr`.
 *    Example: If 1 INR = 0.0118 USD, set `rateFromInr: 0.0118`.
 * 5. Tax & Discounts:
 *    Edit `PRICING_CONFIG.tax` and `PRICING_CONFIG.discounts`.
 *
 * All components, calculators, PDFs, WhatsApp messages, and shareable links
 * read dynamically from PRICING_CONFIG — changing a number here immediately
 * updates the entire application.
 * ============================================================================
 */

export const SERVICE_ORDER: ServiceId[] = [
  'website',
  'web-app',
  'mobile-app',
  'branding',
  'video',
  'cloud',
];

export const PACKAGE_ORDER: PackageTier[] = ['starter', 'standard', 'premium'];

export interface PricingConfigShape {
  version: number;
  currency: {
    default: CurrencyCode;
    supported: CurrencyCode[];
    disclaimer: string;
    rates: Record<CurrencyCode, CurrencyDefinition>;
  };
  tax: {
    defaultEnabled: boolean;
    defaultRate: number;
    label: string;
    presets: Array<{ label: string; rate: number; enabled: boolean }>;
  };
  discounts: {
    defaultDiscount: DiscountSetting;
    maxCustomerPercent: number;
    presets: Array<{ id: string; label: string; setting: DiscountSetting }>;
  };
  services: Record<ServiceId, ServiceConfig>;
}

export const PRICING_CONFIG: PricingConfigShape = {
  version: 1,

  currency: {
    default: 'INR',
    supported: ['INR', 'USD', 'AED'],
    disclaimer:
      'Prices are set in Indian Rupees (INR). USD and AED figures are approximate conversions for convenience.',
    rates: {
      INR: {
        code: 'INR',
        symbol: '₹',
        label: 'Indian Rupee (INR)',
        locale: 'en-IN',
        rateFromInr: 1,
        decimals: 0,
      },
      USD: {
        code: 'USD',
        symbol: '$',
        label: 'US Dollar (USD)',
        locale: 'en-US',
        rateFromInr: 0.0118,
        decimals: 0,
      },
      AED: {
        code: 'AED',
        symbol: 'AED',
        label: 'UAE Dirham (AED)',
        locale: 'en-AE',
        rateFromInr: 0.0434,
        decimals: 0,
      },
    },
  },

  tax: {
    // Default 0% unless tax is enabled in configuration
    defaultEnabled: false,
    defaultRate: 0.18,
    label: 'GST (18%)',
    presets: [
      { label: 'No Tax (0%)', rate: 0, enabled: false },
      { label: 'GST (18%)', rate: 0.18, enabled: true },
    ],
  },

  discounts: {
    defaultDiscount: { type: 'none', value: 0, label: 'None' },
    maxCustomerPercent: 0,
    presets: [
      { id: 'none', label: 'No Discount', setting: { type: 'none', value: 0, label: 'None' } },
      {
        id: 'startup-10',
        label: 'Startup Partner (10%)',
        setting: { type: 'percentage', value: 10, label: 'Startup Partner (10%)' },
      },
      {
        id: 'bundle-15',
        label: 'Multi-Service Bundle (15%)',
        setting: { type: 'percentage', value: 15, label: 'Multi-Service Bundle (15%)' },
      },
      {
        id: 'flat-2000',
        label: 'Flat ₹2,000 Off',
        setting: { type: 'fixed', value: 2000, label: 'Flat ₹2,000 Off' },
      },
    ],
  },

  services: {
    /* ====================================================================== */
    /* A. WEBSITE DEVELOPMENT                                                 */
    /* ====================================================================== */
    website: {
      id: 'website',
      name: 'Website Development',
      shortName: 'Website',
      eyebrow: '01 · Websites',
      iconName: 'LayoutPanelTop',
      summary:
        'Clean, modern websites that look great on phones and computers and help bring in customers.',
      constraintNote:
        'Includes smooth 2D visual effects and animations. Does not include 3D graphics.',
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Website',
          shortName: 'Starter',
          basePriceInr: 5999,
          tagline: 'Simple starter website for new & local businesses',
          description:
            'A neat 1–5 page website with a WhatsApp chat button, Google Maps location, and an enquiry form.',
          deliveryEstimate: '5–7 working days',
          includedFeatures: [
            '1–5 pages',
            'Works on mobile phones, tablets, and computers',
            'Home, About, Services, and Contact sections',
            'Direct WhatsApp chat button',
            'Google Maps location',
            'Simple enquiry form',
            'Google search basics (titles & descriptions)',
            'Fast page loading',
            'No database or member login needed',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Website',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 14999,
          tagline: 'Custom-designed website built to grow your business',
          description:
            'A custom 5–10 page website with photo galleries, email enquiry alerts, smooth motion effects, and optional self-editing.',
          deliveryEstimate: '10–14 working days',
          includedFeatures: [
            '5–10 pages or sections',
            'Custom visual design',
            'Easy-to-use menu and navigation',
            'Contact forms with email alerts',
            'Photo & image galleries',
            'Smooth page scrolling',
            'Subtle motion effects',
            'Google search basics',
            'Fast loading speed',
            'Option to edit your own content (when selected)',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Animated Website',
          shortName: 'Premium',
          basePriceInr: 29999,
          tagline: 'Stand-out brand website with custom visuals & motion',
          description:
            'A complete 10–20 page website with custom artwork, scroll animations, speed testing, and launch help.',
          deliveryEstimate: '2–3 weeks',
          includedFeatures: [
            '10–20 pages or sections',
            'Custom visual style and unique page layouts',
            'Rich animations as visitors scroll',
            'Smooth transitions between pages',
            'Interactive sections and highlights',
            'Custom illustrations & graphics',
            'Fine-tuned for all screen sizes',
            'Speed and quality testing',
            'Full launch support',
          ],
          excludedNote: 'Does not include 3D graphics.',
        },
      },
      addons: {
        'additional-page': {
          id: 'additional-page',
          name: 'Additional page',
          description: 'Extra page or section beyond what is included in your package.',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 1500,
          unitLabel: 'page',
          minQty: 0,
          maxQty: 30,
        },
        'advanced-scroll-animations': {
          id: 'advanced-scroll-animations',
          name: 'Advanced scroll animations',
          description: 'Eye-catching motion effects as visitors scroll down the page (no 3D graphics).',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
          includedInPackages: ['premium'],
        },
        'advanced-contact-form': {
          id: 'advanced-contact-form',
          name: 'Advanced contact form',
          description: 'Multi-step enquiry form with smart questions and checks.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 2500,
        },
        'cms-integration': {
          id: 'cms-integration',
          name: 'Easy content editor (CMS)',
          description: 'Update your own blog posts, photos, and text anytime without coding.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
        },
        'admin-panel': {
          id: 'admin-panel',
          name: 'Admin dashboard',
          description: 'Private control screen to view enquiries, update pages, or manage listings.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 10000,
        },
        'login-user-accounts': {
          id: 'login-user-accounts',
          name: 'Login and user accounts',
          description: 'Let members sign up, log in, and access a private customer area.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
        },
        'payment-gateway': {
          id: 'payment-gateway',
          name: 'Online payments',
          description: 'Accept UPI, cards, and online payments directly on your website.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
        },
        'ecommerce-functionality': {
          id: 'ecommerce-functionality',
          name: 'Online store & shopping cart',
          description: 'Sell products online with a product catalog, shopping cart, and checkout.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 15000,
        },
        'advanced-seo': {
          id: 'advanced-seo',
          name: 'Google ranking boost (Advanced SEO)',
          description: 'Help your website show up higher on Google with search tags, site map, and speed checks.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
        },
        'multilingual-website': {
          id: 'multilingual-website',
          name: 'Multiple languages',
          description: 'Let visitors switch languages (such as English + Malayalam, Hindi, or Arabic).',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
        },
        'whatsapp-api': {
          id: 'whatsapp-api',
          name: 'Automated WhatsApp alerts',
          description: 'Send automatic WhatsApp updates and enquiry alerts to customers.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 3000,
        },
        'third-party-api': {
          id: 'third-party-api',
          name: 'Connect external tools',
          description: 'Link your website with booking calendars, spreadsheets, or email tools.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 3000,
        },
        maintenance: {
          id: 'maintenance',
          name: 'Monthly care & updates',
          description: 'Regular backups, safety checks, uptime watch, and small monthly updates.',
          kind: 'recurring',
          billingCycle: 'monthly',
          priceInr: 1999,
          unitLabel: 'month',
        },
      },
    },

    /* ====================================================================== */
    /* B. WEB APPLICATION DEVELOPMENT                                         */
    /* ====================================================================== */
    'web-app': {
      id: 'web-app',
      name: 'Web Application Development',
      shortName: 'Web App',
      eyebrow: '02 · Web Apps',
      iconName: 'CodeXml',
      summary:
        'Custom online tools, booking portals, and business dashboards built around how your business works.',
      constraintNote:
        'Online data storage and connections listed here are built as part of your finished product.',
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Web Application',
          shortName: 'Starter',
          basePriceInr: 24999,
          tagline: 'Focused first version to launch your online tool quickly',
          description:
            'Member login, simple dashboard, add/edit/remove records, saved data, and help going live.',
          deliveryEstimate: '2–3 weeks',
          includedFeatures: [
            'Basic sign-up & login',
            'Simple main dashboard',
            'Online data storage for your project',
            'Add, view, edit, and remove records',
            'Works on phones and computers',
            'Connect with 1 external service',
            'Help putting your app live online',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Web Application',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 49999,
          tagline: 'Full business portal with team roles, admin tools & search',
          description:
            'Custom dashboard, staff & customer roles, search & filters, email alerts, and admin controls.',
          deliveryEstimate: '4–6 weeks',
          includedFeatures: [
            'Custom-designed dashboard',
            'User sign-up & login',
            'Organized data storage',
            'Admin control panel',
            'Different access levels for staff & users',
            'Connections to external tools',
            'Automatic email alerts',
            'Detailed input forms',
            'Search and filter lists',
            'Live launch setup',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Web Application',
          shortName: 'Premium',
          basePriceInr: 99999,
          tagline: 'Complete large-scale system with payments, reports & high security',
          description:
            'Built for complex business workflows, multiple user roles, online payments, detailed reports, and strong protection.',
          deliveryEstimate: '6–10 weeks',
          includedFeatures: [
            'Built for large, growing usage',
            'Multiple user & team roles',
            'Full admin control dashboard',
            'Custom multi-step business workflows',
            'Multiple external service connections',
            'Online payment support',
            'Detailed business reports',
            'In-app & email notifications',
            'Extra security protection',
            'High-capacity data storage',
            'Full launch & setup support',
          ],
        },
      },
      addons: {
        'additional-user-role': {
          id: 'additional-user-role',
          name: 'Additional user role',
          description: 'Extra dashboard screen and permissions for another user type (e.g., manager or partner).',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 3000,
          unitLabel: 'role',
          minQty: 0,
          maxQty: 15,
        },
        'advanced-dashboard': {
          id: 'advanced-dashboard',
          name: 'Advanced dashboard',
          description: 'Visual summary cards, recent activity feeds, and easy-to-read charts.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
          includedInPackages: ['premium'],
        },
        'advanced-reporting': {
          id: 'advanced-reporting',
          name: 'Advanced reporting',
          description: 'Downloadable Excel/PDF reports and scheduled summaries.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
          includedInPackages: ['premium'],
        },
        'payment-gateway': {
          id: 'payment-gateway',
          name: 'Online payments',
          description: 'Online checkout, automatic payment confirmation, and receipts.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
          includedInPackages: ['premium'],
        },
        'additional-api': {
          id: 'additional-api',
          name: 'Extra tool connection',
          description: 'Connect another outside service (such as shipping, billing, or SMS alerts).',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 3000,
          unitLabel: 'connection',
          minQty: 0,
          maxQty: 15,
        },
        'realtime-notifications': {
          id: 'realtime-notifications',
          name: 'Live notifications',
          description: 'Instant on-screen alerts and live status updates.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
          includedInPackages: ['premium'],
        },
        'advanced-search-filters': {
          id: 'advanced-search-filters',
          name: 'Advanced search and filters',
          description: 'Quick search bar with multiple filters and sorting options.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 4000,
          includedInPackages: ['standard', 'premium'],
        },
        'file-upload-management': {
          id: 'file-upload-management',
          name: 'File & photo uploads',
          description: 'Let users upload documents or photos safely with previews.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 4000,
        },
        'subscription-management': {
          id: 'subscription-management',
          name: 'Subscription plans & billing',
          description: 'Monthly/yearly plans, renewals, upgrades, and cancellations.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 10000,
        },
        'advanced-security': {
          id: 'advanced-security',
          name: 'Extra security protection',
          description: 'Activity logs, extra login verification, and stronger safety checks.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
          includedInPackages: ['premium'],
        },
      },
    },

    /* ====================================================================== */
    /* C. MOBILE APPLICATION DEVELOPMENT                                      */
    /* ====================================================================== */
    'mobile-app': {
      id: 'mobile-app',
      name: 'Mobile Application Development',
      shortName: 'Mobile App',
      eyebrow: '03 · Mobile Apps',
      iconName: 'Smartphone',
      summary:
        'Easy-to-use Android and iPhone apps designed and built from idea to Play Store & App Store launch.',
      specialConfig: {
        kind: 'mobile-platform',
        label: 'Which phones should the app support?',
        helperText:
          'Starter covers Android phones. Adding iPhone to Starter has an extra cost; Standard & Premium include both Android and iPhone.',
        choices: [
          {
            id: 'android-only',
            label: 'Android Only',
            description: 'Built for Android phones (Google Play Store).',
            billingCycle: 'one-time',
            defaultPriceInr: 0,
            priceByPackage: {
              starter: 0,
              standard: 0,
              premium: 0,
            },
          },
          {
            id: 'android-ios',
            label: 'Android + iPhone (iOS)',
            description: 'Works on both Android and iPhone (Play Store & Apple App Store).',
            billingCycle: 'one-time',
            defaultPriceInr: 25000,
            priceByPackage: {
              starter: 25000,
              standard: 0,
              premium: 0,
            },
            includedInPackages: ['standard', 'premium'],
          },
        ],
      },
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Mobile App',
          shortName: 'Starter',
          basePriceInr: 49999,
          tagline: 'Focused Android app to launch your idea quickly',
          description:
            'Clean Android mobile app with login, core screens, saved data, and store publishing support.',
          deliveryEstimate: '4–5 weeks',
          defaultPlatform: 'android-only',
          includedFeatures: [
            'Android mobile app',
            'Clean, easy-to-use screen design',
            'User login & sign-up',
            'Online data connection',
            'Saved app data',
            'Main app features',
            'Publishing support',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Mobile App',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 99999,
          tagline: 'Android & iPhone app with alerts and admin panel',
          description:
            'Custom design for Android and iPhone, phone notifications, multiple screens, and a basic web control panel.',
          deliveryEstimate: '6–9 weeks',
          defaultPlatform: 'android-ios',
          includedFeatures: [
            'Works on both Android and iPhone',
            'Custom screen & button design',
            'User sign-up & login',
            'Connected to online data',
            'Phone push notifications',
            'Saved cloud data',
            'Multiple app screens',
            'Basic web admin panel',
            'App store publishing help',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Mobile App',
          shortName: 'Premium',
          basePriceInr: 199999,
          tagline: 'Complete Android & iPhone app with full launch care',
          description:
            'Polished design, extra security, complex features, full admin dashboard, and complete store submission help.',
          deliveryEstimate: '10–14 weeks',
          defaultPlatform: 'android-ios',
          includedFeatures: [
            'Works on both Android and iPhone',
            'Premium custom app design',
            'Extra-secure user login',
            'Complex external connections',
            'High-capacity data storage',
            'Phone push notifications',
            'Full web admin dashboard',
            'Advanced custom features',
            'Smooth speed optimization',
            'Play Store & App Store launch help',
          ],
        },
      },
      addons: {
        'push-notifications': {
          id: 'push-notifications',
          name: 'Push notifications',
          description: 'Send helpful reminders, offers, and updates right to users’ phones.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 4000,
          includedInPackages: ['standard', 'premium'],
        },
        'payment-gateway': {
          id: 'payment-gateway',
          name: 'Online payments',
          description: 'Accept UPI, cards, and wallets inside your mobile app.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 6000,
        },
        'location-maps': {
          id: 'location-maps',
          name: 'Location and maps',
          description: 'Interactive maps, live location tracking, and address search.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
        },
        'chat-functionality': {
          id: 'chat-functionality',
          name: 'In-app chat',
          description: '1-on-1 messaging between users with read status and photo sharing.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 12000,
        },
        'offline-functionality': {
          id: 'offline-functionality',
          name: 'Works without internet',
          description: 'Saves key info on the phone and syncs automatically when internet returns.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 8000,
        },
        'social-login': {
          id: 'social-login',
          name: 'Google & Apple login',
          description: 'Quick one-tap sign-in using Google or Apple accounts.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 3000,
        },
        'advanced-analytics': {
          id: 'advanced-analytics',
          name: 'Usage & growth insights',
          description: 'See which screens people visit most and how often they return.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 5000,
        },
        'additional-platform': {
          id: 'additional-platform',
          name: 'Extra screen size / web portal',
          description:
            'Add Tablet / iPad layouts or a matching web portal.',
          kind: 'conditional',
          billingCycle: 'one-time',
          priceInr: 15000,
          conditionalPriceByPackage: {
            starter: 15000,
            standard: 18000,
            premium: 22000,
          },
          conditionalNote:
            'Price depends on package (Starter ₹15,000 / Standard ₹18,000 / Premium ₹22,000).',
        },
      },
    },

    /* ====================================================================== */
    /* D. LOGO DESIGN & BRAND IDENTITY                                        */
    /* ====================================================================== */
    branding: {
      id: 'branding',
      name: 'Logo Design & Brand Identity',
      shortName: 'Branding',
      eyebrow: '04 · Logo & Branding',
      iconName: 'Palette',
      summary:
        'Memorable logos, brand colours, fonts, and design kits that help your business stand out.',
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Logo Package',
          shortName: 'Starter',
          basePriceInr: 4999,
          tagline: 'Clean, memorable logo for new businesses',
          description:
            'Focused logo design with 2 starting ideas, 2 rounds of changes, and ready-to-use image files.',
          deliveryEstimate: '4–5 working days',
          includedFeatures: [
            'Basic logo design',
            '2 starting logo ideas',
            '2 rounds of changes',
            'PNG and JPG image files',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Brand Identity',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 9999,
          tagline: 'Custom logo with matching colours, fonts & style guide',
          description:
            'Custom logo craft across 3 ideas, matching colours & fonts, printable/scalable files, and a simple brand guide.',
          deliveryEstimate: '7–10 working days',
          includedFeatures: [
            'Custom logo',
            '3 starting logo ideas',
            'Brand colour palette',
            'Matching font selection',
            '4 rounds of changes',
            'SVG, PNG, and JPG image files',
            'Basic brand style guide',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Brand System',
          shortName: 'Premium',
          basePriceInr: 19999,
          tagline: 'Complete brand look & launch-ready business designs',
          description:
            'Complete visual identity including logo variations, colour & font system, brand book, social kit, and visiting cards.',
          deliveryEstimate: '2 weeks',
          includedFeatures: [
            'Complete brand identity',
            'Multiple logo variations',
            'Brand colour system',
            'Typography & font system',
            'Brand style guidelines',
            'Social media branding designs',
            'Business card design',
            'Complete set of ready-to-use files',
          ],
        },
      },
      addons: {
        'business-card': {
          id: 'business-card',
          name: 'Business card design',
          description: 'Print-ready front & back visiting card layout.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 1500,
          includedInPackages: ['premium'],
        },
        letterhead: {
          id: 'letterhead',
          name: 'Letterhead design',
          description: 'Official A4 company letterhead ready in Word and PDF formats.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 1500,
        },
        'social-media-kit': {
          id: 'social-media-kit',
          name: 'Social media kit',
          description: 'Profile photos, cover banners, and reusable post templates.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 3000,
          includedInPackages: ['premium'],
        },
        'brand-guideline-doc': {
          id: 'brand-guideline-doc',
          name: 'Brand guideline book',
          description: 'Easy PDF handbook showing how to use your logo, colours, and fonts.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 4000,
          includedInPackages: ['premium'],
        },
      },
    },

    /* ====================================================================== */
    /* E. ANIMATION & PROMOTIONAL VIDEOS                                      */
    /* ====================================================================== */
    video: {
      id: 'video',
      name: 'Animation & Promotional Videos',
      shortName: 'Video & Motion',
      eyebrow: '05 · Promo Videos',
      iconName: 'Clapperboard',
      summary:
        'Crisp animated promos and product explainer videos made to grab attention and explain what you offer.',
      specialConfig: {
        kind: 'video-duration',
        label: 'How long should the video be?',
        helperText:
          'Starter includes up to 30 seconds, Standard up to 60 seconds, and Premium up to 90 seconds. Extra time is ₹3,000 per 30 seconds.',
        choices: [
          {
            id: '30',
            label: '30 seconds',
            description: 'Short teaser or social ad clip',
            billingCycle: 'one-time',
            defaultPriceInr: 0,
            priceByPackage: { starter: 0, standard: 0, premium: 0 },
          },
          {
            id: '60',
            label: '60 seconds',
            description: 'Standard product or service showcase',
            billingCycle: 'one-time',
            defaultPriceInr: 3000,
            priceByPackage: { starter: 3000, standard: 0, premium: 0 },
            includedInPackages: ['standard', 'premium'],
          },
          {
            id: '90',
            label: '90 seconds',
            description: 'Detailed walkthrough & story',
            billingCycle: 'one-time',
            defaultPriceInr: 6000,
            priceByPackage: { starter: 6000, standard: 3000, premium: 0 },
            includedInPackages: ['premium'],
          },
          {
            id: '120',
            label: '120 seconds',
            description: 'Extended explainer / demo video',
            billingCycle: 'one-time',
            defaultPriceInr: 9000,
            priceByPackage: { starter: 9000, standard: 6000, premium: 3000 },
          },
          {
            id: '150',
            label: '150 seconds',
            description: 'Full feature launch presentation',
            billingCycle: 'one-time',
            defaultPriceInr: 12000,
            priceByPackage: { starter: 12000, standard: 9000, premium: 6000 },
          },
        ],
      },
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Promo Video',
          shortName: 'Starter',
          basePriceInr: 7999,
          tagline: 'Sharp 30-second animated announcement',
          description:
            'Simple motion graphics, clean animated text, and standard HD video file up to 30 seconds.',
          deliveryEstimate: '5–7 working days',
          includedDurationSeconds: 30,
          includedFeatures: [
            'Basic promotional video (up to 30s)',
            'Simple motion graphics',
            'Basic text animation',
            'Standard HD video file',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Motion Video',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 19999,
          tagline: 'Custom product showcase with music & smooth transitions',
          description:
            'Custom motion graphics up to 60 seconds with animated text, background music, and multiple video formats.',
          deliveryEstimate: '10–14 working days',
          includedDurationSeconds: 60,
          includedFeatures: [
            'Custom motion graphics (up to 60s)',
            'Animated text & titles',
            'Product/service promotional video',
            'Background music',
            'Smooth scene transitions',
            'Multiple video formats',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Brand Film',
          shortName: 'Premium',
          basePriceInr: 39999,
          tagline: 'Custom visual storytelling & ready-to-post social versions',
          description:
            'Advanced promotional production up to 90 seconds with custom animation sequences and sizes for Reels, YouTube, and posts.',
          deliveryEstimate: '2–3 weeks',
          includedDurationSeconds: 90,
          includedFeatures: [
            'Advanced promotional video (up to 90s)',
            'Custom animation sequences',
            'Advanced motion graphics',
            'Professional visual storytelling',
            'Widescreen & vertical video sizes',
            'Ready-to-post social media cuts',
            'Premium editing',
          ],
        },
      },
      addons: {
        'additional-30s': {
          id: 'additional-30s',
          name: 'Additional 30 seconds',
          description: 'Add extra video length beyond your chosen duration.',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 3000,
          unitLabel: '30s block',
          minQty: 0,
          maxQty: 10,
        },
        'voice-over': {
          id: 'voice-over',
          name: 'Voice-over',
          description: 'Clear studio-recorded English narration timed to your video.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 2500,
        },
        'additional-aspect-ratio': {
          id: 'additional-aspect-ratio',
          name: 'Extra video size (Reels / Square)',
          description: 'Extra cut sized for Instagram Reels/Shorts (vertical), Square posts, or Widescreen.',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 1500,
          unitLabel: 'format',
          minQty: 0,
          maxQty: 4,
          includedInPackages: ['premium'],
        },
        subtitles: {
          id: 'subtitles',
          name: 'Subtitles',
          description: 'On-screen captions so viewers can follow even with sound muted.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 1000,
        },
      },
    },

    /* ====================================================================== */
    /* F. CLOUD SERVICES & SOLUTIONS                                          */
    /* ====================================================================== */
    cloud: {
      id: 'cloud',
      name: 'Cloud Services & Solutions',
      shortName: 'Hosting & Cloud',
      eyebrow: '06 · Hosting & Setup',
      iconName: 'Cloud',
      summary:
        'Reliable website hosting, domain setup, security lock, and automatic backups — with clear setup vs monthly costs.',
      constraintNote:
        'One-time setup fees are kept completely separate from any monthly hosting or care plan.',
      specialConfig: {
        kind: 'cloud-recurring',
        label: 'Monthly Hosting & Care Plan (Optional)',
        helperText:
          'Any monthly hosting cost is shown separately from your one-time setup price.',
        choices: [
          {
            id: 'direct-provider',
            label: 'Pay Your Own Hosting Directly (₹0/mo to QuadTricks)',
            description:
              'We set everything up on your own hosting account so you pay your provider directly.',
            billingCycle: 'monthly',
            defaultPriceInr: 0,
          },
          {
            id: 'managed-starter',
            label: 'Managed Starter Hosting',
            description: 'Includes server hosting, security certificate renewals, and monthly updates.',
            billingCycle: 'monthly',
            defaultPriceInr: 1499,
          },
          {
            id: 'managed-production',
            label: 'Managed Business Hosting',
            description: 'Managed app & data hosting, daily backup checks, and uptime alerts.',
            billingCycle: 'monthly',
            defaultPriceInr: 3999,
          },
          {
            id: 'managed-scale',
            label: 'Managed High-Traffic Hosting',
            description: 'High-capacity setup, automatic updates, and priority support if anything goes wrong.',
            billingCycle: 'monthly',
            defaultPriceInr: 7999,
          },
        ],
      },
      packages: {
        starter: {
          id: 'starter',
          name: 'Starter Cloud Setup',
          shortName: 'Starter',
          basePriceInr: 4999,
          tagline: 'Get your domain, security lock, and website live',
          description:
            'Domain name setup, HTTPS security lock, basic hosting setup, and publishing your site online.',
          deliveryEstimate: '2–3 working days',
          includedFeatures: [
            'Basic hosting setup',
            'Domain name connection',
            'HTTPS security lock',
            'Initial live launch',
          ],
        },
        standard: {
          id: 'standard',
          name: 'Standard Cloud Infrastructure',
          shortName: 'Standard',
          badge: 'MOST POPULAR',
          isPopular: true,
          basePriceInr: 9999,
          tagline: 'Full server, data storage, backups & security setup',
          description:
            'Cloud server setup, app & database launch, backup routines, and essential security.',
          deliveryEstimate: '4–6 working days',
          includedFeatures: [
            'Cloud server setup',
            'Application live launch',
            'Database setup',
            'Backup setup',
            'Basic security setup',
            'Speed optimization',
          ],
        },
        premium: {
          id: 'premium',
          name: 'Premium Scalable Cloud',
          shortName: 'Premium',
          basePriceInr: 19999,
          tagline: 'High-capacity hosting, automatic updates & 24/7 monitoring',
          description:
            'High-capacity cloud setup, automatic publishing when changes are made, uptime monitoring, and scheduled backups.',
          deliveryEstimate: '1–2 weeks',
          includedFeatures: [
            'High-capacity cloud setup',
            'Handles growing visitor traffic',
            'Automatic update publishing',
            '24/7 uptime monitoring',
            'Automated backups',
            'Extra security protection',
            'Full live launch',
          ],
        },
      },
      addons: {
        'advanced-monitoring': {
          id: 'advanced-monitoring',
          name: '24/7 uptime alerts & health checks',
          description: 'Instant alerts if your site ever slows down or goes offline.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 4000,
          includedInPackages: ['premium'],
        },
        'automated-backup': {
          id: 'automated-backup',
          name: 'Automatic daily backups',
          description: 'Scheduled backups with regular restore checks for peace of mind.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 3000,
          includedInPackages: ['premium'],
        },
        'cicd-pipeline': {
          id: 'cicd-pipeline',
          name: 'Automatic update publishing',
          description: 'Send new updates live smoothly without taking your site offline.',
          kind: 'fixed',
          billingCycle: 'one-time',
          priceInr: 6000,
          includedInPackages: ['premium'],
        },
        'additional-server': {
          id: 'additional-server',
          name: 'Extra server setup',
          description: 'Set up and secure an extra test or backup server.',
          kind: 'quantity',
          billingCycle: 'one-time',
          priceInr: 5000,
          unitLabel: 'server',
          minQty: 0,
          maxQty: 10,
        },
      },
    },
  },
};
