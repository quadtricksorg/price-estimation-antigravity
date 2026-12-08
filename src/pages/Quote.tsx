import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight, Calculator as CalcIcon, ShieldAlert } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCalculator } from '../hooks/useCalculator';
import { calculateEstimate } from '../utils/pricingCalculator';
import {
  decodeShareableEstimate,
  sharePayloadToCalculatorState,
} from '../utils/shareUtils';
import { saveCalculatorState } from '../utils/storage';
import { EstimateActions } from '../components/quotation/EstimateActions';
import { EstimateSummaryCard } from '../components/quotation/EstimateSummaryCard';

export const Quote: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshFromStorageAfterImport } = useCalculator();

  const encoded = searchParams.get('e');
  const decoded = useMemo(() => decodeShareableEstimate(encoded), [encoded]);

  if (!decoded.ok) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="qt-card space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3 text-amber-300">
            <AlertTriangle className="size-6 shrink-0" />
            <h1 className="font-display text-xl font-bold text-foreground">
              Could Not Open This Estimate Link
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{decoded.error}</p>
          <p className="text-xs text-muted-foreground">
            This link appears to be incomplete or damaged. You can create a new estimate anytime in the calculator.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/calculator" className="btn-glow">
              <CalcIcon className="size-4" />
              Open Price Calculator
            </Link>
            <Link to="/" className="btn-glass">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const payload = decoded.payload;
  const calcState = sharePayloadToCalculatorState(payload);
  const sharedQuoteExtras = {
    customLineItems: payload.customLineItems ?? [],
    discount: payload.discount,
    taxEnabled: payload.taxEnabled,
    taxRate: payload.taxRate,
    customDeliveryTimeline: payload.deliveryTimeline,
    clientQuotationNotes: payload.clientQuotationNotes,
  };
  const estimate = calculateEstimate({
    state: calcState,
    internalSettings: sharedQuoteExtras,
  });

  const handleLoadIntoCalculator = () => {
    saveCalculatorState(calcState);
    refreshFromStorageAfterImport(calcState);
    navigate('/calculator?step=4');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
      <div className="mb-6 space-y-3">
        <p className="label text-primary">Shared Estimate</p>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          {estimate.serviceName} — {estimate.packageName}
        </h1>
        <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-accent" />
          <span>
            This is an estimated project price created on{' '}
            <strong className="text-foreground">
              {new Date(payload.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </strong>
            . Everything shown here is saved right inside this link so you can review it, download a PDF, or open it in the calculator.
          </span>
        </div>
      </div>

      <div className="space-y-6">
        <EstimateSummaryCard
          estimate={estimate}
          quoteId={payload.quoteId}
          title="SHARED QUADTRICKS ESTIMATE"
        />

        {(payload.projectNotes || payload.clientQuotationNotes) && (
          <div className="qt-card p-5">
            <h2 className="font-mono text-xs uppercase tracking-widest text-primary">
              Project Notes
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              {[payload.clientQuotationNotes, payload.projectNotes].filter(Boolean).join('\n\n')}
            </p>
          </div>
        )}

        <div className="qt-card space-y-4 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-display text-base font-semibold text-foreground">
              Save, Print or Edit This Estimate
            </h2>
            <button
              type="button"
              onClick={handleLoadIntoCalculator}
              className="btn-glass !text-xs"
            >
              <span>Edit in Calculator</span>
              <ArrowRight className="size-4" />
            </button>
          </div>

          <EstimateActions
            estimate={estimate}
            quoteId={payload.quoteId}
            projectNotes={payload.projectNotes}
            clientQuotationNotes={payload.clientQuotationNotes}
            preserveShareExtras
            sharedAdjustments={sharedQuoteExtras}
            calculatorStateForShare={calcState}
          />
        </div>
      </div>
    </div>
  );
};
