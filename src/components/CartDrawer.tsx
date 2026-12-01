import { ArrowRight, Flame, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { calculateCouponDiscount, calculateOrderTotals } from '../services/restaurant.service';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';
import { OptimizedImage } from './OptimizedImage';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const isCartOpen = useAppStore((s) => s.isCartOpen);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const cart = useAppStore((s) => s.cart);
  const products = useAppStore((s) => s.products);
  const branches = useAppStore((s) => s.branches);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);
  const deliveryType = useAppStore((s) => s.deliveryType);
  const setDeliveryType = useAppStore((s) => s.setDeliveryType);
  const coupons = useAppStore((s) => s.coupons);
  const appliedCouponCode = useAppStore((s) => s.appliedCouponCode);
  const applyCoupon = useAppStore((s) => s.applyCoupon);
  const removeCoupon = useAppStore((s) => s.removeCoupon);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const removeCartItem = useAppStore((s) => s.removeCartItem);
  const addToCart = useAppStore((s) => s.addToCart);
  const settings = useAppStore((s) => s.settings);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const customers = useAppStore((s) => s.customers);
  const redeemPoints = useAppStore((s) => s.redeemPoints);
  const setRedeemPoints = useAppStore((s) => s.setRedeemPoints);

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isCartOpen) return null;

  const branch = branches.find((b) => b.id === selectedBranchId) || branches[0];
  const subtotal = cart.reduce((acc, item) => acc + item.unitTotal * item.quantity, 0);
  const activeCoupon = coupons.find((c) => c.code === appliedCouponCode && c.active);
  const couponDiscount = calculateCouponDiscount(activeCoupon, subtotal);

  const activeCustomer = activeCustomerId
    ? customers.find((c) => c.id === activeCustomerId)
    : undefined;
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

  const missingForFreeDelivery = Math.max(
    0,
    Number((settings.freeDeliveryThreshold - (subtotal - totals.discount)).toFixed(2))
  );

  // Quick upsell items not already in cart
  const cartProductIds = new Set(cart.map((c) => c.productId));
  const upsellItems = products
    .filter(
      (p) =>
        p.available &&
        !cartProductIds.has(p.id) &&
        (p.category === 'acompanamientos' || p.category === 'bebidas' || p.category === 'postres')
    )
    .slice(0, 3);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setCouponInput('');
  };

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181818]/70"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      onClick={() => setCartOpen(false)}
    >
      <aside
        className="brasa-cart-drawer w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#181818] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FF651D]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Tu Pedido</h2>
            <span className="font-mono text-xs text-[#FFF4E3]/80 tabular-nums">
              ({cart.reduce((s, i) => s + i.quantity, 0)} ítems)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Cerrar carrito"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode toggle inside cart */}
        <div className="px-5 py-3 bg-[#FFF4E3] border-b border-[#181818]/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#181818]/10">
            <button
              type="button"
              onClick={() => setDeliveryType('delivery')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                deliveryType === 'delivery'
                  ? 'bg-[#181818] text-white'
                  : 'text-neutral-600 hover:text-[#181818]'
              }`}
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={() => setDeliveryType('pickup')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                deliveryType === 'pickup'
                  ? 'bg-[#181818] text-white'
                  : 'text-neutral-600 hover:text-[#181818]'
              }`}
            >
              Recojo en tienda
            </button>
          </div>
          <span className="text-xs font-medium text-[#181818] truncate">{branch.district}</span>
        </div>

        {/* Free delivery progress */}
        {deliveryType === 'delivery' && cart.length > 0 && (
          <div className="px-5 py-2.5 bg-neutral-50 border-b border-[#181818]/8 text-xs text-neutral-700 shrink-0">
            {missingForFreeDelivery > 0 ? (
              <span>
                Te faltan <strong className="font-mono text-[#FF651D]">{formatPEN(missingForFreeDelivery)}</strong> para{' '}
                <strong>delivery gratis</strong>.
              </span>
            ) : (
              <span className="font-semibold text-emerald-700">
                ¡Tienes envío gratis activado en este pedido!
              </span>
            )}
          </div>
        )}

        {/* Items list */}
        <div className="brasa-cart-items flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#FFF4E3] flex items-center justify-center mb-4">
                <Flame className="w-8 h-8 text-[#FF651D]" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#181818]">Tu parrilla está vacía</h3>
              <p className="mt-1 text-sm text-neutral-500 max-w-xs">
                Elige una hamburguesa clásica, premium o arma un combo familiar para empezar.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/menu');
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
              >
                Explorar el menú
              </button>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={item.cartItemId}
                    className="flex gap-3 p-3 rounded-xl border border-[#181818]/10 bg-white"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#F5EFE6]">
                      <OptimizedImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-[#181818] leading-snug">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.cartItemId)}
                          aria-label={`Quitar ${item.name}`}
                          className="p-1 text-neutral-400 hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">{item.variantName}</p>
                      {item.removedIngredients.length > 0 && (
                        <p className="text-[11px] text-[#B91C1C] mt-0.5">
                          Sin: {item.removedIngredients.join(', ')}
                        </p>
                      )}
                      {item.addedExtras.length > 0 && (
                        <p className="text-[11px] text-neutral-600 mt-0.5">
                          Extras: {item.addedExtras.map((e) => e.name).join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="text-[11px] italic text-neutral-500 mt-0.5">
                          Nota: {item.notes}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center border border-[#181818]/15 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, -1)}
                            aria-label="Disminuir"
                            className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, 1)}
                            aria-label="Aumentar"
                            className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums text-[#181818]">
                          {formatPEN(item.unitTotal * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Cross-sell Upsell */}
              {upsellItems.length > 0 && (
                <div className="pt-3 border-t border-[#181818]/10">
                  <p className="text-xs font-bold text-[#181818] mb-2">
                    ¿Acompañas tu pedido con algo más?
                  </p>
                  <div className="space-y-2">
                    {upsellItems.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-[#FFF4E3]/50 border border-[#181818]/8"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded overflow-hidden shrink-0">
                            <OptimizedImage src={u.image} alt={u.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#181818] truncate">{u.name}</p>
                            <p className="text-xs font-mono tabular-nums text-neutral-600">{formatPEN(u.price)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              productId: u.id,
                              name: u.name,
                              image: u.image,
                              basePrice: u.price,
                              variantId: u.variants[0]?.id || 'std',
                              variantName: u.variants[0]?.name || 'Estándar',
                              variantPriceDelta: u.variants[0]?.priceDelta || 0,
                              removedIngredients: [],
                              addedExtras: [],
                              notes: '',
                              quantity: 1,
                              unitTotal: Number(
                                (u.price + (u.variants[0]?.priceDelta || 0)).toFixed(2)
                              ),
                            })
                          }
                          className="px-2.5 py-1 rounded-md bg-[#181818] text-white text-xs font-semibold hover:bg-[#FF651D] shrink-0 cursor-pointer"
                        >
                          + Agregar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coupon Input */}
              <div className="pt-3 border-t border-[#181818]/10">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag
                      className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Cupón (ej. BIENVENIDO15)"
                      aria-label="Código de cupón"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#181818]/15 text-xs font-mono uppercase focus:border-[#FF651D] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-[#181818] text-white text-xs font-bold hover:bg-neutral-800 cursor-pointer"
                  >
                    Aplicar
                  </button>
                </form>
                {activeCoupon && (
                  <div className="mt-2 flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                    <span>
                      Cupón <strong>{activeCoupon.code}</strong> activo
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="underline font-semibold cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                )}
                {couponFeedback && !activeCoupon && (
                  <p
                    className={`mt-1.5 text-xs ${
                      couponFeedback.ok ? 'text-emerald-700' : 'text-[#B91C1C]'
                    }`}
                  >
                    {couponFeedback.msg}
                  </p>
                )}
              </div>

              {/* Club Brasa Points Redemption */}
              {activeCustomer && maxRedeemPoints >= 50 && (
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#FF651D]/30 bg-[#FFF4E3]/60 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-[#181818]">
                      Canjear {maxRedeemPoints} pts Club Brasa
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      Descuento inmediato de{' '}
                      {formatPEN(maxRedeemPoints * settings.pointRedeemValueSoles)}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={redeemPoints}
                    onChange={(e) => setRedeemPoints(e.target.checked)}
                    className="w-4 h-4 accent-[#FF651D]"
                  />
                </label>
              )}
            </>
          )}
        </div>

        {/* Summary & Checkout CTA */}
        {cart.length > 0 && (
          <div className="brasa-cart-summary border-t border-[#181818]/10 bg-neutral-50 p-5 space-y-2.5 shrink-0">
            <div className="flex justify-between text-xs text-neutral-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatPEN(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                <span>Descuentos aplicados</span>
                <span className="font-mono tabular-nums">-{formatPEN(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-neutral-600">
              <span>{deliveryType === 'delivery' ? 'Delivery' : 'Recojo en tienda'}</span>
              <span className="font-mono tabular-nums">
                {totals.deliveryFee === 0 ? 'Gratis' : formatPEN(totals.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[#181818] pt-2 border-t border-[#181818]/10">
              <span>Total (inc. IGV)</span>
              <span className="font-mono tabular-nums">{formatPEN(totals.total)}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF651D] py-3.5 text-sm font-bold text-white hover:bg-[#e55615] transition-colors cursor-pointer"
            >
              <span>Continuar al pago</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
