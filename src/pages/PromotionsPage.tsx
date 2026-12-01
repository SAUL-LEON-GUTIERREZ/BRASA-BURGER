import React, { useState } from 'react';
import { Flame, Tag, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';

export const PromotionsPage: React.FC = () => {
  const products = useAppStore(s => s.products);
  const coupons = useAppStore(s => s.coupons);
  const cart = useAppStore(s => s.cart);
  const applyCoupon = useAppStore(s => s.applyCoupon);
  const appliedCouponCode = useAppStore(s => s.appliedCouponCode);
  const setCartOpen = useAppStore(s => s.setCartOpen);
  const [feedback, setFeedback] = useState('');
  const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.unitTotal, 0);
  const offers = products.filter(p => p.available && (p.category === 'promociones' || p.isLimitedOffer || (p.originalPrice != null && p.originalPrice > p.price)));
  const validCoupons = coupons.filter(c => c.active && (!c.expiresAt || Date.parse(c.expiresAt) >= Date.now()));
  return <main className="brasa-catalog brasa-promotions">
    <div className="brasa-catalog-inner">
      <header className="brasa-promotions-heading">
        <div><p><Flame size={18} aria-hidden="true"/> OFERTAS EXCLUSIVAS</p><h1>Más brasa. <span>Más ahorro.</span></h1><p>Elige tu promoción y disfruta el descuento en tu pedido.</p></div>
        <button type="button" onClick={() => setCartOpen(true)} className="brasa-campaign-cta"><ShoppingBag size={19} aria-hidden="true"/> Ver carrito · {formatPEN(subtotal)}</button>
      </header>
      <section aria-labelledby="brasa-offers-title">
        <h2 id="brasa-offers-title" className="brasa-promo-section-title">Combos y ofertas <small>{offers.length} disponibles</small></h2>
        {offers.length ? <div className="brasa-promo-grid">{offers.map(p => <ProductCard key={p.id} product={p}/>)}</div> : <p className="brasa-promo-empty">No hay ofertas disponibles por el momento.</p>}
      </section>
      <section aria-labelledby="brasa-coupons-title">
        <h2 id="brasa-coupons-title" className="brasa-promo-section-title">Cupones para tu carrito</h2>
        <div className="brasa-coupon-grid">{validCoupons.map(c => {
          const applied = appliedCouponCode === c.code;
          const missing = Math.max(0,c.minSubtotal-subtotal);
          return <article className="brasa-coupon" key={c.id}>
            <div><Tag size={22} aria-hidden="true"/><strong>{c.type === 'percentage' ? c.value+'% OFF' : formatPEN(c.value)+' de descuento'}</strong></div>
            <p>{c.description}</p><code>{c.code}</code>
            <small>Compra mínima: {formatPEN(c.minSubtotal)}{missing > 0 ? ' · Te faltan '+formatPEN(missing) : ''}</small>
            <button type="button" disabled={applied || missing > 0 || !cart.length} onClick={() => {const result = applyCoupon(c.code);setFeedback(result.message);if(result.ok)setCartOpen(true);}}>{applied ? 'Cupón aplicado' : 'Aplicar al carrito'}</button>
          </article>;
        })}</div>
        {!validCoupons.length && <p className="brasa-promo-empty">No hay cupones vigentes.</p>}
        <p role="status">{feedback}</p>
      </section>
      <Link to="/menu" className="brasa-promo-back">Ver carta completa →</Link>
    </div>
  </main>;
};
