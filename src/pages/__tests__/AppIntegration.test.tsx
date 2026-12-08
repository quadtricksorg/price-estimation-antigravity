import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { createShareableEstimateUrl } from '../../utils/shareUtils';
import { createDefaultCalculatorState } from '../../utils/storage';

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

describe('QuadTricks Estimate UI integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const mem = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', { value: mem, configurable: true, writable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: mem, configurable: true, writable: true });
    window.scrollTo = vi.fn();
  });

  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the Home page cleanly without How It Works, Why QuadTricks, or Team Workspace', () => {
    act(() => {
      root.render(<App />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain("Let's calculate your next big idea.");
    expect(text).toContain('Calculate Your Project');
    expect(text).toContain('Explore Our Services');
    expect(text).toContain('Website Development');
    expect(text).toContain('Web Application Development');
    expect(text).toContain('Mobile Application Development');
    expect(text).toContain('Logo Design & Brand Identity');
    expect(text).toContain('Animation & Promotional Videos');
    expect(text).toContain('Cloud Services & Solutions');
    expect(text).not.toContain('How It Works');
    expect(text).not.toContain('Why QuadTricks');
    expect(text).not.toContain('Team Workspace');
    expect(text).not.toContain('Internal Team Mode');
    expect(text).not.toContain('GBP');
  });

  it('navigates Calculator steps without forcing window.scrollTo and avoids technical export/import labels', () => {
    window.history.pushState({}, '', '/calculator?step=3');
    (window.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    act(() => {
      root.render(<App />);
    });

    const initialText = container.textContent ?? '';
    expect(initialText).toContain('Your progress is automatically saved.');
    expect(initialText).not.toContain('JSON');
    expect(initialText).not.toContain('Export');
    expect(initialText).not.toContain('Import');
    expect(initialText).not.toContain('GBP');

    const incPageBtn = container.querySelector(
      'button[aria-label="Increase quantity for Additional page"]'
    ) as HTMLButtonElement | null;
    expect(incPageBtn).not.toBeNull();

    act(() => {
      incPageBtn!.click();
    });
    act(() => {
      incPageBtn!.click();
    });

    // Toggle Easy content editor (CMS)
    const buttons = Array.from(container.querySelectorAll('button'));
    const cmsCardButton = buttons.find((b) =>
      b.closest('div.rounded-2xl')?.textContent?.includes('Easy content editor')
    );
    expect(cmsCardButton).toBeDefined();
    act(() => {
      cmsCardButton!.click();
    });

    // Total should now be 14,999 + 3,000 + 8,000 = 25,999
    expect(container.textContent).toContain('25,999');

    // Moving to Step 4 should not invoke window.scrollTo(0, ...)
    const step4Btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('View Price Summary')
    );
    expect(step4Btn).toBeDefined();
    act(() => {
      step4Btn!.click();
    });
    expect(window.scrollTo).not.toHaveBeenCalled();

    // Unmount and remount to simulate browser reload
    act(() => {
      root.unmount();
    });
    root = createRoot(container);
    act(() => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('25,999');
  });

  it('redirects /internal cleanly to the single customer-perspective Calculator', () => {
    window.history.pushState({}, '', '/internal');
    act(() => {
      root.render(<App />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Get your project estimate.');
    expect(text).not.toContain('Internal Quotation Builder');
    expect(text).not.toContain('Team Mode');
  });

  it('renders shared estimates on /quote?e=... cleanly and preserves client quote extras', () => {
    const state = createDefaultCalculatorState('INR');
    state.selectedService = 'branding';
    state.selectedPackage = 'standard';
    const { url } = createShareableEstimateUrl(state, {
      origin: 'https://estimate.quadtricks.in',
      includeClientQuoteExtras: true,
      internalSettings: {
        discount: { type: 'percentage', value: 10, label: 'Partner 10%' },
        clientQuotationNotes: 'Includes editable SVG brand guide.',
      },
    });
    const parsedUrl = new URL(url);
    window.history.pushState({}, '', parsedUrl.pathname + parsedUrl.search);

    act(() => {
      root.render(<App />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Shared Estimate');
    expect(text).toContain('Logo Design & Brand Identity');
    expect(text).toContain('8,999');
    expect(text).toContain('Includes editable SVG brand guide.');
  });
});
