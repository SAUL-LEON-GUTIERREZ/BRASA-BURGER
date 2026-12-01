import { Check, Flame, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';
import { sanitizeText } from '../utils/security';
import { OptimizedImage } from './OptimizedImage';

export const ProductModal: React.FC = () => {
  const productId = useAppStore((s) => s.customizingProductId);
  const products = useAppStore((s) => s.products);
  const setCustomizingProductId = useAppStore((s) => s.setCustomizingProductId);
  const addToCart = useAppStore((s) => s.addToCart);

  const product = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  );

  const dialogRef = useRef<HTMLDivElement>(null);
  const [variantId, setVariantId] = useState<string>('');
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setVariantId(product.variants[0]?.id || 'std');
      setRemovedIngredients([]);
      setSelectedExtraIds([]);
      setNotes('');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCustomizingProductId(null);
      if (e.key !== 'Tab') return;
      const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex="0"]') || []);
      const first = nodes[0], last = nodes[nodes.length-1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; previous?.focus(); };
  }, [product, setCustomizingProductId]);

  if (!product) return null;

  const selectedVariant = product.variants.find((v) => v.id === variantId) ||
    product.variants[0] || { id: 'std', name: 'Estándar', priceDelta: 0 };

  const addedExtras = product.extras.filter((ex) => selectedExtraIds.includes(ex.id));
  const extrasSum = addedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const unitTotal = Number((product.price + selectedVariant.priceDelta + extrasSum).toFixed(2));
  const lineTotal = Number((unitTotal * quantity).toFixed(2));

  const crossSellProducts = product.crossSellIds
    .map((id) => products.find((p) => p.id === id && p.available))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const toggleIngredient = (name: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (!product.available) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      basePrice: product.price,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      variantPriceDelta: selectedVariant.priceDelta,
      removedIngredients,
      addedExtras: addedExtras.map((e) => ({ id: e.id, name: e.name, price: e.price })),
      notes: sanitizeText(notes, 160),
      quantity,
      unitTotal,
    });
    setCustomizingProductId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#181818]/75 p-0 sm:p-4"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={() => setCustomizingProductId(null)}
    >
      <div
        className="brasa-customizer w-full max-w-2xl max-h-[92vh] bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image + close */}
        <div className="brasa-customizer-visual relative h-56 sm:h-64 bg-[#181818] shrink-0">
          <OptimizedImage
            src={product.image}
            alt={product.name}
            priority
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818]/85 via-[#181818]/20 to-transparent" />
          <button
            type="button"
            onClick={() => setCustomizingProductId(null)}
            aria-label="Cerrar personalización"
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#181818]/80 text-white flex items-center justify-center hover:bg-[#181818] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex items-center gap-2 text-xs text-[#FFF4E3]/80">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.calories} kcal</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.prepMinutes} min</span>
            </div>
            <h2 id="product-modal-title" className="mt-1 text-2xl font-extrabold leading-tight">
              {product.name}
            </h2>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="brasa-customizer-options flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin">
          <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>

          {/* Variants / Sizes */}
          {product.variants.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-[#181818]">Elige tu tamaño o presentación</h3>
                <span className="text-xs font-medium text-[#B91C1C]">Obligatorio</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setVariantId(variant.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#FF651D] bg-[#FFF4E3]/60 text-[#181818]'
                          : 'border-[#181818]/12 hover:border-[#181818]/30'
                      }`}
                    >
                      <span className="text-sm font-semibold">{variant.name}</span>
                      <span className="text-xs font-mono tabular-nums font-bold text-[#FF651D]">
                        {variant.priceDelta > 0 ? `+${formatPEN(variant.priceDelta)}` : 'Base'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Removable Ingredients */}
          {product.ingredients.some((i) => i.removable) && (
            <section>
              <h3 className="text-sm font-bold text-[#181818] mb-2.5">
                Personaliza ingredientes (desmarca para retirar)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.ingredients.map((ing) => {
                  const isRemoved = removedIngredients.includes(ing.name);
                  const included = !isRemoved;
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      aria-pressed={included}
                      disabled={!ing.removable}
                      onClick={() => ing.removable && toggleIngredient(ing.name)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left text-sm transition-colors ${
                        !ing.removable
                          ? 'border-[#181818]/10 bg-neutral-50 text-neutral-500 cursor-default'
                          : included
                          ? 'border-[#181818]/15 bg-white text-[#181818] cursor-pointer hover:border-[#FF651D]'
                          : 'border-[#B91C1C]/30 bg-[#B91C1C]/5 text-[#B91C1C] line-through cursor-pointer'
                      }`}
                    >
                      <span>{ing.name}</span>
                      {ing.removable ? (
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center ${
                            included ? 'bg-[#181818] text-white' : 'border border-[#B91C1C]'
                          }`}
                        >
                          {included && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                      ) : (
                        <span className="text-[11px] text-neutral-400">Base</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Extras */}
          {product.extras.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-[#181818] mb-2.5">
                Agrega extras a la brasa (opcional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.extras.map((extra) => {
                  const selected = selectedExtraIds.includes(extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleExtra(extra.id)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#FF651D] bg-[#FFF4E3]/70 text-[#181818]'
                          : 'border-[#181818]/12 hover:border-[#181818]/30'
                      }`}
                    >
                      <span className="font-medium">{extra.name}</span>
                      <span className="font-mono text-xs tabular-nums font-bold text-[#FF651D]">
                        +{formatPEN(extra.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Kitchen Note */}
          <section>
            <label htmlFor="kitchen-note" className="block text-sm font-bold text-[#181818] mb-1.5">
              Indicaciones para cocina (opcional)
            </label>
            <input
              id="kitchen-note"
              type="text"
              maxLength={160}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Término medio, salsas aparte, sin sal en las papas..."
              className="w-full rounded-xl border border-[#181818]/15 px-3.5 py-2.5 text-sm text-[#181818] placeholder:text-neutral-400 focus:border-[#FF651D] focus:outline-none"
            />
          </section>

          {/* Cross-sell Recommendations */}
          {crossSellProducts.length > 0 && (
            <section className="pt-2 border-t border-[#181818]/10">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#181818] mb-3">
                <Flame className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                <span>Completa tu brasa con:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {crossSellProducts.map((cs) => (
                  <div
                    key={cs.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-[#181818]/10 bg-[#FFF4E3]/30"
                  >
                    <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                      <OptimizedImage src={cs.image} alt={cs.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#181818] truncate">{cs.name}</p>
                      <p className="text-xs font-mono tabular-nums text-neutral-600">{formatPEN(cs.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          productId: cs.id,
                          name: cs.name,
                          image: cs.image,
                          basePrice: cs.price,
                          variantId: cs.variants[0]?.id || 'std',
                          variantName: cs.variants[0]?.name || 'Estándar',
                          variantPriceDelta: cs.variants[0]?.priceDelta || 0,
                          removedIngredients: [],
                          addedExtras: [],
                          notes: '',
                          quantity: 1,
                          unitTotal: Number(
                            (cs.price + (cs.variants[0]?.priceDelta || 0)).toFixed(2)
                          ),
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#181818] text-white text-xs font-semibold hover:bg-[#FF651D] transition-colors shrink-0 cursor-pointer"
                    >
                      + Añadir
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer Action */}
        <div className="brasa-customizer-footer border-t border-[#181818]/10 bg-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center border border-[#181818]/15 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Disminuir cantidad"
              className="w-10 h-10 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center font-mono text-sm font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Aumentar cantidad"
              className="w-10 h-10 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!product.available}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF651D] px-5 py-3 text-sm font-bold text-white hover:bg-[#e55615] disabled:bg-neutral-300 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Agregar al carrito</span>
            <span aria-live="polite" className="font-mono tabular-nums">· {formatPEN(lineTotal)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
