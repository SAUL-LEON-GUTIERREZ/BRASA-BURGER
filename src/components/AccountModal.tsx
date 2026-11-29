import { Award, ChefHat, LogOut, MapPin, ShieldCheck, X } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';
import { BrasaEmblem } from './BrandLogos';

export const AccountModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const customers = useAppStore((s) => s.customers);
  const orders = useAppStore((s) => s.orders);
  const loginDemoCustomer = useAppStore((s) => s.loginDemoCustomer);
  const logoutCustomer = useAppStore((s) => s.logoutCustomer);

  const activeCustomer = activeCustomerId
    ? customers.find((c) => c.id === activeCustomerId)
    : null;

  const myOrders = activeCustomer
    ? orders.filter((o) => o.customerEmail === activeCustomer.email).slice(0, 4)
    : orders.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181818]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 text-[#181818] shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrasaEmblem className="w-10 h-10 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#FF651D]">Club Brasa · Cuenta Demo</p>
              <h2 id="account-modal-title" className="text-xl font-extrabold">
                {activeCustomer ? activeCustomer.name : 'Invitado en tienda'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cuenta"
            className="p-1.5 rounded-lg text-neutral-500 hover:text-[#181818] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {activeCustomer ? (
          <div className="rounded-xl bg-[#181818] text-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF4E3]">
                <Award className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                Nivel {activeCustomer.tier}
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[#FF651D]">
                {activeCustomer.points} pts
              </span>
            </div>
            <p className="text-xs text-white/75 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FF651D] shrink-0" aria-hidden="true" />
              {activeCustomer.savedAddress}, {activeCustomer.savedDistrict}
            </p>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
              <span>{activeCustomer.ordersCount} pedidos realizados</span>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1 text-[#FF651D] hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Cambiar a Invitado
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FFF4E3] p-4 space-y-3 border border-[#181818]/10">
            <p className="text-sm text-[#181818]">
              Puedes comprar como invitado o iniciar sesión con una cuenta de demostración para probar puntos Club Brasa.
            </p>
            <button
              type="button"
              onClick={() => loginDemoCustomer()}
              className="w-full py-2.5 rounded-lg bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
            >
              Ingresar como Camila Mendoza (Demo)
            </button>
          </div>
        )}

        <div>
          <h3 className="text-xs font-bold text-neutral-500 mb-2">Pedidos recientes</h3>
          <div className="space-y-2">
            {myOrders.map((o) => (
              <Link
                key={o.id}
                to={`/pedido/${o.id}`}
                onClick={onClose}
                className="flex items-center justify-between p-2.5 rounded-lg border border-[#181818]/10 hover:border-[#FF651D] transition-colors"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-[#181818]">{o.orderNumber}</p>
                  <p className="text-xs text-neutral-500">{o.branchName}</p>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums text-[#FF651D]">
                  {formatPEN(o.total)}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#181818]/10 grid grid-cols-2 gap-2.5">
          <Link
            to="/admin"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#181818] text-white text-xs font-semibold hover:bg-neutral-800"
          >
            <ShieldCheck className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
            Panel Admin Demo
          </Link>
          <Link
            to="/kds"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#181818]/20 text-[#181818] text-xs font-semibold hover:border-[#FF651D]"
          >
            <ChefHat className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
            Cocina (KDS)
          </Link>
        </div>
      </div>
    </div>
  );
};
