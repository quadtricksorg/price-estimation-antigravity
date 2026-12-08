import React from 'react';
import { Check, Clock, Sparkles } from 'lucide-react';
import { PACKAGE_ORDER, PRICING_CONFIG } from '../../config/pricing.config';
import type { CurrencyCode, PackageTier, ServiceId } from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';

interface PackageSelectorProps {
  serviceId: ServiceId;
  selectedPackage: PackageTier;
  currency: CurrencyCode;
  onSelectPackage: (tier: PackageTier) => void;
}

export const PackageSelector: React.FC<PackageSelectorProps> = ({
  serviceId,
  selectedPackage,
  currency,
  onSelectPackage,
}) => {
  const service = PRICING_CONFIG.services[serviceId];

  return (
    <div className="space-y-4">
      {service.constraintNote && (
        <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <span className="font-mono text-[10px] uppercase tracking-widest text-primary">Note · </span>
          {service.constraintNote}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {PACKAGE_ORDER.map((tier) => {
          const pkg = service.packages[tier];
          const isSelected = selectedPackage === tier;
          const isPopular = Boolean(pkg.isPopular);

          return (
            <div
              key={tier}
              className={`qt-card flex flex-col justify-between p-5 transition-all ${
                isSelected
                  ? '!border-primary ring-2 ring-primary/40 !bg-primary/[0.08]'
                  : isPopular
                    ? 'border-primary/45 bg-background/90'
                    : ''
              }`}
            >
              <div>
                <div className="flex min-h-[28px] items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                    {pkg.shortName}
                  </span>
                  {pkg.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary ring-1 ring-primary/40">
                      <Sparkles className="size-3" />
                      {pkg.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-foreground">
                  {pkg.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {pkg.tagline}
                </p>

                <div className="mt-4 flex flex-wrap items-baseline gap-2 border-y border-border/80 py-3.5">
                  <span className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                    {formatCurrency(pkg.basePriceInr, currency)}
                  </span>
                  {currency !== 'INR' && (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      ({formatCurrency(pkg.basePriceInr, 'INR')})
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                  <Clock className="size-3.5 text-primary" />
                  <span>Estimated time: {pkg.deliveryEstimate}</span>
                </div>

                <ul className="mt-4 space-y-2 text-sm text-foreground/90">
                  {pkg.includedFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-[13px] leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>

                {pkg.excludedNote && (
                  <p className="mt-3 rounded-xl border border-border bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
                    {pkg.excludedNote}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectPackage(tier)}
                aria-pressed={isSelected}
                className={`mt-6 w-full ${isSelected ? 'btn-glow' : 'btn-glass hover:!border-primary/60'}`}
              >
                {isSelected ? (
                  <>
                    <Check className="size-4" />
                    Selected Package
                  </>
                ) : (
                  `Choose ${pkg.shortName}`
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
