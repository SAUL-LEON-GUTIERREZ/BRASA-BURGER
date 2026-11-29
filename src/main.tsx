import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Google Maps Demo Key Tier 1 Quota & Auth Guard
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

// Clear any stale dev service worker from earlier preview sessions so fresh bundles always load
if (import.meta.env.DEV && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((registration) => {
        void registration.unregister();
      });
    })
    .catch(() => undefined);
}

const rootEl = document.getElementById('root');
if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    rootEl.innerHTML = `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#FFF4E3;color:#181818;font-family:sans-serif;"><div style="max-width:420px;background:#fff;padding:24px;border-radius:16px;border:1px solid rgba(24,24,24,.15);text-align:center;"><h1 style="margin:0 0 8px;font-size:20px;font-weight:800;">BRASA BURGER</h1><p style="margin:0 0 12px;font-size:14px;color:#525252;">Error al iniciar la aplicación: ${message}</p><button onclick="localStorage.removeItem('brasa-burger-demo-v1');location.reload();" style="background:#FF651D;color:#fff;border:none;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;">Restablecer y recargar</button></div></div>`;
  }
}
