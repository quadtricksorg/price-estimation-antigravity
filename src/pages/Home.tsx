import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Mail,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { COMPANY_CONFIG } from '../config/company.config';
import { PRICING_CONFIG } from '../config/pricing.config';
import { useCalculator } from '../hooks/useCalculator';
import type { ServiceId } from '../types/pricing';
import { formatCurrency } from '../utils/currencyFormatter';
import { ServiceGrid } from '../components/pricing/ServiceGrid';

export const Home: React.FC = () => {
  const { calculatorState, selectService } = useCalculator();
  const navigate = useNavigate();

  const handleChooseService = (serviceId: ServiceId) => {
    selectService(serviceId);
    navigate('/calculator?step=2');
  };

  const packageHighlights = [
    {
      tier: 'Starter',
      badge: 'Quick Launch',
      desc: 'Great for getting started fast with everything essential included.',
      examplePrice: PRICING_CONFIG.services.website.packages.starter.basePriceInr,
      exampleLabel: 'Websites starting from',
      features: ['Fast delivery', 'Works great on phones & computers', 'Clear fixed price'],
    },
    {
      tier: 'Standard',
      badge: 'MOST POPULAR',
      popular: true,
      desc: 'Custom-made design and extra features built for growing businesses.',
      examplePrice: PRICING_CONFIG.services.website.packages.standard.basePriceInr,
      exampleLabel: 'Websites starting from',
      features: ['Custom design & layout', 'Helpful business features', 'Best value for money'],
    },
    {
      tier: 'Premium',
      badge: 'Complete Package',
      desc: 'Our highest level of visual design, extra features, and full launch care.',
      examplePrice: PRICING_CONFIG.services.website.packages.premium.basePriceInr,
      exampleLabel: 'Websites starting from',
      features: ['Unique brand look', 'Extra features & quality checks', 'Priority launch help'],
    },
  ];

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-14 lg:pb-24 lg:pt-20">
        <div className="max-w-4xl">
          <p className="label fade-up flex items-center gap-2 !tracking-[0.2em]">
            <span className="inline-block size-2 animate-pulse rounded-full bg-primary" />
            {COMPANY_CONFIG.tagline}
          </p>

          <h1
            className="font-display fade-up mt-5 text-[2.1rem] font-extrabold leading-[1.02] min-[400px]:text-4xl sm:text-6xl lg:text-7xl"
            style={{ animationDelay: '90ms' }}
          >
            <span className="text-chrome">Let&apos;s calculate</span>{' '}
            <span className="text-foreground">your next</span>{' '}
            <span className="text-primary">big idea</span>.
          </h1>

          <p
            className="fade-up mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={{ animationDelay: '180ms' }}
          >
            {COMPANY_CONFIG.heroSubheadline} Download a neat PDF quote, save your choices, or send your details to us on WhatsApp in one tap.
          </p>

          <div
            className="fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: '260ms' }}
          >
            <Link to="/calculator" className="btn-glow w-full sm:w-auto">
              <Calculator className="size-4" />
              <span>Calculate Your Project</span>
              <ArrowRight className="size-4" />
            </Link>

            <a href="#services" className="btn-glass w-full sm:w-auto">
              <span>Explore Our Services</span>
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Six Service Categories */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="label text-primary">Our Services</p>
            <h2 className="font-display mt-2 text-2xl font-bold text-foreground sm:text-4xl">
              Six services with clear pricing.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Choose any service below to open the calculator and compare Starter, Standard, and Premium packages.
            </p>
          </div>
          <Link to="/calculator" className="btn-glass self-start sm:self-auto">
            Open Price Calculator
          </Link>
        </div>

        <ServiceGrid
          currency={calculatorState.currency}
          onSelectService={handleChooseService}
          actionLabel="Estimate this service"
        />
      </section>

      {/* Package Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="mb-8">
          <p className="label text-primary">Packages</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-foreground sm:text-3xl">
            Simple packages for every stage.
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {packageHighlights.map((item) => (
            <div
              key={item.tier}
              className={`qt-card flex flex-col justify-between p-6 ${
                item.popular ? '!border-primary/60 bg-primary/[0.07]' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-foreground">{item.tier}</h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                      item.popular
                        ? 'bg-primary/20 text-primary ring-1 ring-primary/40'
                        : 'border border-border bg-muted/40 text-muted-foreground'
                    }`}
                  >
                    {item.popular && <Sparkles className="size-3" />}
                    {item.badge}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                <div className="mt-4 border-y border-border/80 py-3">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {item.exampleLabel}
                  </span>
                  <p className="font-display text-2xl font-bold text-foreground">
                    {formatCurrency(item.examplePrice, calculatorState.currency)}
                  </p>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-foreground/90">
                  {item.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="size-4 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/calculator" className={`mt-6 w-full ${item.popular ? 'btn-glow' : 'btn-glass'}`}>
                Compare All Packages
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA Section */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="qt-card relative overflow-hidden p-6 sm:p-10">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <p className="label text-primary">Get In Touch</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-foreground sm:text-4xl">
                Let&apos;s build tomorrow.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Build your estimate in the calculator or message our Kochi team directly on WhatsApp. We reply within one working day.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={COMPANY_CONFIG.whatsapp.waMeBaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glow"
                >
                  <MessageCircle className="size-4" />
                  <span>Contact QuadTricks on WhatsApp</span>
                </a>
                <Link to="/calculator" className="btn-glass">
                  <Calculator className="size-4" />
                  <span>Start Estimate</span>
                </Link>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-background/70 p-5 text-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
                Contact Details
              </p>
              <a
                href={`mailto:${COMPANY_CONFIG.email}`}
                className="flex min-h-[44px] items-center gap-2.5 text-foreground hover:text-primary"
              >
                <Mail className="size-4 text-primary" />
                <span>{COMPANY_CONFIG.email}</span>
              </a>
              <a
                href={COMPANY_CONFIG.whatsapp.waMeBaseUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center gap-2.5 text-foreground hover:text-primary"
              >
                <MessageCircle className="size-4 text-primary" />
                <span>{COMPANY_CONFIG.whatsapp.display}</span>
              </a>
              <p className="text-xs text-muted-foreground">
                {COMPANY_CONFIG.studio.fullAddress}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
