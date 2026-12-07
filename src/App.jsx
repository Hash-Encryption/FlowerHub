import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LangProvider } from './lib/i18n';
import LandingPage from './pages/LandingPage';
import DemoStudio from './pages/DemoStudio';
import StorefrontPage from './pages/StorefrontPage';
import CashierPage from './pages/CashierPage';
import OwnerPage from './pages/OwnerPage';
import ClaimPage from './pages/ClaimPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<DemoStudio />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/claim/:token" element={<ClaimPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/:slug/cashier" element={<CashierPage />} />
          <Route path="/:slug/owner" element={<OwnerPage />} />
          <Route path="/:slug" element={<StorefrontPage />} />
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}
