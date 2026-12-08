import React, { useState } from 'react';
import {
  CheckCircle2,
  History,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useCalculator } from '../../hooks/useCalculator';
import type { SavedEstimateRecord } from '../../types/pricing';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Modal } from './Modal';

interface SavedEstimatesModalProps {
  open: boolean;
  onClose: () => void;
  onSelectRecord?: (record: SavedEstimateRecord) => void;
}

export const SavedEstimatesModal: React.FC<SavedEstimatesModalProps> = ({
  open,
  onClose,
  onSelectRecord,
}) => {
  const {
    savedEstimates,
    calculatorState,
    restoreEstimateRecord,
    deleteEstimateById,
    clearAllSavedData,
  } = useCalculator();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handleRestore = (record: SavedEstimateRecord) => {
    restoreEstimateRecord(record);
    if (onSelectRecord) {
      onSelectRecord(record);
    }
    onClose();
  };

  const handleConfirmClear = () => {
    clearAllSavedData();
    setConfirmClearAll(false);
    setStatusMessage('All saved estimates and choices have been cleared from this device.');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Saved Estimates"
      subtitle="Your saved estimates stay privately on this phone or computer."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {statusMessage && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Saved Estimates List */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              <History className="size-4 text-primary" />
              Saved Estimates ({savedEstimates.length})
            </h3>
          </div>

          {savedEstimates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No saved estimates yet. Tap <strong className="text-foreground">Save Estimate</strong> in the calculator anytime to keep a copy here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedEstimates.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background/70 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{rec.label}</span>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {formatCurrency(rec.cachedTotalInr, calculatorState.currency)}
                      {rec.cachedMonthlyInr > 0
                        ? ` + ${formatCurrency(rec.cachedMonthlyInr, calculatorState.currency)}/mo`
                        : ''}
                      {' · '}
                      {new Date(rec.updatedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRestore(rec)}
                      className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
                    >
                      <RotateCcw className="size-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEstimateById(rec.id)}
                      aria-label={`Delete saved estimate ${rec.label}`}
                      className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clear All Data with Confirmation */}
        <div className="border-t border-border pt-4">
          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-destructive/40 px-4 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-destructive/15 cursor-pointer"
            >
              <Trash2 className="size-4" />
              Clear Saved Data
            </button>
          ) : (
            <div className="flex flex-col gap-3 rounded-2xl border border-destructive/45 bg-destructive/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-red-200">
                Delete all your saved estimates and current selections from this device?
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="btn-glass !min-h-[44px] !px-4 !text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-destructive px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  Yes, Clear All
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
