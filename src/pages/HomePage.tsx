import { ArrowRight, Award, ChevronLeft, ChevronRight, Clock, Flame, MapPin, Search, Sparkles, Store, Truck } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LimaBranchesMap } from '../components/LimaBranchesMap';
import { MapsGroundingAdvisor } from '../components/MapsGroundingAdvisor';
import { OptimizedImage } from '../components/OptimizedImage';
import { CATEGORY_DEFINITIONS } from '../config/brand.config';
import { useAppStore } from '../store/useAppStore';
import { formatPEN } from '../utils/format';

export const HomePage: React.FC = () => {
  const products = useAppStore(s => s.products);
  const branches = useAppStore(s => s.branches);
  const banners = useAppStore(s => s.banners);
  const deliveryType = useAppStore(s => s.deliveryType);
  const setDeliveryType = useAppStore(s => s.setDeliveryType);
  const selectedBranchId = useAppStore(s => s.selectedBranchId);
  const setSelectedBranchId = useAppStore(s => s.setSelectedBranchId);
  const setCustomizingProductId = useAppStore(s => s.setCustomizingProductId);
  const [quickSearch, setQuickSearch] = useState('');
  const [slide, setSlide] = useState(0);
  const activeBranches = useMemo(() => branches.filter(b => b.active), [branches]);
  const selectedBranch = activeBranches.find(b => b.id === selectedBranchId) || activeBranches[0];
  const campaigns = useMemo(() => banners.filter(b => b.active).sort((a,b) => Number(b.id === 'ban-hero') - Number(a.id === 'ban-hero')), [banners]);
  const current = campaigns[slide % Math.max(campaigns.length, 1)];
  useEffect(() => { setSlide(0); }, [campaigns.length]);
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


  return <main className="brasa-campaign-home">
      {/* Order Context Bar: Delivery/Pickup + Branch + Smart Search */}
      <section
        aria-label="Configuración de entrega y buscador"
        className="brasa-order-context bg-[#171210] border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Delivery vs Pickup segmented control */}
            <div className="inline-flex p-1 bg-[#28201b] rounded-lg border border-[#181818]/10 shrink-0">
              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  deliveryType === 'delivery'
                    ? 'bg-[#181818] text-white'
                    : 'text-[#FFF4E3]/80 hover:text-white'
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
                    : 'text-[#FFF4E3]/80 hover:text-white'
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
                className="text-xs sm:text-sm font-semibold text-[#FFF4E3] bg-[#171210] border border-white/20 rounded-lg px-2.5 py-1.5 focus:border-[#FF651D] focus:outline-none cursor-pointer"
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
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#181818]/15 bg-white/5 text-sm text-white placeholder:text-neutral-500 focus:bg-[#29201b] focus:border-[#FF651D] focus:outline-none"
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


    {current ? <section className="brasa-campaign" aria-roledescription="carrusel" aria-label="Campañas BRASA BURGER">
      <div className="brasa-campaign-image"><OptimizedImage key={current.id} src={current.image} alt="" priority className="w-full h-full object-cover"/></div>
      <div className="brasa-campaign-copy" key={current.id}>
        <p className="brasa-campaign-kicker"><Flame aria-hidden="true" size={19}/> {current.badgeText} · {selectedBranch?.district || 'Lima'}</p>
        <h1>{current.title.replace(/\s+a\s+S\/\s*[\d.,]+\s*$/i, "")}</h1>
        <p className="brasa-campaign-subtitle">{current.subtitle}</p>
        <div className="brasa-campaign-actions"><Link className="brasa-campaign-cta" to={`/menu?cat=${current.targetCategory}`}>{current.ctaLabel} <ArrowRight aria-hidden="true"/></Link><Link className="brasa-campaign-secondary" to="/menu?cat=promociones">Ver promociones</Link></div>
      </div>
      {current.title.match(/S\/\s*[\d.,]+/) && <aside className="brasa-campaign-price"><span>Precio de campaña</span><strong>{current.title.match(/S\/\s*[\d.,]+/)?.[0]}</strong></aside>}
      {campaigns.length > 1 && <>
        <button className="brasa-campaign-prev" aria-label="Campaña anterior" onClick={() => setSlide((slide + campaigns.length - 1) % campaigns.length)}><ChevronLeft/></button>
        <button className="brasa-campaign-next" aria-label="Campaña siguiente" onClick={() => setSlide((slide + 1) % campaigns.length)}><ChevronRight/></button>
        <div className="brasa-campaign-dots">{campaigns.map((b,i) => <button key={b.id} aria-label={`Ver campaña ${i+1}`} aria-current={i === slide ? 'true' : undefined} onClick={() => setSlide(i)} />)}</div>
      </>}
    </section> : <section className="brasa-campaign-empty"><h1>BRASA BURGER</h1><Link className="brasa-campaign-cta" to="/menu">Ver carta <ArrowRight/></Link></section>}
    <nav className="brasa-campaign-categories" aria-label="Accesos a la carta">
      {CATEGORY_DEFINITIONS.filter(cat => ["promociones","clasicas","premium","personales","familiares","pollo"].includes(cat.id)).map(cat => <Link key={cat.id} to={`/menu?cat=${cat.id}`}><Flame size={16} aria-hidden="true"/>{cat.shortLabel}</Link>)}
    </nav>
    <footer className="brasa-campaign-footer"><span>BRASA BURGER · Parrilla al carbón</span><Link to="/admin">Administración demo</Link><Link to="/kds">Cocina</Link><span>HONKO Software · Demo</span></footer>
  </main>;
};

export const LocationsPage: React.FC = () => {
  const branches = useAppStore(s => s.branches);
  const selectedBranchId = useAppStore(s => s.selectedBranchId);
  const setSelectedBranchId = useAppStore(s => s.setSelectedBranchId);
  const activeBranches = useMemo(() => branches.filter(b => b.active), [branches]);
  const selectedBranch = activeBranches.find(b => b.id === selectedBranchId) || activeBranches[0];
  return <main className="bg-[#FFF4E3] py-10">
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

  </main>;
};

export const LoyaltyPage: React.FC = () => {
  const activeCustomerId = useAppStore(s => s.activeCustomerId);
  const loginDemoCustomer = useAppStore(s => s.loginDemoCustomer);
  return <main className="bg-[#FFF4E3]">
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


  </main>;
};
