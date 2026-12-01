import { Plus, SlidersHorizontal, Flame, Clock } from 'lucide-react';
import React from 'react';
import { useAppStore } from '../store/useAppStore';
import type { Product } from '../types/domain';
import { formatPEN } from '../utils/format';
import { OptimizedImage } from './OptimizedImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const setCustomizingProductId = useAppStore((s) => s.setCustomizingProductId);
  const addToCart = useAppStore((s) => s.addToCart);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.available) return;
    const defaultVariant = product.variants[0] || {
      id: 'std',
      name: 'Estándar',
      priceDelta: 0,
    };
    const unitTotal = Number((product.price + defaultVariant.priceDelta).toFixed(2));
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      basePrice: product.price,
      variantId: defaultVariant.id,
      variantName: defaultVariant.name,
      variantPriceDelta: defaultVariant.priceDelta,
      removedIngredients: [],
      addedExtras: [],
      notes: '',
      quantity: 1,
      unitTotal,
    });
  };

  return (
    <article
      className={`brasa-product-card group flex flex-col bg-white border border-[#181818]/10 rounded-xl overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        !product.available ? 'opacity-65' : ''
      }`}
    >
      {/* Image area (65%+ of visual focus on solid neutral tone) */}
      <button
        type="button"
        onClick={() => setCustomizingProductId(product.id)}
        className="brasa-product-photo relative aspect-[4/3] w-full bg-[#F5EFE6] overflow-hidden text-left cursor-pointer"
        aria-label={`Personalizar ${product.name}`}
      >
        <OptimizedImage
          src={product.image}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.available && (product.isBestSeller || product.isLimitedOffer || product.category === "promociones") && <span className="brasa-product-badge"><Flame size={14} aria-hidden="true"/>{product.isLimitedOffer || product.category === "promociones" ? "Promo" : "Más pedido"}</span>}
        {!product.available && (
          <div className="absolute inset-0 bg-[#181818]/65 flex items-center justify-center">
            <span className="px-3 py-1 bg-[#181818] text-white text-xs font-semibold rounded-md">
              Agotado temporalmente
            </span>
          </div>
        )}
      </button>

      {/* Content */}
      <div className="brasa-product-content flex flex-col flex-1 p-4">
        {/* Quiet 1-line unboxed metadata kicker (Zero-Pill Discipline) */}
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
          <span className="truncate">{product.categoryLabel}</span>
          <span className="tabular-nums shrink-0 inline-flex items-center gap-1"><Clock size={13} aria-hidden="true"/>{product.prepMinutes} min</span>
        </div>

        <h3 className="mt-1.5 text-base font-bold text-[#181818] leading-snug line-clamp-1">
          <button
            type="button"
            onClick={() => setCustomizingProductId(product.id)}
            className="text-left hover:text-[#FF651D] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1 text-sm text-neutral-600 line-clamp-2 flex-1 leading-relaxed">
          {product.description}
        </p>

        {product.limitedLabel && (
          <p className="mt-2 text-xs font-semibold text-[#B91C1C]">
            {product.limitedLabel}
          </p>
        )}

        <div className="brasa-product-bottom mt-4 pt-3 border-t border-[#181818]/8 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-lg font-bold text-[#181818]">{formatPEN(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-neutral-400 line-through">
                {formatPEN(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="brasa-product-actions flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCustomizingProductId(product.id)}
              disabled={!product.available}
              title="Personalizar ingredientes y extras"
              aria-label={`Personalizar ${product.name}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#181818]/15 text-[#181818] hover:border-[#FF651D] hover:text-[#FF651D] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.available}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] disabled:bg-neutral-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Agregar
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
