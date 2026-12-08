import React from 'react';
import { Calculator, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotFound: React.FC = () => {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="label text-primary">Page Not Found</p>
      <h1 className="font-display mt-3 text-3xl font-bold text-foreground sm:text-4xl">
        Page not found.
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        We couldn&apos;t find that page. Use the buttons below to go back to the calculator or home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/calculator" className="btn-glow">
          <Calculator className="size-4" />
          Open Calculator
        </Link>
        <Link to="/" className="btn-glass">
          <Home className="size-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};
