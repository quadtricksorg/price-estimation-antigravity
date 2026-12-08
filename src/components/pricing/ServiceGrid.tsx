import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PRICING_CONFIG, SERVICE_ORDER } from '../../config/pricing.config';
import type { CurrencyCode, ServiceId } from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';
import { ServiceIcon } from '../shared/ServiceIcon';

interface ServiceGridProps {
  selectedService?: ServiceId;
  currency: CurrencyCode;
  onSelectService: (serviceId: ServiceId) => void;
  actionLabel?: string;
}

export const ServiceGrid: React.FC<ServiceGridProps> = ({
  selectedService,
  currency,
  onSelectService,
  actionLabel = 'Select service',
}) => {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
      {SERVICE_ORDER.map((id) => {
        const svc = PRICING_CONFIG.services[id];
        const isSelected = selectedService === id;
        const startingInr = svc.packages.starter.basePriceInr;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectService(id)}
            aria-pressed={isSelected}
            className={`qt-card group flex min-h-[210px] w-full flex-col justify-between p-5 text-left cursor-pointer ${
              isSelected
                ? '!border-primary/80 !bg-primary/[0.09] ring-1 ring-primary/40'
                : 'hover:!border-primary/50'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-primary/[0.08] blur-2xl transition-opacity duration-300 group-hover:bg-primary/[0.18]"
            />

            <div className="relative flex w-full items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {svc.eyebrow}
                </p>
                <p className="mt-1.5 font-mono text-xs font-medium text-primary">
                  From {formatCurrency(startingInr, currency)}
                </p>
              </div>

              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-primary/60 bg-primary text-primary-foreground'
                    : 'border-border bg-muted/40 text-foreground group-hover:border-primary/40 group-hover:bg-primary/15 group-hover:text-primary'
                }`}
              >
                {isSelected ? <Check className="size-5" /> : <ServiceIcon name={svc.iconName} />}
              </span>
            </div>

            <div className="relative mt-5">
              <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
                {svc.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {svc.summary}
              </p>
            </div>

            <div className="relative mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium">
              <span className={isSelected ? 'text-primary' : 'text-foreground/80 group-hover:text-foreground'}>
                {isSelected ? 'Selected' : actionLabel}
              </span>
              <ArrowRight
                className={`size-4 transition-transform duration-200 ${
                  isSelected ? 'translate-x-0.5 text-primary' : 'text-muted-foreground group-hover:translate-x-1 group-hover:text-primary'
                }`}
              />
            </div>

            <span
              aria-hidden="true"
              className={`absolute inset-x-6 bottom-0 h-px origin-left bg-primary transition-transform duration-300 ${
                isSelected ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
