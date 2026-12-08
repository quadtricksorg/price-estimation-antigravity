# QuadTricks Estimate — Static Project Price Calculator PWA

**Tagline:** *"Your Idea. Your Features. Your Estimate."*

A completely static, client-side Progressive Web Application (PWA) built for [QuadTricks](https://quadtricks.in/) with React, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`, and client-side `jsPDF` generation.

- **Zero backend / zero database / zero external APIs:** Runs 100% in the browser and persists all state in `localStorage`.
- **Single unified calculator:** One customer-perspective 4-step calculator (`/calculator`) plus shareable estimate pages (`/quote?e=...`).
- **Offline-first PWA:** Installs on desktop & mobile and works offline after first load.

---

## Project Structure

```text
public/
  404.html                    # Static SPA redirect fallback (GitHub Pages)
  _redirects                  # Static SPA redirect rule (Netlify / Cloudflare Pages)
  favicon.webp
  quadtricks-emblem.webp
  icons/                      # PWA icons (192, 512, maskable-512, apple-touch-icon)
src/
  config/
    company.config.ts         # Single source of truth for brand, WhatsApp, terms, URLs
    pricing.config.ts         # Single source of truth for all 6 services, 18 packages, add-ons, currencies & rules
  context/
    CalculatorContext.tsx     # Centralized state, auto-save debouncing, restore & clear controls
  hooks/
    useCalculator.ts
    useLocalStorage.ts
    useOnlineStatus.ts
    usePwaInstall.ts
  pages/
    Home.tsx                  # Brand landing page with services, packages, and contact
    Calculator.tsx            # 4-step interactive project price calculator
    Quote.tsx                 # Client-side decoded shareable estimate view
    NotFound.tsx
  components/
    calculator/AddonSelector.tsx
    layout/AppShell.tsx, Navbar.tsx, Footer.tsx, PwaStatusBar.tsx
    mobile/StickyMobileBar.tsx
    pricing/ServiceGrid.tsx, PackageSelector.tsx
    quotation/EstimateSummaryCard.tsx, EstimateActions.tsx
    shared/BackupRestoreModal.tsx, CurrencySwitcher.tsx, Modal.tsx, ServiceIcon.tsx
  utils/
    pricingCalculator.ts      # Pure INR calculation engine (one-time vs recurring separation)
    currencyFormatter.ts      # Intl.NumberFormat & offline manual FX conversion
    storage.ts                # Versioned localStorage read/write, sanitization & corruption recovery
    quoteGenerator.ts         # Client-side A4 PDF quotation generator (jsPDF + jspdf-autotable)
    whatsappUtils.ts          # Dynamic wa.me brief generator & clipboard fallback
    shareUtils.ts             # Sanitized share link encoder/decoder
```

---

## Running Locally

```bash
npm install
npm run dev        # Start local Vite dev server
npm test           # Run Vitest unit & UI integration tests
npm run build      # Typecheck + build static PWA bundle into dist/
npm run preview    # Preview the built production PWA locally
```

---

## Updating Prices, Company Info & WhatsApp Number

- **Update Prices / Add-ons / Exchange Rates / Tax / Discounts:**
  Edit only `src/config/pricing.config.ts`. All UI cards, calculators, WhatsApp briefs, shareable URLs, and PDFs read dynamically from `PRICING_CONFIG`.
- **Update Company Details & Terms:**
  Edit `src/config/company.config.ts` (`companyName`, `email`, `websiteUrl`, `studio`, `quotation.termsAndConditions`).
- **Update WhatsApp Number:**
  Edit `COMPANY_CONFIG.whatsapp.e164Digits` (e.g., `'918590553179'`) and `COMPANY_CONFIG.whatsapp.display` (e.g., `'+91 85905 53179'`) in `src/config/company.config.ts`.

---

## Static Hosting Deployment

Build the production static output with:

```bash
npm run build
```

Deploy the resulting `dist/` directory to any static host:
- **Vercel:** Included `vercel.json` handles SPA rewrites.
- **Netlify / Cloudflare Pages:** Included `public/_redirects` handles SPA rewrites.
- **GitHub Pages:** Included `public/404.html` + `index.html` restoration script handles deep-linked routes cleanly.
