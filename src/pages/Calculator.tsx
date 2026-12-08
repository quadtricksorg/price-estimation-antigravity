import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  FolderClock,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PRICING_CONFIG } from '../config/pricing.config';
import { useCalculator } from '../hooks/useCalculator';
import type { ServiceId } from '../types/pricing';
import { AddonSelector } from '../components/calculator/AddonSelector';
import { StickyMobileBar } from '../components/mobile/StickyMobileBar';
import { PackageSelector } from '../components/pricing/PackageSelector';
import { ServiceGrid } from '../components/pricing/ServiceGrid';
import { EstimateActions } from '../components/quotation/EstimateActions';
import { EstimateSummaryCard } from '../components/quotation/EstimateSummaryCard';
import { SavedEstimatesModal } from '../components/shared/BackupRestoreModal';
import { CurrencySwitcher } from '../components/shared/CurrencySwitcher';
import { Modal } from '../components/shared/Modal';

type StepNumber = 1 | 2 | 3 | 4;

const STEP_META: Array<{ step: StepNumber; title: string; short: string }> = [
  { step: 1, title: 'Choose Service', short: 'Service' },
  { step: 2, title: 'Pick Package', short: 'Package' },
  { step: 3, title: 'Extra Features', short: 'Features' },
  { step: 4, title: 'Price Summary', short: 'Summary' },
];

export const Calculator: React.FC = () => {
  const {
    calculatorState,
    customerDetails,
    savedEstimates,
    customerEstimate,
    lastSavedAt,
    storageWarning,
    selectService,
    selectPackage,
    toggleAddon,
    stepAddonQuantity,
    setMobilePlatform,
    setVideoDurationSeconds,
    setCloudHostingTier,
    setCurrency,
    setProjectNotes,
    updateCustomerDetails,
    saveCurrentEstimate,
    restoreLastSavedEstimate,
    startNewEstimate,
    dismissStorageWarning,
  } = useCalculator();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialStepParam = Number(searchParams.get('step'));
  const [currentStep, setCurrentStep] = useState<StepNumber>(
    initialStepParam >= 1 && initialStepParam <= 4 ? (initialStepParam as StepNumber) : 1
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const paramStep = Number(searchParams.get('step'));
    if (paramStep >= 1 && paramStep <= 4 && paramStep !== currentStep) {
      setCurrentStep(paramStep as StepNumber);
    }
  }, [searchParams, currentStep]);

  const goToStep = (step: StepNumber) => {
    const prevY = typeof window !== 'undefined' ? window.scrollY : 0;
    setCurrentStep(step);
    setSearchParams({ step: String(step) }, { replace: true, preventScrollReset: true });
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const targetY = Math.min(prevY, maxScroll);
        if (Math.abs(window.scrollY - targetY) > 1) {
          window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        }
      });
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSelectService = (id: ServiceId) => {
    selectService(id);
    goToStep(2);
  };

  const handleSaveEstimate = () => {
    const rec = saveCurrentEstimate();
    showToast(`Saved "${rec.label}".`);
  };

  const handleRestoreLast = () => {
    const ok = restoreLastSavedEstimate();
    if (ok) {
      showToast('Opened your last saved estimate.');
    }
  };

  const handleStartNew = () => {
    startNewEstimate();
    goToStep(1);
    showToast('Started a fresh estimate.');
  };

  const activeService = PRICING_CONFIG.services[calculatorState.selectedService];

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 sm:px-6 lg:pb-16">
      {/* Header & Auto-Save Persistence Bar */}
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="label text-primary">Price Calculator</p>
            <h1 className="font-display mt-1.5 text-2xl font-bold text-foreground sm:text-3xl">
              Get your project estimate.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:hidden">
            <CurrencySwitcher
              value={calculatorState.currency}
              onChange={setCurrency}
            />
          </div>
        </div>

        {/* Persistence Controls & Auto-Save Indicator */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-muted/25 p-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <BookmarkCheck className="size-4 shrink-0" />
            <span>
              Your progress is automatically saved.
              <span className="ml-1.5 hidden font-mono text-[10px] text-muted-foreground sm:inline">
                ({new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveEstimate}
              className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
            >
              Save Estimate
            </button>
            <button
              type="button"
              onClick={handleRestoreLast}
              disabled={savedEstimates.length === 0}
              title={
                savedEstimates.length === 0
                  ? 'Save an estimate first to enable quick restore'
                  : 'Restore your most recently saved estimate'
              }
              className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
            >
              <RotateCcw className="size-3.5" />
              Restore Last Estimate
            </button>
            <button
              type="button"
              onClick={handleStartNew}
              className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
            >
              Start New Estimate
            </button>
            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
            >
              <FolderClock className="size-3.5 text-primary" />
              Saved Estimates ({savedEstimates.length})
            </button>
          </div>
        </div>

        {storageWarning && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
            <span>{storageWarning}</span>
            <button
              type="button"
              onClick={dismissStorageWarning}
              className="font-mono text-[10px] uppercase underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {toastMsg && (
        <div
          role="status"
          className="glass-strong pointer-events-none fixed right-4 bottom-24 z-40 max-w-sm rounded-xl border border-emerald-500/40 bg-emerald-950/90 px-4 py-2.5 text-xs text-emerald-100 shadow-2xl lg:bottom-6"
        >
          {toastMsg}
        </div>
      )}

      {/* 4-Step Progress Indicator */}
      <nav aria-label="Calculator steps" className="mb-6">
        <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
          {STEP_META.map((item) => {
            const active = currentStep === item.step;
            const completed = currentStep > item.step;
            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => goToStep(item.step)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex min-h-[48px] w-full flex-col justify-center rounded-xl border px-2 py-2 text-left transition-all sm:px-4 cursor-pointer ${
                    active
                      ? 'border-primary bg-primary/15 text-foreground ring-1 ring-primary/40'
                      : completed
                        ? 'border-emerald-500/35 bg-emerald-500/[0.06] text-foreground'
                        : 'border-border bg-background/60 text-muted-foreground hover:border-border/80'
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                    Step 0{item.step}
                  </span>
                  <span className="truncate text-xs font-semibold sm:text-sm">
                    <span className="sm:hidden">{item.short}</span>
                    <span className="hidden sm:inline">{item.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Content + Desktop Live Sidebar */}
      <div className="grid gap-6 lg:grid-cols-[1fr_390px] lg:items-start">
        <div className="min-w-0 space-y-6" style={{ overflowAnchor: 'none' }}>
          {/* STEP 1: Select Service */}
          {currentStep === 1 && (
            <section className="space-y-4">
              <div>
                <p className="label text-primary">Step 01 · Pick a Service</p>
                <h2 className="font-display mt-1 text-xl font-bold text-foreground sm:text-2xl">
                  What would you like us to create?
                </h2>
              </div>

              <ServiceGrid
                selectedService={calculatorState.selectedService}
                currency={calculatorState.currency}
                onSelectService={handleSelectService}
              />

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="btn-glow w-full sm:w-auto"
                >
                  <span>Next: Pick a Package</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 2: Select Package */}
          {currentStep === 2 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="label text-primary">
                    Step 02 · {activeService.name}
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold text-foreground sm:text-2xl">
                    Choose your package.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="btn-glass !min-h-[44px] !px-4 !text-xs"
                >
                  <ArrowLeft className="size-3.5" />
                  Change Service
                </button>
              </div>

              <PackageSelector
                serviceId={calculatorState.selectedService}
                selectedPackage={calculatorState.selectedPackage}
                currency={calculatorState.currency}
                onSelectPackage={selectPackage}
              />

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="btn-glass w-full sm:w-auto"
                >
                  <ArrowLeft className="size-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="btn-glow w-full sm:w-auto"
                >
                  <span>Next: Extra Features</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3: Customize Requirements */}
          {currentStep === 3 && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="label text-primary">
                    Step 03 · {activeService.name} ({activeService.packages[calculatorState.selectedPackage].shortName})
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold text-foreground sm:text-2xl">
                    Add extra features (optional).
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="btn-glass !min-h-[44px] !px-4 !text-xs"
                >
                  <ArrowLeft className="size-3.5" />
                  Change Package
                </button>
              </div>

              <AddonSelector
                state={calculatorState}
                onToggleAddon={toggleAddon}
                onStepAddonQuantity={stepAddonQuantity}
                onSetMobilePlatform={setMobilePlatform}
                onSetVideoDuration={setVideoDurationSeconds}
                onSetCloudHostingTier={setCloudHostingTier}
              />

              {/* Optional Project Notes & Client Details */}
              <div className="qt-card space-y-4 p-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" />
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Your Name &amp; Project Details (Optional)
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Shown on your downloaded PDF quote and WhatsApp message. Kept privately on this device.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Your Name
                    </span>
                    <input
                      type="text"
                      value={customerDetails.name}
                      onChange={(e) => updateCustomerDetails({ name: e.target.value })}
                      placeholder="e.g., Arjun Nair"
                      className="min-h-[44px] w-full rounded-xl border border-input bg-background/80 px-3.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Company / Brand
                    </span>
                    <input
                      type="text"
                      value={customerDetails.company}
                      onChange={(e) => updateCustomerDetails({ company: e.target.value })}
                      placeholder="e.g., Malabar Tech"
                      className="min-h-[44px] w-full rounded-xl border border-input bg-background/80 px-3.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Email Address
                    </span>
                    <input
                      type="email"
                      value={customerDetails.email}
                      onChange={(e) => updateCustomerDetails({ email: e.target.value })}
                      placeholder="you@company.com"
                      className="min-h-[44px] w-full rounded-xl border border-input bg-background/80 px-3.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      WhatsApp / Phone
                    </span>
                    <input
                      type="tel"
                      value={customerDetails.phone}
                      onChange={(e) => updateCustomerDetails({ phone: e.target.value })}
                      placeholder="+91 98..."
                      className="min-h-[44px] w-full rounded-xl border border-input bg-background/80 px-3.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1 text-xs sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Project Title
                    </span>
                    <input
                      type="text"
                      value={customerDetails.projectTitle}
                      onChange={(e) => updateCustomerDetails({ projectTitle: e.target.value })}
                      placeholder="e.g., My Business Website & Online Booking"
                      className="min-h-[44px] w-full rounded-xl border border-input bg-background/80 px-3.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-xs">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Anything Else You&apos;d Like to Share
                  </span>
                  <textarea
                    rows={3}
                    value={calculatorState.projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    placeholder="Share your target launch date, sample websites you like, or special requests..."
                    className="w-full rounded-xl border border-input bg-background/80 p-3.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="btn-glass w-full sm:w-auto"
                >
                  <ArrowLeft className="size-4" />
                  Back to Packages
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="btn-glow w-full sm:w-auto"
                >
                  <span>View Price Summary</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 4: Project Summary & Export */}
          {currentStep === 4 && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="label text-primary">Step 04 · Final Estimate</p>
                  <h2 className="font-display mt-1 text-xl font-bold text-foreground sm:text-2xl">
                    Your estimate summary &amp; sharing.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="btn-glass !min-h-[44px] !px-4 !text-xs"
                >
                  <ArrowLeft className="size-3.5" />
                  Edit Features
                </button>
              </div>

              <EstimateSummaryCard
                estimate={customerEstimate}
                quoteId={calculatorState.quoteId}
              />

              <div className="qt-card p-5 sm:p-6">
                <h3 className="mb-3 font-display text-base font-semibold text-foreground">
                  Save, Download PDF or Send via WhatsApp
                </h3>
                <EstimateActions
                  estimate={customerEstimate}
                  quoteId={calculatorState.quoteId}
                  customerDetails={customerDetails}
                  projectNotes={calculatorState.projectNotes}
                  onSaveEstimate={handleSaveEstimate}
                  calculatorStateForShare={calculatorState}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="btn-glass"
                >
                  <ArrowLeft className="size-4" />
                  Back to Features
                </button>
                <button
                  type="button"
                  onClick={() => setSavedModalOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  Manage Saved Estimates
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Desktop Sticky Live Sidebar */}
        <aside className="no-print hidden space-y-4 lg:sticky lg:top-24 lg:block">
          <EstimateSummaryCard
            estimate={customerEstimate}
            quoteId={calculatorState.quoteId}
            compact
          />
          {currentStep !== 4 && (
            <div className="qt-card p-4">
              <EstimateActions
                estimate={customerEstimate}
                quoteId={calculatorState.quoteId}
                customerDetails={customerDetails}
                projectNotes={calculatorState.projectNotes}
                onSaveEstimate={handleSaveEstimate}
                calculatorStateForShare={calculatorState}
              />
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Sticky Pricing Bar */}
      <StickyMobileBar
        estimate={customerEstimate}
        onViewSummary={() => setMobileSheetOpen(true)}
        buttonLabel="View Summary"
      />

      {/* Mobile Summary Bottom Sheet Modal */}
      <Modal
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title="Your Estimate Summary"
        subtitle={`${customerEstimate.serviceName} · ${customerEstimate.packageName}`}
      >
        <div className="space-y-4">
          <EstimateSummaryCard
            estimate={customerEstimate}
            quoteId={calculatorState.quoteId}
          />
          <EstimateActions
            estimate={customerEstimate}
            quoteId={calculatorState.quoteId}
            customerDetails={customerDetails}
            projectNotes={calculatorState.projectNotes}
            onSaveEstimate={handleSaveEstimate}
            calculatorStateForShare={calculatorState}
          />
          {currentStep !== 4 && (
            <button
              type="button"
              onClick={() => {
                setMobileSheetOpen(false);
                goToStep(4);
              }}
              className="btn-glass w-full"
            >
              Go to Full Summary
            </button>
          )}
        </div>
      </Modal>

      <SavedEstimatesModal
        open={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        onSelectRecord={() => goToStep(3)}
      />
    </div>
  );
};
