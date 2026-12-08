import React from 'react';
import { PRICING_CONFIG } from '../../config/pricing.config';
import type { CurrencyCode } from '../../types/pricing';

interface CurrencySwitcherProps {
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
  compact?: boolean;
}

export const CurrencySwitcher: React.FC<CurrencySwitcherProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  return (
    <div
      className="inline-flex items-center rounded-full border border-border bg-muted/40 p-1"
      role="group"
      aria-label="Select display currency"
    >
      {PRICING_CONFIG.currency.supported.map((code) => {
        const active = code === value;
        const rate = PRICING_CONFIG.currency.rates[code];
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            aria-pressed={active}
            title={rate.label}
            className={`min-h-[44px] min-w-[44px] rounded-full px-2.5 font-mono text-xs font-medium transition-all cursor-pointer ${
              compact ? 'sm:px-2.5' : 'px-3'
            } ${
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
};
