import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  ShieldAlert,
  Store,
  Truck,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CashSolLogo,
  MastercardBrandLogo,
  PlinBrandLogo,
  VisaBrandLogo,
  YapeBrandLogo,
} from '../components/BrandLogos';
import { calculateCouponDiscount, calculateOrderTotals } from '../services/restaurant.service';
import { useAppStore } from '../store/useAppStore';
import type { PaymentMethod } from '../types/domain';
import { formatPEN } from '../utils/format';
import { isValidEmail, isValidPeruvianPhone } from '../utils/security';

const SCHEDULE_SLOTS = [
  'Lo antes posible (25–35 min)',
  'Hoy 13:30 – 14:00',
  'Hoy 19:30 – 20:00',
  'Hoy 20:30 – 21:00',
  'Mañana 13:00 – 13:30',
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const cart = useAppStore((s) => s.cart);
  const branches = useAppStore((s) => s.branches);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);
  const setSelectedBranchId = useAppStore((s) => s.setSelectedBranchId);
  const deliveryType = useAppStore((s) => s.deliveryType);
  const setDeliveryType = useAppStore((s) => s.setDeliveryType);
  const selectedDistrict = useAppStore((s) => s.selectedDistrict);
  const setSelectedDistrict = useAppStore((s) => s.setSelectedDistrict);
  const coupons = useAppStore((s) => s.coupons);
  const appliedCouponCode = useAppStore((s) => s.appliedCouponCode);
  const settings = useAppStore((s) => s.settings);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const customers = useAppStore((s) => s.customers);
  const redeemPoints = useAppStore((s) => s.redeemPoints);
  const loginDemoCustomer = useAppStore((s) => s.loginDemoCustomer);
  const logoutCustomer = useAppStore((s) => s.logoutCustomer);
  const placeOrder = useAppStore((s) => s.placeOrder);

  const activeCustomer = activeCustomerId
    ? customers.find((c) => c.id === activeCustomerId)
    : undefined;

  const [customerName, setCustomerName] = useState(activeCustomer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(activeCustomer?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(activeCustomer?.email || '');
  const [address, setAddress] = useState(activeCustomer?.savedAddress || '');
  const [reference, setReference] = useState('');
  const [scheduledFor, setScheduledFor] = useState(SCHEDULE_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');
  const [cashTendered, setCashTendered] = useState('100');
  const [demoCardLast4, setDemoCardLast4] = useState('4242');
  const [formError, setFormError] = useState<string | null>(null);

  const activeBranches = branches.filter((b) => b.active);
  const branch = activeBranches.find((b) => b.id === selectedBranchId) || activeBranches[0] || branches[0];

  const subtotal = cart.reduce((acc, item) => acc + item.unitTotal * item.quantity, 0);
  const activeCoupon = coupons.find((c) => c.code === appliedCouponCode && c.active);
  const couponDiscount = calculateCouponDiscount(activeCoupon, subtotal);
  const maxRedeemPoints = activeCustomer ? Math.min(activeCustomer.points, 200) : 0;
  const pointsDiscount =
    redeemPoints && activeCustomer
      ? Number((maxRedeemPoints * settings.pointRedeemValueSoles).toFixed(2))
      : 0;

  const totals = calculateOrderTotals({
    subtotal,
    discount: couponDiscount,
    pointsDiscount,
    deliveryType,
    branchDeliveryFee: branch.deliveryFee,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    igvRate: settings.igvRate,
  });

  if (cart.length === 0) {
    return (
      <main className="min-h-[70vh] bg-[#FFF4E3] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#181818]/10 p-8 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-[#181818]">No tienes productos en tu carrito</h1>
          <p className="text-sm text-neutral-600">
            Agrega hamburguesas, combos o bebidas desde nuestra carta para continuar con el pedido.
          </p>
          <Link
            to="/menu"
            className="inline-block px-6 py-3 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615]"
          >
            Ir a la carta
          </Link>
        </div>
      </main>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 3) {
      setFormError('Ingresa tu nombre completo (mínimo 3 caracteres).');
      return;
    }
    if (!isValidPeruvianPhone(customerPhone)) {
      setFormError('Ingresa un celular peruano válido de 9 dígitos (ej. 987654321).');
      return;
    }
    if (!isValidEmail(customerEmail)) {
      setFormError('Ingresa un correo electrónico válido para tu boleta.');
      return;
    }
    if (deliveryType === 'delivery' && address.trim().length < 6) {
      setFormError('Ingresa la dirección exacta de entrega en Lima.');
      return;
    }
    if (paymentMethod === 'efectivo') {
      const cashNum = Number(cashTendered);
      if (!Number.isFinite(cashNum) || cashNum < totals.total) {
        setFormError(`El monto en efectivo debe ser al menos ${formatPEN(totals.total)}.`);
        return;
      }
    }

    const created = placeOrder({
      customerName,
      customerPhone,
      customerEmail,
      address,
      reference,
      scheduledFor,
      paymentMethod,
      cashTendered: paymentMethod === 'efectivo' ? Number(cashTendered) : undefined,
      cardLast4: paymentMethod === 'tarjeta' ? demoCardLast4 : undefined,
    });

    navigate(`/pedido/${created.id}`);
  };

  return (
    <main className="min-h-screen bg-[#FFF4E3] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#B91C1C]">Finalizar compra</p>
            <h1 className="text-3xl font-extrabold text-[#181818]">Checkout y Confirmación</h1>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#181818] text-[#FFF4E3] text-xs font-medium">
            <ShieldAlert className="w-4 h-4 text-[#FF651D] shrink-0" aria-hidden="true" />
            <span>Entorno demostrativo · No procesa pagos ni tarjetas reales</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Delivery or Pickup + Branch */}
            <section className="bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#181818]">1. Modalidad y Sucursal</h2>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-bold cursor-pointer ${
                    deliveryType === 'delivery'
                      ? 'border-[#FF651D] bg-[#FFF4E3]/70 text-[#181818]'
                      : 'border-[#181818]/12 text-neutral-600'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                  Delivery a domicilio
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-bold cursor-pointer ${
                    deliveryType === 'pickup'
                      ? 'border-[#FF651D] bg-[#FFF4E3]/70 text-[#181818]'
                      : 'border-[#181818]/12 text-neutral-600'
                  }`}
                >
                  <Store className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                  Recojo en tienda
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="chk-branch" className="block text-xs font-bold text-[#181818] mb-1">
                    Sucursal que prepara tu pedido
                  </label>
                  <select
                    id="chk-branch"
                    value={branch.id}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full rounded-xl border border-[#181818]/15 px-3 py-2.5 text-sm bg-white focus:border-[#FF651D] focus:outline-none"
                  >
                    {activeBranches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.estimatedMinutes} min)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chk-schedule" className="block text-xs font-bold text-[#181818] mb-1">
                    Programación de entrega
                  </label>
                  <div className="relative">
                    <Clock
                      className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <select
                      id="chk-schedule"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="w-full rounded-xl border border-[#181818]/15 pl-9 pr-3 py-2.5 text-sm bg-white focus:border-[#FF651D] focus:outline-none"
                    >
                      {SCHEDULE_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {deliveryType === 'delivery' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label htmlFor="chk-district" className="block text-xs font-bold text-[#181818] mb-1">
                      Distrito de reparto
                    </label>
                    <select
                      id="chk-district"
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full rounded-xl border border-[#181818]/15 px-3 py-2.5 text-sm bg-white focus:border-[#FF651D] focus:outline-none"
                    >
                      {branch.zones.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="chk-address" className="block text-xs font-bold text-[#181818] mb-1">
                      Dirección exacta (Calle / Av. / Dpto)
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ej. Av. Larco 645, Dpto 401"
                      className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm focus:border-[#FF651D] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="chk-ref" className="block text-xs font-bold text-[#181818] mb-1">
                      Referencia para el motorizado (opcional)
                    </label>
                    <input
                      id="chk-ref"
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Frente al parque, edificio portón negro..."
                      className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm focus:border-[#FF651D] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#FFF4E3]/70 border border-[#181818]/10 flex items-start gap-2.5 text-xs text-[#181818]">
                  <MapPin className="w-4 h-4 text-[#FF651D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Recojo en {branch.name}</p>
                    <p className="text-neutral-600 mt-0.5">
                      {branch.address} · Horario: {branch.hours}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Step 2: Customer Data (Guest or Demo Account) */}
            <section className="bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#181818]">2. Tus datos</h2>
                {activeCustomer ? (
                  <button
                    type="button"
                    onClick={logoutCustomer}
                    className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    Cambiar a compra como invitado
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      loginDemoCustomer();
                      const c = customers[0];
                      setCustomerName(c.name);
                      setCustomerPhone(c.phone);
                      setCustomerEmail(c.email);
                      setAddress(c.savedAddress);
                    }}
                    className="text-xs font-semibold text-[#FF651D] hover:underline cursor-pointer"
                  >
                    Autocompletar cuenta Club Brasa (Demo)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs font-bold text-[#181818] mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nombre y apellido"
                    className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm focus:border-[#FF651D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-bold text-[#181818] mb-1">
                    Celular (Perú 9 dígitos)
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="987654321"
                    className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm font-mono focus:border-[#FF651D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs font-bold text-[#181818] mb-1">
                    Correo para comprobante
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="correo@ejemplo.pe"
                    className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm focus:border-[#FF651D] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 3: Payment Methods (Demo) */}
            <section className="bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#181818]">3. Método de pago (Simulado)</h2>
                <Lock className="w-4 h-4 text-neutral-400" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    id: 'yape' as const,
                    label: 'Yape',
                    logo: <YapeBrandLogo className="h-7" />,
                  },
                  {
                    id: 'plin' as const,
                    label: 'Plin',
                    logo: <PlinBrandLogo className="h-7" />,
                  },
                  {
                    id: 'tarjeta' as const,
                    label: 'Tarjeta',
                    logo: (
                      <div className="flex items-center gap-1">
                        <VisaBrandLogo className="h-5" />
                        <MastercardBrandLogo className="h-5" />
                      </div>
                    ),
                  },
                  {
                    id: 'efectivo' as const,
                    label: 'Efectivo',
                    logo: <CashSolLogo className="h-7" />,
                  },
                ].map((m) => {
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        active
                          ? 'border-[#FF651D] bg-[#FFF4E3]/80 text-[#181818] shadow-sm'
                          : 'border-[#181818]/12 text-neutral-600 hover:border-[#181818]/30 bg-white'
                      }`}
                    >
                      {m.logo}
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {(paymentMethod === 'yape' || paymentMethod === 'plin') && (
                <div className="p-4 rounded-xl bg-[#FFF4E3]/60 border border-[#181818]/10 flex flex-col sm:flex-row items-center gap-4">
                  {/* Clean SVG QR placeholder for demo */}
                  <div className="w-24 h-24 rounded-lg bg-white p-2 border border-[#181818]/15 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 64 64" className="w-full h-full text-[#181818]" aria-hidden="true">
                      <rect x="4" y="4" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="10" y="10" width="8" height="8" fill="currentColor" />
                      <rect x="40" y="4" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="46" y="10" width="8" height="8" fill="currentColor" />
                      <rect x="4" y="40" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="10" y="46" width="8" height="8" fill="currentColor" />
                      <rect x="30" y="28" width="8" height="8" fill="#FF651D" />
                      <rect x="44" y="34" width="12" height="6" fill="currentColor" />
                      <rect x="32" y="44" width="10" height="14" fill="currentColor" />
                      <rect x="48" y="46" width="10" height="12" fill="currentColor" />
                    </svg>
                  </div>
                  <div className="text-xs space-y-1.5">
                    <div className="flex items-center gap-2">
                      {paymentMethod === 'yape' ? (
                        <YapeBrandLogo className="h-6" />
                      ) : (
                        <PlinBrandLogo className="h-6" />
                      )}
                      <p className="font-bold text-[#181818]">
                        Pago demostrativo con {paymentMethod.toUpperCase()}
                      </p>
                    </div>
                    <p className="text-neutral-600">
                      Número comercial ficticio: <strong className="font-mono">999-888-777</strong> (BRASA BURGER S.A.C.).
                    </p>
                    <p className="text-neutral-500">
                      Al confirmar el pedido se generará un código de operación simulado sin efectuar cargos reales.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'tarjeta' && (
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#181818]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-neutral-600">
                      Simulación de pasarela (Culqi / Niubiz). <strong>No ingreses tarjetas reales</strong>.
                    </p>
                    <div className="flex items-center gap-1.5">
                      <VisaBrandLogo className="h-5" />
                      <MastercardBrandLogo className="h-5" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="demo-card" className="block text-[11px] font-bold mb-1">
                        Últimos 4 dígitos (Demo)
                      </label>
                      <input
                        id="demo-card"
                        type="text"
                        maxLength={4}
                        value={demoCardLast4}
                        onChange={(e) => setDemoCardLast4(e.target.value.replace(/\D/g, ''))}
                        className="w-full rounded-lg border border-[#181818]/15 px-3 py-2 text-sm font-mono bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Red</label>
                      <input
                        type="text"
                        readOnly
                        value="Visa / Mastercard Demo"
                        className="w-full rounded-lg border border-[#181818]/10 px-3 py-2 text-xs bg-neutral-100 text-neutral-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'efectivo' && (
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#181818]/10 space-y-2">
                  <label htmlFor="cash-tendered" className="block text-xs font-bold text-[#181818]">
                    ¿Con cuánto pagas al recibir? (S/)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="cash-tendered"
                      type="number"
                      min={Math.ceil(totals.total)}
                      step="1"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      className="w-36 rounded-lg border border-[#181818]/15 px-3 py-2 text-sm font-mono bg-white"
                    />
                    <span className="text-xs text-neutral-600 font-mono tabular-nums">
                      Vuelto estimado:{' '}
                      <strong>
                        {formatPEN(Math.max(0, Number(cashTendered || 0) - totals.total))}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Summary Column */}
          <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-[#181818]">Resumen del pedido</h2>

            <ul className="divide-y divide-[#181818]/8 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {cart.map((item) => (
                <li key={item.cartItemId} className="py-2.5 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold text-[#181818]">
                      <span className="font-mono text-xs text-[#FF651D] mr-1">{item.quantity}x</span>
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">{item.variantName}</p>
                    {item.removedIngredients.length > 0 && (
                      <p className="text-[11px] text-[#B91C1C]">
                        Sin {item.removedIngredients.join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                    {formatPEN(item.unitTotal * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-[#181818]/10 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPEN(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Descuentos ({activeCoupon?.code || 'Club Brasa'})</span>
                  <span className="font-mono tabular-nums">-{formatPEN(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>{deliveryType === 'delivery' ? 'Envío delivery' : 'Recojo en tienda'}</span>
                <span className="font-mono tabular-nums">
                  {totals.deliveryFee === 0 ? 'Gratis' : formatPEN(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>IGV incluido (18%)</span>
                <span className="font-mono tabular-nums">{formatPEN(totals.igvIncluded)}</span>
              </div>
              <div className="pt-2 border-t border-[#181818]/10 flex justify-between text-lg font-extrabold text-[#181818]">
                <span>Total a pagar</span>
                <span className="font-mono tabular-nums text-[#FF651D]">{formatPEN(totals.total)}</span>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-xs font-semibold text-[#B91C1C] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF651D] py-3.5 text-sm font-bold text-white hover:bg-[#e55615] transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Confirmar pedido demostrativo</span>
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
};
