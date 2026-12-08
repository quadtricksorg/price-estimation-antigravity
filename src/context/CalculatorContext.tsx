import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PRICING_CONFIG } from '../config/pricing.config';
import type {
  AppPreferences,
  CalculatedEstimate,
  CalculatorState,
  CurrencyCode,
  CustomerDetails,
  MobilePlatformOption,
  PackageTier,
  SavedEstimateRecord,
  ServiceId,
} from '../types/pricing';
import { calculateEstimate, clampQuantity } from '../utils/pricingCalculator';
import {
  STORAGE_KEYS,
  clearAllQuadTricksStorage,
  createDebouncedCallback,
  createDefaultCalculatorState,
  createDefaultCustomerDetails,
  createDefaultPreferences,
  deleteSavedEstimate,
  generateQuoteId,
  loadCalculatorState,
  loadCustomerDetails,
  loadPreferences,
  loadSavedEstimates,
  saveCalculatorState,
  saveCustomerDetails,
  saveEstimateRecord,
  savePreferences,
} from '../utils/storage';

interface CalculatorContextValue {
  calculatorState: CalculatorState;
  customerDetails: CustomerDetails;
  savedEstimates: SavedEstimateRecord[];
  preferences: AppPreferences;
  customerEstimate: CalculatedEstimate;
  lastSavedAt: string;
  storageWarning: string | null;
  wasCorruptedRestored: boolean;

  selectService: (serviceId: ServiceId) => void;
  selectPackage: (tier: PackageTier) => void;
  toggleAddon: (addonId: string) => void;
  setAddonQuantity: (addonId: string, qty: number) => void;
  stepAddonQuantity: (addonId: string, delta: number) => void;
  setMobilePlatform: (platform: MobilePlatformOption) => void;
  setVideoDurationSeconds: (seconds: number) => void;
  setCloudHostingTier: (tierId: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setProjectNotes: (notes: string) => void;

  updateCustomerDetails: (patch: Partial<CustomerDetails>) => void;

  saveCurrentEstimate: (customLabel?: string) => SavedEstimateRecord;
  restoreEstimateRecord: (record: SavedEstimateRecord) => void;
  restoreLastSavedEstimate: () => boolean;
  deleteEstimateById: (id: string) => void;
  startNewEstimate: () => void;
  clearAllSavedData: () => void;
  refreshFromStorageAfterImport: (nextState?: CalculatorState, nextCustomer?: CustomerDetails) => void;

  dismissStorageWarning: () => void;
}

const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export const CalculatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLoad = useMemo(() => loadCalculatorState(), []);
  const [calculatorState, setCalculatorState] = useState<CalculatorState>(initialLoad.state);
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>(() => loadCustomerDetails());
  const [savedEstimates, setSavedEstimates] = useState<SavedEstimateRecord[]>(() =>
    loadSavedEstimates(STORAGE_KEYS.savedEstimates)
  );
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());
  const [lastSavedAt, setLastSavedAt] = useState<string>(initialLoad.state.updatedAt);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initialLoad.wasCorrupted
      ? 'Your previously saved choices could not be read and were reset to default.'
      : null
  );
  const [wasCorruptedRestored] = useState<boolean>(initialLoad.wasCorrupted);

  // Debounced writers for rapid typing inputs
  const debouncedSaveCalc = useRef(
    createDebouncedCallback((state: CalculatorState) => {
      const res = saveCalculatorState(state);
      if (res.ok) {
        setLastSavedAt(new Date().toISOString());
      } else if (res.error) {
        setStorageWarning(res.error);
      }
    }, 220)
  ).current;

  const debouncedSaveCustomer = useRef(
    createDebouncedCallback((details: CustomerDetails) => {
      const res = saveCustomerDetails(details);
      if (res.ok) {
        setLastSavedAt(new Date().toISOString());
      } else if (res.error) {
        setStorageWarning(res.error);
      }
    }, 250)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSaveCalc.flush();
      debouncedSaveCustomer.flush();
    };
  }, [debouncedSaveCalc, debouncedSaveCustomer]);

  const persistCalcImmediate = useCallback((next: CalculatorState) => {
    debouncedSaveCalc.cancel();
    const res = saveCalculatorState(next);
    if (res.ok) {
      setLastSavedAt(new Date().toISOString());
    } else if (res.error) {
      setStorageWarning(res.error);
    }
  }, [debouncedSaveCalc]);

  const selectService = useCallback(
    (serviceId: ServiceId) => {
      setCalculatorState((prev) => {
        if (prev.selectedService === serviceId) return prev;
        const nextPkg: PackageTier = 'standard';
        const svcPkg = PRICING_CONFIG.services[serviceId].packages[nextPkg];
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          selectedService: serviceId,
          selectedPackage: nextPkg,
          selectedAddons: {},
          serviceOptions: {
            mobilePlatform: svcPkg.defaultPlatform ?? 'android-ios',
            videoDurationSeconds: svcPkg.includedDurationSeconds ?? 60,
            cloudHostingTier: 'direct-provider',
          },
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const selectPackage = useCallback(
    (tier: PackageTier) => {
      setCalculatorState((prev) => {
        const svc = PRICING_CONFIG.services[prev.selectedService];
        const pkg = svc.packages[tier];
        const nextOptions = { ...prev.serviceOptions };

        if (prev.selectedService === 'mobile-app') {
          nextOptions.mobilePlatform = pkg.defaultPlatform ?? 'android-only';
        }
        if (prev.selectedService === 'video') {
          const baseDur = pkg.includedDurationSeconds ?? 30;
          const curDur = nextOptions.videoDurationSeconds ?? baseDur;
          nextOptions.videoDurationSeconds = Math.max(baseDur, curDur);
        }

        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          selectedPackage: tier,
          serviceOptions: nextOptions,
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const toggleAddon = useCallback(
    (addonId: string) => {
      setCalculatorState((prev) => {
        const addon = PRICING_CONFIG.services[prev.selectedService].addons[addonId];
        if (!addon || addon.includedInPackages?.includes(prev.selectedPackage)) {
          return prev;
        }
        const nextAddons = { ...prev.selectedAddons };
        if ((nextAddons[addonId] ?? 0) > 0) {
          delete nextAddons[addonId];
        } else {
          nextAddons[addonId] = 1;
        }
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          selectedAddons: nextAddons,
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const setAddonQuantity = useCallback(
    (addonId: string, qty: number) => {
      setCalculatorState((prev) => {
        const addon = PRICING_CONFIG.services[prev.selectedService].addons[addonId];
        if (!addon || addon.includedInPackages?.includes(prev.selectedPackage)) {
          return prev;
        }
        const maxQty = addon.kind === 'quantity' ? (addon.maxQty ?? 99) : 1;
        const clamped = clampQuantity(qty, 0, maxQty);
        const nextAddons = { ...prev.selectedAddons };
        if (clamped <= 0) {
          delete nextAddons[addonId];
        } else {
          nextAddons[addonId] = clamped;
        }
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          selectedAddons: nextAddons,
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const stepAddonQuantity = useCallback(
    (addonId: string, delta: number) => {
      setCalculatorState((prev) => {
        const addon = PRICING_CONFIG.services[prev.selectedService].addons[addonId];
        if (!addon || addon.includedInPackages?.includes(prev.selectedPackage)) {
          return prev;
        }
        const currentQty = prev.selectedAddons[addonId] ?? 0;
        const maxQty = addon.kind === 'quantity' ? (addon.maxQty ?? 99) : 1;
        const clamped = clampQuantity(currentQty + delta, 0, maxQty);
        const nextAddons = { ...prev.selectedAddons };
        if (clamped <= 0) {
          delete nextAddons[addonId];
        } else {
          nextAddons[addonId] = clamped;
        }
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          selectedAddons: nextAddons,
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const setMobilePlatform = useCallback(
    (platform: MobilePlatformOption) => {
      setCalculatorState((prev) => {
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          serviceOptions: { ...prev.serviceOptions, mobilePlatform: platform },
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const setVideoDurationSeconds = useCallback(
    (seconds: number) => {
      setCalculatorState((prev) => {
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          serviceOptions: { ...prev.serviceOptions, videoDurationSeconds: seconds },
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const setCloudHostingTier = useCallback(
    (tierId: string) => {
      setCalculatorState((prev) => {
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          serviceOptions: { ...prev.serviceOptions, cloudHostingTier: tierId },
        };
        persistCalcImmediate(next);
        return next;
      });
    },
    [persistCalcImmediate]
  );

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      setCalculatorState((prev) => {
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          currency,
        };
        persistCalcImmediate(next);
        return next;
      });
      setPreferences((prev) => {
        const nextPrefs: AppPreferences = {
          ...prev,
          preferredCurrency: currency,
          updatedAt: new Date().toISOString(),
        };
        savePreferences(nextPrefs);
        return nextPrefs;
      });
    },
    [persistCalcImmediate]
  );

  const setProjectNotes = useCallback(
    (notes: string) => {
      setCalculatorState((prev) => {
        const next: CalculatorState = {
          ...prev,
          updatedAt: new Date().toISOString(),
          projectNotes: notes.slice(0, 1500),
        };
        debouncedSaveCalc(next);
        return next;
      });
    },
    [debouncedSaveCalc]
  );

  const updateCustomerDetails = useCallback(
    (patch: Partial<CustomerDetails>) => {
      setCustomerDetails((prev) => {
        const next: CustomerDetails = {
          ...prev,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        debouncedSaveCustomer(next);
        return next;
      });
    },
    [debouncedSaveCustomer]
  );

  const customerEstimate = useMemo(
    () => calculateEstimate({ state: calculatorState }),
    [calculatorState]
  );

  const saveCurrentEstimate = useCallback(
    (customLabel?: string): SavedEstimateRecord => {
      const now = new Date().toISOString();
      const label =
        customLabel?.trim() ||
        customerDetails.projectTitle.trim() ||
        `${customerEstimate.serviceName} — ${customerEstimate.packageName}`;

      const record: SavedEstimateRecord = {
        id: `est-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        version: 1,
        createdAt: now,
        updatedAt: now,
        label,
        sourceMode: 'customer',
        calculatorState: { ...calculatorState },
        customerDetails:
          customerDetails.name || customerDetails.email || customerDetails.projectTitle
            ? { ...customerDetails }
            : undefined,
        cachedTotalInr: customerEstimate.finalOneTimeTotalInr,
        cachedMonthlyInr: customerEstimate.monthlyRecurringTotalInr,
      };

      const { records, writeResult } = saveEstimateRecord(record, STORAGE_KEYS.savedEstimates);
      setSavedEstimates(records);
      if (!writeResult.ok && writeResult.error) {
        setStorageWarning(writeResult.error);
      } else {
        setLastSavedAt(now);
      }
      return record;
    },
    [calculatorState, customerDetails, customerEstimate]
  );

  const restoreEstimateRecord = useCallback(
    (record: SavedEstimateRecord) => {
      const nextCalc: CalculatorState = {
        ...record.calculatorState,
        updatedAt: new Date().toISOString(),
      };
      setCalculatorState(nextCalc);
      persistCalcImmediate(nextCalc);

      if (record.customerDetails) {
        const mergedCust: CustomerDetails = {
          ...createDefaultCustomerDetails(),
          ...record.customerDetails,
          updatedAt: new Date().toISOString(),
        };
        setCustomerDetails(mergedCust);
        saveCustomerDetails(mergedCust);
      }
    },
    [persistCalcImmediate]
  );

  const restoreLastSavedEstimate = useCallback((): boolean => {
    const latest = savedEstimates[0];
    if (!latest) return false;
    restoreEstimateRecord(latest);
    return true;
  }, [restoreEstimateRecord, savedEstimates]);

  const deleteEstimateById = useCallback((id: string) => {
    const { records } = deleteSavedEstimate(id, STORAGE_KEYS.savedEstimates);
    setSavedEstimates(records);
  }, []);

  const startNewEstimate = useCallback(() => {
    const fresh: CalculatorState = {
      ...createDefaultCalculatorState(calculatorState.currency),
      quoteId: generateQuoteId(),
    };
    setCalculatorState(fresh);
    persistCalcImmediate(fresh);
  }, [calculatorState.currency, persistCalcImmediate]);

  const clearAllSavedData = useCallback(() => {
    debouncedSaveCalc.cancel();
    debouncedSaveCustomer.cancel();
    clearAllQuadTricksStorage();
    const freshCalc = createDefaultCalculatorState();
    const freshCust = createDefaultCustomerDetails();
    const freshPrefs = createDefaultPreferences();
    setCalculatorState(freshCalc);
    setCustomerDetails(freshCust);
    setSavedEstimates([]);
    setPreferences(freshPrefs);
    setStorageWarning(null);
    setLastSavedAt(freshCalc.updatedAt);
  }, [debouncedSaveCalc, debouncedSaveCustomer]);

  const refreshFromStorageAfterImport = useCallback(
    (nextState?: CalculatorState, nextCustomer?: CustomerDetails) => {
      if (nextState) {
        setCalculatorState(nextState);
        setLastSavedAt(nextState.updatedAt);
      } else {
        setCalculatorState(loadCalculatorState().state);
      }
      if (nextCustomer) {
        setCustomerDetails(nextCustomer);
      } else {
        setCustomerDetails(loadCustomerDetails());
      }
      setSavedEstimates(loadSavedEstimates(STORAGE_KEYS.savedEstimates));
    },
    []
  );

  const dismissStorageWarning = useCallback(() => setStorageWarning(null), []);

  const value: CalculatorContextValue = {
    calculatorState,
    customerDetails,
    savedEstimates,
    preferences,
    customerEstimate,
    lastSavedAt,
    storageWarning,
    wasCorruptedRestored,
    selectService,
    selectPackage,
    toggleAddon,
    setAddonQuantity,
    stepAddonQuantity,
    setMobilePlatform,
    setVideoDurationSeconds,
    setCloudHostingTier,
    setCurrency,
    setProjectNotes,
    updateCustomerDetails,
    saveCurrentEstimate,
    restoreEstimateRecord,
    restoreLastSavedEstimate,
    deleteEstimateById,
    startNewEstimate,
    clearAllSavedData,
    refreshFromStorageAfterImport,
    dismissStorageWarning,
  };

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
};

export function useCalculatorContext(): CalculatorContextValue {
  const ctx = useContext(CalculatorContext);
  if (!ctx) {
    throw new Error('useCalculatorContext must be used inside CalculatorProvider');
  }
  return ctx;
}
