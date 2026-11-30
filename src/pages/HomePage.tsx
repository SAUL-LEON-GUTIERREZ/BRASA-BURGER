import {
  ArrowRight,
  Award,
  Box,
  Clock,
  Flame,
  Image as ImageIcon,
  MapPin,
  Search,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Burger3DViewer, type Burger3DPreset } from '../components/Burger3DViewer';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LimaBranchesMap } from '../components/LimaBranchesMap';
import { MapsGroundingAdvisor } from '../components/MapsGroundingAdvisor';
import { OptimizedImage } from '../components/OptimizedImage';
import { ProductCard } from '../components/ProductCard';
import { CATEGORY_DEFINITIONS } from '../config/brand.config';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';

const PRESET_TO_PRODUCT_ID: Record<Burger3DPreset, string> = {
  clasica: 'clasica-brasa',
  doble_tocino: 'prem-doble-angus',
  alopobre: 'prem-alopobre',
  pollo_crispy: 'pollo-crispy',
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const products = useAppStore((s) => s.products);
  const branches = useAppStore((s) => s.branches);
  const banners = useAppStore((s) => s.banners);
  const deliveryType = useAppStore((s) => s.deliveryType);
  const setDeliveryType = useAppStore((s) => s.setDeliveryType);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);
  const setSelectedBranchId = useAppStore((s) => s.setSelectedBranchId);
  const setCustomizingProductId = useAppStore((s) => s.setCustomizingProductId);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const loginDemoCustomer = useAppStore((s) => s.loginDemoCustomer);

  const [quickSearch, setQuickSearch] = useState('');
  const [heroVisualMode, setHeroVisualMode] = useState<'3d' | 'photo'>('3d');

  const activeBranches = useMemo(() => branches.filter((b) => b.active), [branches]);
  const selectedBranch =
    activeBranches.find((b) => b.id === selectedBranchId) || activeBranches[0] || branches[0];

  const heroBanner = banners.find((b) => b.id === 'ban-hero') || banners[0];
  const duoBanner = banners.find((b) => b.id === 'ban-duo') || banners[1];
  const famBanner = banners.find((b) => b.id === 'ban-fam') || banners[2];

  const searchMatches = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, quickSearch]);

  const promoProducts = useMemo(
    () => products.filter((p) => p.category === 'promociones' || p.isLimitedOffer).slice(0, 3),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller && p.category !== 'promociones').slice(0, 6),
    [products]
  );

  const familyCombos = useMemo(
    () => products.filter((p) => p.category === 'familiares').slice(0, 3),
    [products]
  );

  const handleOrderPreset3D = (preset: Burger3DPreset) => {
    const targetId = PRESET_TO_PRODUCT_ID[preset];
    const match = products.find((p) => p.id === targetId) || products[0];
    if (match) {
      setCustomizingProductId(match.id);
    }
  };

  return (
    <main className="bg-[#FFF4E3] brasa-home">
      {/* Order Context Bar: Delivery/Pickup + Branch + Smart Search */}
      <section
        aria-label="Configuración de entrega y buscador"
        className="bg-white border-b border-[#181818]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Delivery vs Pickup segmented control */}
            <div className="inline-flex p-1 bg-[#FFF4E3] rounded-lg border border-[#181818]/10 shrink-0">
              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  deliveryType === 'delivery'
                    ? 'bg-[#181818] text-white'
                    : 'text-[#181818]/75 hover:text-[#181818]'
                }`}
              >
                <Truck className="w-3.5 h-3.5 text-[#FF651D]" aria-hidden="true" />
                Delivery
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType('pickup')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  deliveryType === 'pickup'
                    ? 'bg-[#181818] text-white'
                    : 'text-[#181818]/75 hover:text-[#181818]'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#FF651D]" aria-hidden="true" />
                Recojo en tienda
              </button>
            </div>

            {/* Branch Selector */}
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF651D] shrink-0" aria-hidden="true" />
              <label htmlFor="branch-selector" className="sr-only">
                Seleccionar sucursal o distrito
              </label>
              <select
                id="branch-selector"
                value={selectedBranch?.id || ''}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="text-xs sm:text-sm font-semibold text-[#181818] bg-transparent border border-[#181818]/15 rounded-lg px-2.5 py-1.5 focus:border-[#FF651D] focus:outline-none cursor-pointer"
              >
                {activeBranches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.district} · {branch.estimatedMinutes} min
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Smart Instant Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Buscar burgers, combos, chicha, tocino..."
              aria-label="Buscador inteligente de productos"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#181818]/15 bg-[#FFF4E3]/40 text-sm text-[#181818] placeholder:text-neutral-500 focus:bg-white focus:border-[#FF651D] focus:outline-none"
            />
            {searchMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white rounded-xl border border-[#181818]/15 shadow-xl overflow-hidden">
                <ul>
                  {searchMatches.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickSearch('');
                          setCustomizingProductId(item.id);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#FFF4E3]/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-8 rounded overflow-hidden shrink-0">
                            <OptimizedImage
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#181818] truncate">{item.name}</p>
                            <p className="text-xs text-neutral-500">{item.categoryLabel}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-[#FF651D] shrink-0">
                          {formatPEN(item.price)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hero Stage: Editorial Copy + Interactive 3D Gourmet Burger Studio */}
      {heroBanner && (
        <section className="brasa-hero text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold tracking-wider uppercase text-[#FF651D]">
                  {heroBanner.badgeText} · {selectedBranch?.district || 'Lima'}
                </p>
                <div className="inline-flex rounded-lg bg-white/5 border border-white/10 p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroVisualMode('3d')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                      heroVisualMode === '3d'
                        ? 'bg-[#FF651D] text-white'
                        : 'text-[#FFF4E3]/70 hover:text-white'
                    }`}
                  >
                    <Box className="w-3 h-3" aria-hidden="true" />
                    Vista 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroVisualMode('photo')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                      heroVisualMode === 'photo'
                        ? 'bg-[#FF651D] text-white'
                        : 'text-[#FFF4E3]/70 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3 h-3" aria-hidden="true" />
                    Foto
                  </button>
                </div>
              </div>

              <h1
                className="font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)', textWrap: 'balance' }}
              >
                {heroBanner.title.includes("sabor peruano") ? <>{heroBanner.title.split("sabor peruano")[0]}<span className="brasa-hero-accent">{heroBanner.title.slice(heroBanner.title.indexOf("sabor peruano"))}</span></> : heroBanner.title}
              </h1>
              <p className="text-base text-[#FFF4E3]/80 max-w-xl leading-relaxed">
                {heroBanner.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/menu?cat=${heroBanner.targetCategory}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] transition-colors whitespace-nowrap"
                >
                  <span>{heroBanner.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => document.getElementById("promociones")?.scrollIntoView({behavior: "smooth"})}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/20 text-[#FFF4E3] text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Promociones de hoy
                </button>
              </div>

              <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-4 text-xs text-[#FFF4E3]/75">
                <div>
                  <p className="font-mono text-base font-bold text-white tabular-nums">
                    {selectedBranch?.estimatedMinutes || 25} min
                  </p>
                  <p>Entrega promedio</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-white tabular-nums">100% Angus</p>
                  <p>Sellado al carbón</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-white tabular-nums">{activeBranches.length} Sedes</p>
                  <p>Mapa en vivo Lima</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 brasa-hero-stage">
              {heroVisualMode === '3d' ? (
                <ErrorBoundary
                  fallback={
                    <div className="rounded-2xl overflow-hidden bg-[#222] h-full min-h-[380px] lg:min-h-[500px] border border-white/15">
                      <OptimizedImage
                        src={heroBanner.image}
                        alt={heroBanner.title}
                        priority
                        className="w-full h-full object-cover"
                      />
                    </div>
                  }
                >
                  <Burger3DViewer onOrderPreset={handleOrderPreset3D} />
                </ErrorBoundary>
              ) : (
                <div className="rounded-2xl overflow-hidden bg-[#222] h-full min-h-[380px] lg:min-h-[500px] border border-white/15">
                  <OptimizedImage
                    src={heroBanner.image}
                    alt={heroBanner.title}
                    priority
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {duoBanner?.active && (
        <section className="brasa-daily max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="brasa-daily-inner">
            <span className="flex items-center gap-2 font-bold text-lg"><Flame className="text-[#FF651D]" aria-hidden="true"/> Promoción del día</span>
            <span className="font-semibold">{duoBanner.title}</span>
            <OptimizedImage src={duoBanner.image} alt="" className="h-14 w-28 object-cover rounded-lg"/>
            <Link to={`/menu?cat=${duoBanner.targetCategory}`} className="rounded-lg border border-[#FF651D] px-4 py-2 font-bold text-white hover:bg-[#FF651D]">{duoBanner.ctaLabel} <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      )}

      {/* Visual Categories */}
      <section aria-label="Categorías de la carta" className="brasa-categories max-w-7xl mx-auto px-4 sm:px-6 pt-2 pb-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">Explora por categoría</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#181818]">
              Nuestra carta a la brasa
            </h2>
          </div>
          <Link
            to="/menu"
            className="text-sm font-bold text-[#FF651D] hover:underline whitespace-nowrap shrink-0"
          >
            Ver carta completa ({products.length})
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {CATEGORY_DEFINITIONS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/menu?cat=${cat.id}`)}
              className="brasa-category group p-3 rounded-xl text-center transition-all cursor-pointer"
            >
              <p className="text-sm font-bold text-[#181818] group-hover:text-[#FF651D] transition-colors">
                {cat.label}
              </p>
              <p className="mt-1 text-xs text-neutral-500 line-clamp-2">{cat.description}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="brasa-popular max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF651D]">Favoritas de Lima</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#181818]">
              Más populares
            </h2>
          </div>
          <Link
            to="/menu"
            className="text-sm font-bold text-[#181818] hover:text-[#FF651D] whitespace-nowrap"
          >
            Ver menú completo
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {bestSellers.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Promociones Exclusivas & Ofertas por tiempo limitado */}
      <section id="promociones" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">Por tiempo limitado</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#181818]">
              Promociones exclusivas web
            </h2>
          </div>
          <Link
            to="/menu?cat=promociones"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#181818] hover:text-[#FF651D]"
          >
            <span>Todas las promociones</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {duoBanner && duoBanner.active && (
          <div className="mb-8 rounded-2xl overflow-hidden bg-[#181818] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#181818]/15">
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF651D]">
                {duoBanner.badgeText}
              </span>
              <h3 className="text-2xl font-extrabold leading-tight">{duoBanner.title}</h3>
              <p className="text-sm text-[#FFF4E3]/80">{duoBanner.subtitle}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/menu?cat=${duoBanner.targetCategory}`)}
                  className="px-5 py-2.5 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
                >
                  {duoBanner.ctaLabel}
                </button>
              </div>
            </div>
            <div className="lg:col-span-7 min-h-[220px]">
              <OptimizedImage
                src={duoBanner.image}
                alt={duoBanner.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {promoProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Combos Familiares */}
      <section className="bg-white border-y border-[#181818]/10 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {famBanner && famBanner.active && (
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                  {famBanner.badgeText}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#181818]">
                  {famBanner.title}
                </h2>
                <p className="mt-1 text-sm text-neutral-600 max-w-2xl">{famBanner.subtitle}</p>
              </div>
              <Link
                to="/menu?cat=familiares"
                className="px-5 py-2.5 rounded-xl bg-[#181818] text-white text-sm font-bold hover:bg-[#FF651D] transition-colors whitespace-nowrap shrink-0"
              >
                {famBanner.ctaLabel}
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {familyCombos.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Club Brasa Loyalty Program */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-2xl bg-[#181818] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FF651D]">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Programa de fidelización Club Brasa</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Cada S/ 10 de consumo suma 10 puntos canjeables en tu próximo pedido.
            </h2>
            <p className="text-sm text-[#FFF4E3]/80 leading-relaxed max-w-xl">
              Acumula puntos comprando por web, sube de nivel Carbón a Fuego o Leyenda y canjea descuentos directos desde tu carrito sin trámites.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              {!activeCustomerId ? (
                <button
                  type="button"
                  onClick={() => loginDemoCustomer()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Activar cuenta Club Brasa (Demo)
                </button>
              ) : (
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615]"
                >
                  <Flame className="w-4 h-4" aria-hidden="true" />
                  Usar mis puntos en el menú
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold text-[#FF651D]">Nivel Carbón (0–349 pts)</p>
              <p className="mt-1 text-sm text-[#FFF4E3]/85">Acumulación base + cupón de bienvenida 15%.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold text-[#FF651D]">Nivel Fuego (350–799 pts)</p>
              <p className="mt-1 text-sm text-[#FFF4E3]/85">Canje inmediato en carrito + papas gratis en cumpleaños.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold text-[#FF651D]">Nivel Leyenda (800+ pts)</p>
              <p className="mt-1 text-sm text-[#FFF4E3]/85">Prioridad en cocina KDS y acceso anticipado a burgers de autor.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Google Maps Branches & Grounding Guide */}
      <section id="sucursales" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
              6 locales en Lima Metropolitana
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#181818]">
              Mapa interactivo de sucursales y zonas de reparto
            </h2>
          </div>
          <p className="text-xs text-neutral-600">
            Haz clic en un pin del mapa o elige una sede para actualizar tiempos y tarifa de envío.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            {selectedBranch && (
              <ErrorBoundary
                fallback={
                  <div className="rounded-2xl bg-[#181818] text-white p-6 border border-white/10">
                    <p className="text-xs font-bold text-[#FF651D] uppercase">Sede activa</p>
                    <h3 className="mt-1 text-lg font-extrabold">{selectedBranch.name}</h3>
                    <p className="mt-1 text-sm text-[#FFF4E3]/80">{selectedBranch.address}</p>
                  </div>
                }
              >
                <LimaBranchesMap
                  branches={activeBranches}
                  selectedBranch={selectedBranch}
                  onSelectBranch={setSelectedBranchId}
                />
              </ErrorBoundary>
            )}
            {selectedBranch && (
              <ErrorBoundary fallback={null}>
                <MapsGroundingAdvisor selectedBranch={selectedBranch} />
              </ErrorBoundary>
            )}
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {activeBranches.map((branch) => {
              const isSelected = branch.id === selectedBranch?.id;
              return (
                <div
                  key={branch.id}
                  className={`p-4 rounded-xl border bg-white transition-all ${
                    isSelected ? 'border-[#FF651D] shadow-sm' : 'border-[#181818]/10 hover:border-[#181818]/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#181818]">{branch.name}</h3>
                    <span className="font-mono text-xs font-bold text-[#FF651D] tabular-nums shrink-0">
                      {branch.estimatedMinutes} min
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">{branch.address}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-neutral-500">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{branch.hours}</span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#181818]/8 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500 truncate pr-2">
                      Reparto: {branch.zones.join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedBranchId(branch.id)}
                      className={`text-xs font-bold shrink-0 cursor-pointer ${
                        isSelected
                          ? 'text-[#FF651D]'
                          : 'text-[#181818] hover:text-[#FF651D]'
                      }`}
                    >
                      {isSelected ? 'Sede activa' : 'Elegir sede'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
