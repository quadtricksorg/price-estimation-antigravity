import React from 'react';
import { Check, Minus, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { PRICING_CONFIG } from '../../config/pricing.config';
import type {
  AddonConfig,
  CalculatorState,
  MobilePlatformOption,
} from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';
import {
  getEffectiveAddonPriceInr,
  getEffectiveServiceChoicePriceInr,
} from '../../utils/pricingCalculator';

interface AddonSelectorProps {
  state: CalculatorState;
  onToggleAddon: (addonId: string) => void;
  onStepAddonQuantity: (addonId: string, delta: number) => void;
  onSetMobilePlatform: (platform: MobilePlatformOption) => void;
  onSetVideoDuration: (seconds: number) => void;
  onSetCloudHostingTier: (tierId: string) => void;
}

export const AddonSelector: React.FC<AddonSelectorProps> = ({
  state,
  onToggleAddon,
  onStepAddonQuantity,
  onSetMobilePlatform,
  onSetVideoDuration,
  onSetCloudHostingTier,
}) => {
  const service = PRICING_CONFIG.services[state.selectedService];
  const pkg = service.packages[state.selectedPackage];
  const addons = Object.values(service.addons);
  const oneTimeAddons = addons.filter((a) => a.billingCycle === 'one-time');
  const recurringAddons = addons.filter((a) => a.billingCycle !== 'one-time');

  const renderAddonRow = (addon: AddonConfig) => {
    const qty = state.selectedAddons[addon.id] ?? 0;
    const { unitPriceInr, isIncluded } = getEffectiveAddonPriceInr(addon, state.selectedPackage);
    const isActive = isIncluded || qty > 0;

    return (
      <div
        key={addon.id}
        className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center ${
          isIncluded
            ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
            : isActive
              ? 'border-primary/60 bg-primary/[0.08]'
              : 'border-border bg-background/60 hover:border-border/90'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">{addon.name}</span>
            {addon.billingCycle === 'monthly' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                <RefreshCw className="size-2.5" />
                Monthly
              </span>
            )}
            {isIncluded && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                <Sparkles className="size-3" />
                Included in {pkg.shortName}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {addon.description}
          </p>
          {addon.conditionalNote && !isIncluded && (
            <p className="mt-1 font-mono text-[11px] text-primary/90">{addon.conditionalNote}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <div className="text-left sm:text-right">
            {isIncluded ? (
              <span className="font-mono text-sm font-semibold text-emerald-300">
                {formatCurrency(0, state.currency)}
              </span>
            ) : (
              <div>
                <span className="font-mono text-sm font-semibold text-foreground">
                  {formatCurrency(unitPriceInr, state.currency)}
                </span>
                {addon.unitLabel && (
                  <span className="block font-mono text-[10px] text-muted-foreground">
                    per {addon.unitLabel}
                  </span>
                )}
              </div>
            )}
          </div>

          {!isIncluded && addon.kind === 'quantity' ? (
            <div className="flex items-center gap-1 rounded-full border border-border bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => onStepAddonQuantity(addon.id, -1)}
                disabled={qty <= 0}
                aria-label={`Decrease quantity for ${addon.name}`}
                className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-35 cursor-pointer"
              >
                <Minus className="size-4" />
              </button>
              <span
                className="min-w-[2rem] text-center font-mono text-sm font-semibold text-foreground"
                aria-label={`${addon.name} quantity`}
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onStepAddonQuantity(addon.id, 1)}
                disabled={qty >= (addon.maxQty ?? 99)}
                aria-label={`Increase quantity for ${addon.name}`}
                className="grid size-11 place-items-center rounded-full bg-primary/20 text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-35 cursor-pointer"
              >
                <Plus className="size-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isIncluded}
              onClick={() => onToggleAddon(addon.id)}
              aria-pressed={isActive}
              className={`inline-flex min-h-[44px] min-w-[96px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-all ${
                isIncluded
                  ? 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-300 cursor-default'
                  : isActive
                    ? 'bg-primary text-primary-foreground shadow-sm cursor-pointer'
                    : 'border border-border bg-muted/40 text-foreground hover:border-primary/50 cursor-pointer'
              }`}
            >
              {isIncluded ? (
                <>
                  <Check className="size-3.5" />
                  Included
                </>
              ) : isActive ? (
                <>
                  <Check className="size-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  Add
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Service-Specific Options (Mobile Platform / Video Duration / Cloud Recurring) */}
      {service.specialConfig && (
        <section className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="font-display text-base font-semibold text-foreground">
              {service.specialConfig.label}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {service.specialConfig.helperText}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {service.specialConfig.choices.map((choice) => {
              const { unitPriceInr, isIncluded } = getEffectiveServiceChoicePriceInr(
                choice,
                state.selectedPackage
              );

              let selected = false;
              if (service.specialConfig?.kind === 'mobile-platform') {
                const active =
                  state.serviceOptions.mobilePlatform ?? pkg.defaultPlatform ?? 'android-only';
                selected = active === choice.id;
              } else if (service.specialConfig?.kind === 'video-duration') {
                const active =
                  state.serviceOptions.videoDurationSeconds ?? pkg.includedDurationSeconds ?? 30;
                selected = String(active) === choice.id;
              } else if (service.specialConfig?.kind === 'cloud-recurring') {
                const active = state.serviceOptions.cloudHostingTier ?? 'direct-provider';
                selected = active === choice.id;
              }

              const handleSelect = () => {
                if (service.specialConfig?.kind === 'mobile-platform') {
                  onSetMobilePlatform(choice.id as MobilePlatformOption);
                } else if (service.specialConfig?.kind === 'video-duration') {
                  onSetVideoDuration(Number(choice.id));
                } else if (service.specialConfig?.kind === 'cloud-recurring') {
                  onSetCloudHostingTier(choice.id);
                }
              };

              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={handleSelect}
                  aria-pressed={selected}
                  className={`flex min-h-[68px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-primary bg-primary/15 ring-1 ring-primary/40'
                      : 'border-border bg-background/70 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{choice.label}</span>
                    <span className="font-mono text-xs font-semibold text-primary">
                      {isIncluded
                        ? 'Included'
                        : unitPriceInr === 0
                          ? choice.billingCycle === 'monthly'
                            ? `${formatCurrency(0, state.currency)}/mo`
                            : 'Included'
                          : choice.billingCycle === 'monthly'
                            ? `${formatCurrency(unitPriceInr, state.currency)}/mo`
                            : `+${formatCurrency(unitPriceInr, state.currency)}`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{choice.description}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* One-time Add-ons */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Optional Extra Features (One-Time)
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            Base prices in INR
          </span>
        </div>
        <div className="space-y-2.5">{oneTimeAddons.map(renderAddonRow)}</div>
      </section>

      {/* Recurring Add-ons */}
      {recurringAddons.length > 0 && (
        <section className="space-y-3 border-t border-border pt-5">
          <div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-sky-300">
              Optional Monthly Care
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Monthly care costs are shown separately from your one-time project price.
            </p>
          </div>
          <div className="space-y-2.5">{recurringAddons.map(renderAddonRow)}</div>
        </section>
      )}
    </div>
  );
};
