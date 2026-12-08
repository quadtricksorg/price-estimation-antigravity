import React from 'react';
import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY_CONFIG } from '../../config/company.config';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print border-t border-border bg-background/90 px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 border-b border-border pb-8 md:grid-cols-[1.25fr_0.75fr_1fr]">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-lg border border-border bg-logo-chip">
                <img
                  src={COMPANY_CONFIG.branding.emblemWebpPath}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 object-contain"
                />
              </span>
              <span className="font-display text-sm font-semibold tracking-[0.18em]">
                QUADTRICKS
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {COMPANY_CONFIG.tagline} Simple, instant project estimates from QuadTricks.
            </p>
            <a
              href={COMPANY_CONFIG.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              Visit quadtricks.in
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>

          <nav aria-label="Footer navigation">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
              Explore
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
              <li>
                <Link to="/" className="text-muted-foreground transition-colors hover:text-foreground">
                  Overview
                </Link>
              </li>
              <li>
                <Link
                  to="/calculator"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Price Calculator
                </Link>
              </li>
              <li>
                <a
                  href={`${COMPANY_CONFIG.websiteUrl}#services`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Portfolio &amp; Case Studies
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
              Contact QuadTricks
            </p>
            <div className="mt-3 space-y-2.5 text-sm">
              <a
                href={`mailto:${COMPANY_CONFIG.email}`}
                className="flex w-fit items-center gap-2 text-foreground/85 transition-colors hover:text-foreground"
              >
                <Mail className="size-4 shrink-0 text-primary" />
                {COMPANY_CONFIG.email}
              </a>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <a
                  href={COMPANY_CONFIG.whatsapp.waMeBaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <MessageCircle className="size-4 shrink-0 text-primary" />
                  {COMPANY_CONFIG.whatsapp.display}
                </a>
                <a
                  href={COMPANY_CONFIG.secondaryPhone.waMeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <MessageCircle className="size-4 shrink-0 text-primary" />
                  {COMPANY_CONFIG.secondaryPhone.display}
                </a>
              </div>
              <p className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {COMPANY_CONFIG.studio.city} · {COMPANY_CONFIG.studio.serviceRegions}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {COMPANY_CONFIG.companyName}. All rights reserved.</p>
          <p className="font-mono text-[11px]">
            Your progress is saved privately on this device
          </p>
        </div>
      </div>
    </footer>
  );
};
