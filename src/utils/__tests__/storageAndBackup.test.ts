import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  clearAllQuadTricksStorage,
  createDefaultCalculatorState,
  loadCalculatorState,
  loadInternalSettings,
  loadSavedEstimates,
  safeWriteStorage,
  saveCalculatorState,
  saveEstimateRecord,
  saveInternalSettings,
} from '../storage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('localStorage persistence and saved estimates', () => {
  beforeAll(() => {
    const mem = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mem,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: mem,
      configurable: true,
      writable: true,
    });
  });

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and restores calculator state cleanly across reloads', () => {
    const state = {
      ...createDefaultCalculatorState('USD'),
      selectedService: 'web-app' as const,
      selectedPackage: 'premium' as const,
      selectedAddons: { 'additional-user-role': 2 },
      projectNotes: 'Online booking portal',
    };

    const firstWrite = saveCalculatorState(state);
    expect(firstWrite.ok).toBe(true);

    const restored = loadCalculatorState();
    expect(restored.wasCorrupted).toBe(false);
    expect(restored.hadExistingData).toBe(true);
    expect(restored.state.selectedService).toBe('web-app');
    expect(restored.state.selectedPackage).toBe('premium');
    expect(restored.state.selectedAddons['additional-user-role']).toBe(2);
    expect(restored.state.currency).toBe('USD');
  });

  it('prevents unnecessary duplicate localStorage writes', () => {
    const payload = { version: 1, tag: 'same' };
    expect(safeWriteStorage('test_key', payload).skipped).toBeUndefined();
    expect(safeWriteStorage('test_key', payload).skipped).toBe(true);
  });

  it('recovers gracefully when saved data is unreadable', () => {
    window.localStorage.setItem(STORAGE_KEYS.calculatorState, '{broken_json:::[');
    const loaded = loadCalculatorState();
    expect(loaded.wasCorrupted).toBe(true);
    expect(loaded.state.selectedService).toBe('website');
    expect(loaded.state.selectedPackage).toBe('standard');
  });

  it('saves estimates and clears all stored data cleanly on reset', () => {
    const state = createDefaultCalculatorState('INR');
    state.selectedService = 'cloud';
    saveCalculatorState(state);

    saveEstimateRecord({
      id: 'est-saved-1',
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      label: 'Cloud Production Setup',
      sourceMode: 'customer',
      calculatorState: state,
      cachedTotalInr: 9999,
      cachedMonthlyInr: 3999,
    });

    expect(loadSavedEstimates()).toHaveLength(1);

    saveInternalSettings({
      version: 1,
      updatedAt: new Date().toISOString(),
      customLineItems: [],
      discount: { type: 'percentage', value: 15, label: 'Bundle (15%)' },
      taxEnabled: true,
      taxRate: 0.18,
      priceOverrideInr: null,
      priceOverrideReason: '',
      customDeliveryTimeline: '',
      internalNotes: '',
      clientQuotationNotes: '',
    });
    expect(loadInternalSettings().discount.value).toBe(15);

    clearAllQuadTricksStorage();
    expect(loadSavedEstimates()).toHaveLength(0);
    expect(loadInternalSettings().discount.type).toBe('none');
  });
});
