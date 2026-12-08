import React from 'react';
import { Clock, Info, RefreshCw, Sparkles } from 'lucide-react';
import { PRICING_CONFIG } from '../../config/pricing.config';
import type { CalculatedEstimate } from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';

interface EstimateSummaryCardProps {
  estimate: CalculatedEstimate;
  quoteId: string;
  title?: string;
  compact?: boolean;
}

export const EstimateSummaryCard: React.FC<EstimateSummaryCardProps> = ({
  estimate,
  quoteId,
  title = 'QUADTRICKS PROJECT ESTIMATE',
  compact = false,
}) => {
  const { currency } = estimate;

  return (
    <div className="qt-card print-clean p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
            {title}
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-foreground">
            {estimate.serviceName}
          </h3>
          <p className="text-xs text-muted-foreground">{estimate.packageName}</p>
        </div>
        <span className="rounded-lg border border-border bg-muted/40 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
          {quoteId}
        </span>
      </div>

      {/* Line-item breakdown */}
      <div className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-foreground/90">Base package ({estimate.packageName})</span>
          <span className="font-mono font-semibold text-foreground">
            {formatCurrency(estimate.basePackagePriceInr, currency)}
          </span>
        </div>

        {estimate.optionLines.map((line) => (
          <div key={line.id} className="flex items-start justify-between gap-4 text-xs">
            <span className="text-muted-foreground">{line.label}</span>
            <span className="shrink-0 font-mono text-foreground">
              {line.isIncluded
                ? 'Included'
                : formatCurrency(line.totalInr, currency)}
            </span>
          </div>
        ))}

        {(estimate.addonLines.length > 0 || estimate.customLineItems.length > 0) && (
          <div className="space-y-1.5 border-t border-border/60 pt-2.5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Extra Features
            </p>
            {estimate.addonLines.map((line) => (
              <div key={line.id} className="flex items-start justify-between gap-4 text-xs">
                <span className="text-foreground/85">
                  {line.label}
                  {line.quantity > 1 ? ` (×${line.quantity})` : ''}
                </span>
                <span className="shrink-0 font-mono text-foreground">
                  {formatCurrency(line.totalInr, currency)}
                </span>
              </div>
            ))}
            {estimate.customLineItems.map((line) => (
              <div key={line.id} className="flex items-start justify-between gap-4 text-xs">
                <span className="text-accent">
                  {line.label}
                  {line.quantity > 1 ? ` (×${line.quantity})` : ''}
                </span>
                <span className="shrink-0 font-mono text-foreground">
                  {formatCurrency(line.totalInr, currency)}
                </span>
              </div>
            ))}
          </div>
        )}

        {!compact && estimate.includedAddonLines.length > 0 && (
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2 text-xs">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              <Sparkles className="size-3" />
              Already included in {estimate.packageName} (₹0 extra)
            </p>
            <p className="mt-1 text-emerald-100/85">
              {estimate.includedAddonLines.map((l) => l.label).join(' · ')}
            </p>
          </div>
        )}
      </div>

      {/* Subtotal, Discount, Tax, Total */}
      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>One-Time Subtotal</span>
          <span className="font-mono text-foreground">
            {formatCurrency(estimate.oneTimeSubtotalInr, currency)}
          </span>
        </div>

        {estimate.discountAmountInr > 0 && (
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>Discount ({estimate.discountLabel})</span>
            <span className="font-mono">
              -{formatCurrency(estimate.discountAmountInr, currency)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{estimate.taxLabel}</span>
          <span className="font-mono">
            {formatCurrency(estimate.taxAmountInr, currency)}
          </span>
        </div>

        {estimate.isPriceOverridden && (
          <div className="flex items-center justify-between text-xs text-amber-300">
            <span>Custom Price Adjustment</span>
            <span className="font-mono">Applied</span>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t border-border/80 pt-3">
          <div>
            <span className="font-display text-sm font-semibold text-foreground">
              Estimated Total
            </span>
            <span className="block font-mono text-[10px] uppercase text-muted-foreground">
              One-Time Total
            </span>
          </div>
          <div className="text-right">
            <span className="font-display text-2xl font-bold text-primary">
              {formatCurrency(estimate.finalOneTimeTotalInr, currency)}
            </span>
            {currency !== 'INR' && (
              <span className="block font-mono text-[11px] text-muted-foreground">
                In INR: {formatCurrency(estimate.finalOneTimeTotalInr, 'INR')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Separate Recurring Expenses */}
      {(estimate.monthlyRecurringTotalInr > 0 || estimate.annualRecurringTotalInr > 0) && (
        <div className="mt-4 rounded-xl border border-sky-400/30 bg-sky-500/[0.08] p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
            <RefreshCw className="size-3" />
            Separate Monthly / Yearly Costs
          </p>
          <div className="mt-2 space-y-1.5 text-xs">
            {estimate.monthlyRecurringLines.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <span className="text-foreground/90">{item.label}</span>
                <span className="font-mono font-semibold text-sky-200">
                  {formatCurrency(item.totalInr, currency)}/mo
                </span>
              </div>
            ))}
            {estimate.annualRecurringLines.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <span className="text-foreground/90">{item.label}</span>
                <span className="font-mono font-semibold text-sky-200">
                  {formatCurrency(item.totalInr, currency)}/yr
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline & Currency Disclaimer */}
      <div className="mt-4 space-y-2 border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock className="size-3.5 shrink-0 text-primary" />
          <span>
            Estimated time: <strong className="text-foreground">{estimate.deliveryTimeline}</strong>
          </span>
        </div>
        {currency !== 'INR' && (
          <p className="flex items-start gap-2 text-[11px] leading-relaxed">
            <Info className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span>{PRICING_CONFIG.currency.disclaimer}</span>
          </p>
        )}
      </div>
    </div>
  );
};
