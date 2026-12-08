import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CalculatorProvider } from './context/CalculatorContext';
import { AppShell } from './components/layout/AppShell';
import { Calculator } from './pages/Calculator';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Quote } from './pages/Quote';

export const App: React.FC = () => {
  return (
    <CalculatorProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/quote" element={<Quote />} />
            <Route path="/internal" element={<Navigate to="/calculator" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </CalculatorProvider>
  );
};

export default App;
