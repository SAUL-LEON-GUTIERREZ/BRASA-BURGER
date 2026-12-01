/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import { MotionConfig } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProductModal } from './components/ProductModal';
import { StoreFooter } from './components/StoreFooter';
import { StoreHeader } from './components/StoreHeader';
import { ToastNotification } from './components/ToastNotification';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { AdminPage } from './pages/AdminPage';
import { PromotionsPage } from './pages/PromotionsPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage, LocationsPage, LoyaltyPage } from './pages/HomePage';
import { KdsPage } from './pages/KdsPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isOperationalView =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/kds');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!isOperationalView && <StoreHeader />}

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={new URLSearchParams(location.search).get("cat") === "promociones" ? <Navigate to="/promociones" replace /> : <CatalogPage />} />
          <Route path="/promociones" element={<PromotionsPage />} />
          <Route path="/locales" element={<LocationsPage />} />
          <Route path="/club" element={<LoyaltyPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pedido/:orderId" element={<OrderTrackingPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/kds" element={<KdsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!isOperationalView && location.pathname !== "/" && <StoreFooter />}
      {!isOperationalView && <WhatsAppFloatingButton />}

      <CartDrawer />
      <ProductModal />
      <ToastNotification />
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <AppShell />
        </HashRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
