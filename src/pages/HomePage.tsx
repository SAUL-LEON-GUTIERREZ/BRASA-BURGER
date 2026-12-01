import { ArrowRight, Award, ChevronLeft, ChevronRight, Clock, Flame, MapPin, Search, Sparkles, Store, Truck } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LimaBranchesMap } from '../components/LimaBranchesMap';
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
        <div className="brasa-campaign-actions"><Link className="brasa-campaign-cta" to={current.targetCategory === "promociones" ? "/promociones" : `/menu?cat=${current.targetCategory}`}>{current.ctaLabel} <ArrowRight aria-hidden="true"/></Link><Link className="brasa-campaign-secondary" to="/promociones">Ver promociones</Link></div>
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
  const [query, setQuery] = useState('');
  const activeBranches = useMemo(() => branches.filter(b => b.active), [branches]);
  const selectedBranch = activeBranches.find(b => b.id === selectedBranchId) || activeBranches[0];
  const filtered = activeBranches.filter(b => (b.name+' '+b.district+' '+b.address+' '+b.zones.join(' ')).toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="brasa-locations">
    <div className="brasa-locations-inner">
      <header className="brasa-locations-heading">
        <div><h1><MapPin aria-hidden="true"/> Nuestros <span>locales</span></h1><p>{activeBranches.length} sedes activas · Lima Metropolitana · Demo</p></div>
        <label className="brasa-location-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Buscar sede o distrito" placeholder="Buscar sede o distrito" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      </header>
      <div className="brasa-locations-layout">
        <section className="brasa-location-list" aria-label="Sucursales disponibles">
          {filtered.map(branch => <button type="button" key={branch.id} aria-pressed={branch.id===selectedBranch?.id} onClick={()=>setSelectedBranchId(branch.id)} className="brasa-location-card">
            <MapPin size={20} aria-hidden="true"/>
            <div><strong>{branch.name}</strong><small>{branch.address}</small><small><Clock size={13} aria-hidden="true"/> {branch.hours}</small></div>
            <div className="brasa-location-time"><strong>{branch.estimatedMinutes} min</strong><small>{branch.id===selectedBranch?.id?'Seleccionada':'Elegir sede'}</small></div>
          </button>)}
          {!filtered.length && <p className="brasa-location-empty">No encontramos locales para esta búsqueda.</p>}
        </section>
        <section className="brasa-location-map" aria-label="Mapa y detalles de sede">
          {selectedBranch ? <>
            <ErrorBoundary fallback={<div className="brasa-location-empty">Mapa no disponible. Consulta la dirección de la sede debajo.</div>}>
              <LimaBranchesMap branches={activeBranches} selectedBranch={selectedBranch} onSelectBranch={setSelectedBranchId} heightClassName="brasa-location-map-height"/>
            </ErrorBoundary>
            <div className="brasa-location-details">
              <div><h2>{selectedBranch.name}</h2><p>{selectedBranch.address}</p></div>
              <div className="brasa-location-metrics"><span><Truck size={16} aria-hidden="true"/> Envío base <strong>{formatPEN(selectedBranch.deliveryFee)}</strong></span><span>Pedido mínimo <strong>{formatPEN(selectedBranch.minOrder)}</strong></span></div>
              <p className="brasa-location-zones">Cobertura: {selectedBranch.zones.join(', ')}</p>
              <div className="brasa-location-actions"><Link to="/menu" className="brasa-campaign-cta" onClick={()=>setSelectedBranchId(selectedBranch.id)}>Pedir en esta sede <ArrowRight size={17}/></Link><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedBranch.lat+','+selectedBranch.lng)}`} target="_blank" rel="noopener noreferrer">Cómo llegar ↗</a></div>
            </div>
          </> : <p className="brasa-location-empty">No hay sedes activas.</p>}
        </section>
      </div>
    </div>
  </main>;
};

export const LoyaltyPage: React.FC = () => {
  const activeCustomerId = useAppStore(s => s.activeCustomerId);
  const loginDemoCustomer = useAppStore(s => s.loginDemoCustomer);
  const customers = useAppStore(s => s.customers);
  const settings = useAppStore(s => s.settings);
  const customer = customers.find(c => c.id === activeCustomerId);
  const points = customer?.points ?? 0;
  const level = points >= 800 ? 'Leyenda' : points >= 350 ? 'Fuego' : 'Carbón';
  const next = points < 350 ? 350 : 800;
  const progress = Math.min(100, points / next * 100);
  return <main className="brasa-loyalty">
    <div className="brasa-loyalty-inner">
      <section className="brasa-loyalty-intro">
        <p className="brasa-campaign-kicker"><Award size={20} aria-hidden="true"/> Programa de fidelización · Demo</p>
        <h1>Club <span>Brasa</span></h1>
        <p>Cada pedido te acerca a nuevas recompensas. Acumula puntos y canjéalos desde tu carrito.</p>
        {customer ? <Link to="/menu" className="brasa-campaign-cta">Explorar la carta <ArrowRight/></Link> : <button type="button" onClick={() => loginDemoCustomer()} className="brasa-campaign-cta">Activar cuenta demo <ArrowRight/></button>}
      </section>
      <section className="brasa-membership" aria-label="Membresía">
        <div className="flex justify-between items-center"><strong>BRASA BURGER</strong><Flame size={30} aria-hidden="true"/></div>
        <p className="brasa-membership-level">{customer ? level : 'Tu membresía'}</p>
        <p>{customer?.name ?? 'Invitado'}</p>
        <div className="brasa-membership-points"><strong>{points}</strong><span>puntos acumulados</span></div>
        <div className="brasa-membership-progress" role="progressbar" aria-label="Progreso al nivel superior" aria-valuenow={Math.round(progress)}><span style={{width:progress+'%'}}/></div>
        <p>{points >= 800 ? 'Nivel máximo alcanzado' : 'Próximo nivel: '+next+' puntos'}</p>
      </section>
      <section className="brasa-loyalty-tiers" aria-label="Niveles">
        {[{name:'Carbón',range:'0–349 puntos',detail:'Acumula '+settings.pointsPer10Soles+' puntos por cada S/ 10 de consumo.'},{name:'Fuego',range:'350–799 puntos',detail:'Canjea puntos en el carrito según las condiciones disponibles.'},{name:'Leyenda',range:'800 puntos o más',detail:'El nivel más alto de Club Brasa.'}].map(t => <article key={t.name} data-active={!!customer && level === t.name}><Sparkles aria-hidden="true"/><h2>{t.name}</h2><small>{t.range}</small><p>{t.detail}</p></article>)}
      </section>
    </div>
  </main>;
};
