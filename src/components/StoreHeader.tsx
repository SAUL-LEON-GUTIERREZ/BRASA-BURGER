import { ShoppingBag, User, X, MapPin, Heart, Utensils, Tag } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { AccountModal } from './AccountModal';
import { BrasaWordmark } from './BrandLogos';

export const StoreHeader: React.FC = () => {
  const location = useLocation();
  const settings = useAppStore((s) => s.settings);
  const promoBarDismissed = useAppStore((s) => s.promoBarDismissed);
  const dismissPromoBar = useAppStore((s) => s.dismissPromoBar);
  const cart = useAppStore((s) => s.cart);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const customers = useAppStore((s) => s.customers);

  const [accountOpen, setAccountOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeCustomer = activeCustomerId
    ? customers.find((c) => c.id === activeCustomerId)
    : null;

  const isPromoActive = location.pathname === '/menu' && new URLSearchParams(location.search).get('cat') === 'promociones';
  const isMenuActive = location.pathname === '/menu' && !isPromoActive;
  const isHomeActive = location.pathname === '/';

  return (
    <>
      {/* Slim Dismissible Promo Bar */}
      {!promoBarDismissed && (
        <div className="bg-[#B91C1C] text-white text-xs py-2 px-4 flex items-center justify-center relative border-b border-black/15">
          <p className="text-center font-semibold tracking-wide pr-6 truncate">
            {settings.topPromoText}
          </p>
          <button
            type="button"
            onClick={dismissPromoBar}
            aria-label="Cerrar barra de promoción"
            className="absolute right-3 p-1 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#100d0c] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Authentic Brand Logo Lockup */}
          <Link to="/" aria-label="BRASA BURGER Inicio" className="shrink-0">
            <BrasaWordmark />
          </Link>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-4 text-sm font-semibold text-[#FFF4E3]/80"
          >
            <Link
              to="/"
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                isHomeActive ? 'text-white underline underline-offset-8 decoration-[#FF651D] decoration-2' : ''
              }`}
            >
              Inicio
            </Link>
            <Link
              to="/menu"
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                isMenuActive ? 'text-white underline underline-offset-8 decoration-[#FF651D] decoration-2' : ''
              }`}
            >
              <Utensils className="inline w-4 h-4 text-[#FF651D] mr-1" aria-hidden="true"/> Carta
            </Link>
            <Link to="/menu?cat=promociones" aria-current={isPromoActive ? "page" : undefined} className={`hover:text-white whitespace-nowrap ${isPromoActive ? "text-white underline underline-offset-8 decoration-[#FF651D] decoration-2" : ""}`}><Tag className="inline w-4 h-4 text-[#FF651D] mr-1" aria-hidden="true"/>Promociones</Link>
            <Link to="/locales" aria-current={location.pathname === "/locales" ? "page" : undefined} className={`hover:text-white whitespace-nowrap ${location.pathname === "/locales" ? "text-white underline underline-offset-8 decoration-[#FF651D] decoration-2" : ""}`}><MapPin className="inline w-4 h-4 text-[#FF651D] mr-1" aria-hidden="true"/>Locales</Link>
            <Link to="/club" aria-current={location.pathname === "/club" ? "page" : undefined} className={`hover:text-white whitespace-nowrap ${location.pathname === "/club" ? "text-white underline underline-offset-8 decoration-[#FF651D] decoration-2" : ""}`}><Heart className="inline w-4 h-4 text-[#FF651D] mr-1" aria-hidden="true"/>Club Brasa</Link>
            <Link
              to="/admin"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Admin Demo
            </Link>
          </nav>

          {/* Zone 3: Account + Cart CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Cuenta Club Brasa"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-[#FFF4E3] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
              <span className="hidden sm:inline">
                {activeCustomer ? activeCustomer.name.split(' ')[0] : 'Ingresar'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrito con ${cartCount} productos`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Carrito</span>
              <span className="font-mono tabular-nums bg-[#181818]/30 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#181818] border-t border-white/15 h-14 px-2 flex items-center justify-around text-[11px] font-semibold text-[#FFF4E3]/80"
      >
        <Link to="/" className="flex flex-col items-center justify-center py-1 px-2 hover:text-white">
          Inicio
        </Link>
        <Link to="/menu" className="flex flex-col items-center justify-center py-1 px-2 hover:text-white">
          Carta
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-lg bg-[#FF651D] text-white font-bold cursor-pointer"
        >
          Carrito ({cartCount})
        </button>
        <Link to="/admin" className="flex flex-col items-center justify-center py-1 px-2 hover:text-white">
          Admin
        </Link>
        <Link to="/kds" className="flex flex-col items-center justify-center py-1 px-2 hover:text-white">
          Cocina
        </Link>
      </nav>

      {accountOpen && <AccountModal onClose={() => setAccountOpen(false)} />}
    </>
  );
};
