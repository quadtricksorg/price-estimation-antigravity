import React, { useState } from 'react';
import { Calculator, FolderClock, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { COMPANY_CONFIG } from '../../config/company.config';
import { useCalculator } from '../../hooks/useCalculator';
import { CurrencySwitcher } from '../shared/CurrencySwitcher';
import { SavedEstimatesModal } from '../shared/BackupRestoreModal';

export const Navbar: React.FC = () => {
  const { calculatorState, setCurrency, savedEstimates } = useCalculator();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const location = useLocation();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `label min-h-[44px] inline-flex items-center transition-colors ${
      isActive ? '!text-foreground font-semibold' : 'hover:!text-foreground'
    }`;

  return (
    <>
      <header className="no-print fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="glass mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:gap-4 sm:px-4 sm:py-2.5">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-logo-chip">
              <img
                src={COMPANY_CONFIG.branding.emblemWebpPath}
                alt="QuadTricks emblem"
                width={32}
                height={32}
                className="size-7 object-contain"
              />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-display truncate text-xs font-semibold tracking-[0.18em] text-foreground sm:text-sm sm:tracking-[0.26em]">
                QUADTRICKS
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
                Estimate
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/calculator" className={navLinkClass}>
              Calculator
            </NavLink>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <CurrencySwitcher
              value={calculatorState.currency}
              onChange={setCurrency}
              compact
            />

            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="btn-glass !min-h-[44px] !px-3.5 !py-2 !text-xs"
            >
              <FolderClock className="size-4 text-primary" />
              <span>Saved ({savedEstimates.length})</span>
            </button>

            {location.pathname !== '/calculator' && (
              <Link to="/calculator" className="btn-glow !min-h-[44px] !px-5 !py-2 !text-xs">
                <Calculator className="size-4" />
                <span>Calculate</span>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              aria-label={`Open saved estimates (${savedEstimates.length})`}
              className="grid size-11 place-items-center rounded-xl border border-border bg-muted/35 text-foreground cursor-pointer"
            >
              <FolderClock className="size-4 text-primary" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="grid size-11 place-items-center rounded-xl border border-border bg-muted/35 text-foreground cursor-pointer"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="glass-strong mx-auto mt-2 max-w-7xl rounded-2xl p-4 shadow-2xl md:hidden">
            <div className="flex flex-col gap-1.5">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted/40"
              >
                <span>Home</span>
                <span className="font-mono text-[10px] uppercase text-muted-foreground">Overview</span>
              </Link>
              <Link
                to="/calculator"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted/40"
              >
                <span className="flex items-center gap-2">
                  <Calculator className="size-4 text-primary" />
                  Price Calculator
                </span>
                <span className="font-mono text-[10px] uppercase text-primary">4 Steps</span>
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Display Currency
              </span>
              <CurrencySwitcher
                value={calculatorState.currency}
                onChange={setCurrency}
              />
            </div>
          </div>
        )}
      </header>

      <SavedEstimatesModal
        open={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
      />
    </>
  );
};
