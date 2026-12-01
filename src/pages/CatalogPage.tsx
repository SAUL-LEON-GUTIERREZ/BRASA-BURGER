import { Search, SlidersHorizontal, Flame, Tag, Beef, Crown, Utensils, Users, Drumstick, CupSoda, CakeSlice, Sandwich } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OptimizedImage } from '../components/OptimizedImage';
import { ProductCard } from '../components/ProductCard';
import { CATEGORY_DEFINITIONS } from '../config/brand.config';
import { useAppStore } from '../store/useAppStore';
import type { ProductCategory } from '../types/domain';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'fastest';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const products = useAppStore((s) => s.products);
  const banners = useAppStore((s) => s.banners);
  const promotionsOnly = searchParams.get('cat') === 'promociones';
  const promotionBanner = banners.find(b => b.active && b.targetCategory === 'promociones');

  const initialCat = (searchParams.get('cat') as ProductCategory | 'all') || 'all';
  const [selectedCat, setSelectedCat] = useState<ProductCategory | 'all'>(initialCat);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('cat') as ProductCategory | 'all' | null;
    setSelectedCat(paramCat || 'all');
  }, [searchParams]);

  const handleSelectCat = (cat: ProductCategory | 'all') => {
    setSelectedCat(cat);
    if (cat === 'all') {
      searchParams.delete('cat');
    } else {
      searchParams.set('cat', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (onlyAvailable && !p.available) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        const matchIng = p.ingredients.some((i) => i.name.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchIng) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'fastest') {
      return [...list].sort((a, b) => a.prepMinutes - b.prepMinutes);
    }
    return [...list].sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  }, [products, selectedCat, onlyAvailable, query, sortBy]);

  return (
    <main className="brasa-catalog min-h-screen">
      <div className="brasa-catalog-inner">
        <div className="brasa-catalog-heading">
          <div className="brasa-catalog-title"><Flame aria-hidden="true"/><div><h1>{promotionsOnly ? "Promociones" : "Carta"} <span>BRASA BURGER</span></h1><p>{promotionsOnly ? "Descubre las ofertas disponibles de nuestra parrilla." : "Hamburguesas al carbón, combos y auténtico sabor peruano."}</p></div></div>


        </div>

        {promotionsOnly && promotionBanner && <section className="brasa-promo-feature">
          <OptimizedImage src={promotionBanner.image} alt="" className="brasa-promo-image"/>
          <div><span>{promotionBanner.badgeText}</span><h2>{promotionBanner.title}</h2><p>{promotionBanner.subtitle}</p><a href="#/menu?cat=promociones" onClick={e=>{e.preventDefault();document.getElementById('brasa-product-results')?.scrollIntoView({block:'start'});}}>Ver ofertas disponibles</a></div>
        </section>}
        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Categorías del menú"
          className="brasa-catalog-tabs scrollbar-thin"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCat === 'all'}
            onClick={() => handleSelectCat('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCat === 'all'
                ? 'bg-[#181818] text-white'
                : 'bg-white text-[#181818] border border-[#181818]/12 hover:border-[#FF651D]'
            }`}
          >
            <Sandwich size={19} aria-hidden="true"/> Todas ({products.length})
          </button>
          {CATEGORY_DEFINITIONS.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const active = selectedCat === cat.id;
            const Icon = ({promociones:Tag,clasicas:Sandwich,premium:Crown,personales:Utensils,familiares:Users,pollo:Drumstick,acompanamientos:Beef,bebidas:CupSoda,postres:CakeSlice})[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCat(cat.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF651D] text-white'
                    : 'bg-white text-[#181818] border border-[#181818]/12 hover:border-[#FF651D]'
                }`}
              >
                <Icon size={19} aria-hidden="true"/> {cat.shortLabel} ({count})
              </button>
            );
          })}
        </div>

          <div className="brasa-catalog-tools">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por plato o ingrediente..."
                aria-label="Filtrar carta"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#181818]/15 bg-white text-sm focus:border-[#FF651D] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-neutral-500" aria-hidden="true" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Ordenar productos"
                className="rounded-lg border border-[#181818]/15 bg-white px-3 py-2 text-sm font-medium text-[#181818] focus:border-[#FF651D] focus:outline-none cursor-pointer"
              >
                <option value="featured">Más populares</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="fastest">Preparación más rápida</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181818] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 accent-[#FF651D]"
              />
              Solo disponibles
            </label>
            <span className="brasa-catalog-count">{filteredProducts.length} productos</span>
          </div>
        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#181818]/10 p-12 text-center">
            <h2 className="text-lg font-bold text-[#181818]">No encontramos productos con ese filtro</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Prueba limpiando la búsqueda o seleccionando otra categoría de la carta.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOnlyAvailable(false);
                handleSelectCat('all');
              }}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
            >
              Ver toda la carta
            </button>
          </div>
        ) : (
          <div id="brasa-product-results" className="brasa-catalog-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
