import React from 'react';
import { ChevronUp } from 'lucide-react';
import type { CalculatedEstimate } from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';

interface StickyMobileBarProps {
  estimate: CalculatedEstimate;
  onViewSummary: () => void;
  buttonLabel?: string;
}

export const StickyMobileBar: React.FC<StickyMobileBarProps> = ({
  estimate,
  onViewSummary,
  buttonLabel = 'View Summary',
}) => {
  return (
    <div
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-3 py-2.5 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Estimated Total
          </p>
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-display text-lg font-bold text-foreground sm:text-xl">
              {formatCurrency(estimate.finalOneTimeTotalInr, estimate.currency)}
            </span>
            {estimate.monthlyRecurringTotalInr > 0 && (
              <span className="font-mono text-[11px] text-sky-300">
                +{formatCurrency(estimate.monthlyRecurringTotalInr, estimate.currency)}/mo
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onViewSummary}
          className="btn-glow shrink-0 !min-h-[44px] !px-4 !py-2 !text-xs sm:!px-5 sm:!text-sm"
        >
          <span>{buttonLabel}</span>
          <ChevronUp className="size-4" />
        </button>
      </div>
    </div>
  );
};
