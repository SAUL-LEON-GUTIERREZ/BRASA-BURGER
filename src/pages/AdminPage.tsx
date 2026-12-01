import {
  ArrowLeft,
  BarChart3,
  Boxes,
  ChefHat,
  Download,
  Edit3,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrasaWordmark } from '../components/BrandLogos';
import { CATEGORY_DEFINITIONS } from '../config/brand.config';
import { KDS_STATUS_LABELS } from '../services/restaurant.service';
import { useAppStore } from '../store/useAppStore';
import type { Coupon, KdsOrderStatus, Product, ProductCategory } from '../types/domain';
import { formatDateTimePE, formatPEN } from '../utils/format';
import { downloadSafeCsv, sanitizeSafeUrl, sanitizeText } from '../utils/security';

type AdminTab =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'marketing'
  | 'customers'
  | 'branches'
  | 'staff'
  | 'reports'
  | 'settings';

type DateRangeFilter = 'today' | '7d' | '30d';

const SALES_SERIES_BY_RANGE: Record<DateRangeFilter, { label: string; ventas: number; pedidos: number }[]> = {
  today: [
    { label: '12:00', ventas: 420, pedidos: 9 },
    { label: '14:00', ventas: 890, pedidos: 19 },
    { label: '16:00', ventas: 510, pedidos: 11 },
    { label: '18:00', ventas: 780, pedidos: 16 },
    { label: '20:00', ventas: 1460, pedidos: 31 },
    { label: '22:00', ventas: 980, pedidos: 21 },
  ],
  '7d': [
    { label: 'Lun', ventas: 3120, pedidos: 68 },
    { label: 'Mar', ventas: 3890, pedidos: 84 },
    { label: 'Mié', ventas: 3450, pedidos: 75 },
    { label: 'Jue', ventas: 4180, pedidos: 91 },
    { label: 'Vie', ventas: 5940, pedidos: 126 },
    { label: 'Sáb', ventas: 6820, pedidos: 142 },
    { label: 'Dom', ventas: 6150, pedidos: 129 },
  ],
  '30d': [
    { label: 'Sem 1', ventas: 28400, pedidos: 610 },
    { label: 'Sem 2', ventas: 31200, pedidos: 665 },
    { label: 'Sem 3', ventas: 34900, pedidos: 742 },
    { label: 'Sem 4', ventas: 38100, pedidos: 805 },
  ],
};

export const AdminPage: React.FC = () => {
  const products = useAppStore((s) => s.products);
  const orders = useAppStore((s) => s.orders);
  const branches = useAppStore((s) => s.branches);
  const coupons = useAppStore((s) => s.coupons);
  const inventory = useAppStore((s) => s.inventory);
  const banners = useAppStore((s) => s.banners);
  const customers = useAppStore((s) => s.customers);
  const staffUsers = useAppStore((s) => s.staffUsers);
  const settings = useAppStore((s) => s.settings);

  const updateOrderStatus = useAppStore((s) => s.updateOrderStatus);
  const simulateIncomingOrder = useAppStore((s) => s.simulateIncomingOrder);
  const upsertProduct = useAppStore((s) => s.upsertProduct);
  const toggleProductAvailability = useAppStore((s) => s.toggleProductAvailability);
  const deleteProduct = useAppStore((s) => s.deleteProduct);
  const upsertCoupon = useAppStore((s) => s.upsertCoupon);
  const toggleCouponActive = useAppStore((s) => s.toggleCouponActive);
  const restockInventory = useAppStore((s) => s.restockInventory);
  const toggleBranchActive = useAppStore((s) => s.toggleBranchActive);
  const updateBranchDeliveryFee = useAppStore((s) => s.updateBranchDeliveryFee);
  const updateBanner = useAppStore((s) => s.updateBanner);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetDemoState = useAppStore((s) => s.resetDemoState);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('7d');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderPage, setOrderPage] = useState(1);
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState<ProductCategory | 'all'>('all');
  const [productPage, setProductPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState('10');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');

  const PAGE_SIZE = 8;

  // Metrics
  const liveOrdersRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelado').reduce((s, o) => s + o.total, 0),
    [orders]
  );
  const validOrders = orders.filter(o => o.status !== 'cancelado');
  const avgTicket = validOrders.length > 0 ? liveOrdersRevenue / validOrders.length : 0;
  const activeKitchenCount = orders.filter((o) =>
    ['recibido', 'confirmado', 'en_preparacion'].includes(o.status)
  ).length;
  const lowInventoryCount = inventory.filter((i) => i.stock <= i.minThreshold).length;

  const categoryChartData = useMemo(() => {
    return CATEGORY_DEFINITIONS.slice(0, 6).map((cat) => {
      const count = products.filter((p) => p.category === cat.id).length;
      const avgPrice =
        count > 0
          ? products.filter((p) => p.category === cat.id).reduce((s, p) => s + p.price, 0) / count
          : 0;
      return {
        name: cat.shortLabel,
        productos: count,
        ingresoEstimado: Math.round(avgPrice * count * 12),
      };
    });
  }, [products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter(
      (o) =>
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.branchName.toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  const paginatedOrders = filteredOrders.slice(
    (orderPage - 1) * PAGE_SIZE,
    orderPage * PAGE_SIZE
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.categoryLabel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, productSearch, productCatFilter]);

  const paginatedProducts = filteredProducts.slice(
    (productPage - 1) * PAGE_SIZE,
    productPage * PAGE_SIZE
  );

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const catLabel =
      CATEGORY_DEFINITIONS.find((c) => c.id === editingProduct.category)?.label ||
      editingProduct.categoryLabel;

    upsertProduct({
      ...editingProduct,
      name: sanitizeText(editingProduct.name, 90),
      description: sanitizeText(editingProduct.description, 260),
      categoryLabel: catLabel,
      image:
        sanitizeSafeUrl(editingProduct.image) ||
        '/src/assets/images/burger_classic_brasa_1795785692617.jpg',
      price: Math.max(1, Number(editingProduct.price) || 1),
    });
    setEditingProduct(null);
  };

  const handleCreateNewProduct = () => {
    setEditingProduct({
      id: `prod-${Date.now()}`,
      slug: `nuevo-producto-${Date.now()}`,
      name: 'Nueva Burger Especial',
      category: 'clasicas',
      categoryLabel: 'Hamburguesas Clásicas',
      description: 'Carne 100% res a la brasa con pan brioche y salsa de la casa.',
      price: 25.9,
      image: '/src/assets/images/burger_classic_brasa_1795785692617.jpg',
      available: true,
      isBestSeller: false,
      prepMinutes: 12,
      calories: 620,
      ingredients: [
        { id: 'ing-pan', name: 'Pan brioche', removable: false, defaultIncluded: true },
        { id: 'ing-cebolla', name: 'Cebolla caramelizada', removable: true, defaultIncluded: true },
      ],
      variants: [{ id: 'simple', name: 'Simple (140g)', priceDelta: 0 }],
      extras: [{ id: 'ext-cheddar', name: 'Queso Cheddar extra', price: 3.5 }],
      crossSellIds: ['side-papas-paprika'],
    });
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = sanitizeText(newCouponCode, 20).toUpperCase().replace(/\s+/g, '');
    if (code.length < 3) return;
    const coupon: Coupon = {
      id: `cup-${Date.now()}`,
      code,
      description:
        newCouponType === 'percentage'
          ? `${newCouponValue}% de descuento web`
          : `S/ ${Number(newCouponValue).toFixed(2)} de descuento`,
      type: newCouponType,
      value: Math.max(1, Number(newCouponValue) || 5),
      minSubtotal: 25,
      active: true,
      expiresAt: '2026-12-31',
    };
    upsertCoupon(coupon);
    setNewCouponCode('');
  };

  const handleExportOrdersCsv = () => {
    downloadSafeCsv(
      `brasa-burger-pedidos-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Pedido', 'Fecha', 'Cliente', 'Sucursal', 'Canal', 'Pago', 'Estado', 'Total (S/)'],
      filteredOrders.map((o) => [
        o.orderNumber,
        formatDateTimePE(o.createdAt),
        o.customerName,
        o.branchName,
        o.deliveryType,
        o.paymentMethod.toUpperCase(),
        KDS_STATUS_LABELS[o.status],
        o.total.toFixed(2),
      ])
    );
  };

  const handleExportCustomersCsv = () => {
    downloadSafeCsv(
      `brasa-burger-clientes-demo.csv`,
      ['Nombre', 'Correo', 'Celular', 'Nivel Club', 'Puntos', 'Pedidos', 'Gasto Total (S/)'],
      customers.map((c) => [
        c.name,
        c.email,
        c.phone,
        c.tier,
        c.points,
        c.ordersCount,
        c.totalSpent.toFixed(2),
      ])
    );
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: LayoutDashboard },
    { id: 'orders', label: 'Pedidos en Vivo', icon: ShoppingBag },
    { id: 'products', label: 'Productos & Carta', icon: Package },
    { id: 'inventory', label: 'Inventario & Insumos', icon: Boxes },
    { id: 'marketing', label: 'Cupones & Banners', icon: Megaphone },
    { id: 'customers', label: 'Clientes Club Brasa', icon: Users },
    { id: 'branches', label: 'Sucursales & Zonas', icon: MapPin },
    { id: 'staff', label: 'Usuarios & Roles', icon: Tag },
    { id: 'reports', label: 'Reportes & CSV', icon: BarChart3 },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="brasa-admin min-h-screen bg-[#F5F6F8] text-[#181818] flex flex-col lg:flex-row">
      {/* Executive Sidebar */}
      <aside className="brasa-admin-sidebar w-full lg:w-64 bg-[#181818] text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <BrasaWordmark compact subtitle="GESTIÓN EMPRESARIAL" />
          <p className="mt-2 text-[11px] text-[#FFF4E3]/70 leading-snug">
            Entorno administrativo · Demo pública
          </p>
        </div>

        <nav
          aria-label="Módulos administrativos"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible scrollbar-thin flex-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF651D] text-white'
                    : 'text-[#FFF4E3]/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/kds"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-xs font-bold text-white hover:bg-[#FF651D] transition-colors"
          >
            <ChefHat className="w-4 h-4" aria-hidden="true" />
            Abrir Cocina (KDS)
          </Link>
          <button
            type="button"
            onClick={() => { if (window.confirm("¿Restablecer todos los datos de demostración? Se perderán los cambios locales.")) resetDemoState(); }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 text-[11px] font-semibold text-neutral-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restablecer datos demo
          </button>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <div className="brasa-admin-workspace flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="brasa-admin-topbar bg-white border-b border-neutral-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-neutral-600 hover:text-[#FF651D]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Volver a la tienda
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="font-bold text-[#181818]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF4E3] text-[#181818] text-xs font-semibold border border-[#181818]/10">
              <ShieldAlert className="w-3.5 h-3.5 text-[#FF651D]" aria-hidden="true" />
              <span>Demo · Datos locales</span>
            </div>
            <button
              type="button"
              onClick={() => simulateIncomingOrder()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#181818] text-white text-xs font-bold hover:bg-[#FF651D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Simular pedido
            </button>
          </div>
        </header>

        <main className="brasa-admin-main flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#181818]">Resumen Ejecutivo</h1>
                  <p className="text-xs text-neutral-500">
                    Operación actual y tendencias simuladas.
                  </p>
                </div>
                <div className="inline-flex p-1 bg-white rounded-lg border border-neutral-200">
                  {(['today', '7d', '30d'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setDateRange(r)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                        dateRange === r ? 'bg-[#181818] text-white' : 'text-neutral-600'
                      }`}
                    >
                      {r === 'today' ? 'Hoy' : r === '7d' ? '7 días' : '30 días'}
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI Strip */}
              <div className="brasa-admin-kpis grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-neutral-200 p-4">
                  <p className="text-xs text-neutral-500">Importe de pedidos no cancelados</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#181818]">
                    {formatPEN(liveOrdersRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700 font-semibold">
                    {validOrders.length} pedidos no cancelados
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-neutral-200 p-4">
                  <p className="text-xs text-neutral-500">Ticket promedio</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#181818]">
                    {formatPEN(avgTicket)}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">Incluye delivery e IGV 18%</p>
                </div>
                <div className="bg-white rounded-xl border border-neutral-200 p-4">
                  <p className="text-xs text-neutral-500">Órdenes activas en cocina</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#FF651D]">
                    {activeKitchenCount}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">Sincronizadas con KDS</p>
                </div>
                <div className="bg-white rounded-xl border border-neutral-200 p-4">
                  <p className="text-xs text-neutral-500">Alertas de inventario</p>
                  <p
                    className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                      lowInventoryCount > 0 ? 'text-[#B91C1C]' : 'text-emerald-700'
                    }`}
                  >
                    {lowInventoryCount}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">Insumos bajo umbral mínimo</p>
                </div>
              </div>

              {/* Charts */}
              <div className="brasa-admin-charts grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-xl border border-neutral-200 p-5">
                  <h2 className="text-sm font-bold text-[#181818] mb-4">
                    Evolución de ventas simuladas (S/)
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={SALES_SERIES_BY_RANGE[dateRange]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="ventas"
                          stroke="#FF651D"
                          fill="#FF651D"
                          fillOpacity={0.18}
                          strokeWidth={2.5}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-5">
                  <h2 className="text-sm font-bold text-[#181818] mb-4">
                    Estimación simulada por categoría (S/)
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="ingresoEstimado" fill="#334155" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <div className="brasa-admin-activity">
                <section className="brasa-admin-panel">
                  <div className="brasa-admin-panel-head"><h2>Pedidos recientes</h2><button type="button" onClick={()=>setActiveTab('orders')}>Ver pedidos →</button></div>
                  {orders.slice().sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).slice(0,4).map(o=><div className="brasa-admin-order-row" key={o.id}><div><strong>{o.orderNumber}</strong><small>{o.branchName}</small></div><span className="brasa-admin-status">{KDS_STATUS_LABELS[o.status]}</span><strong>{formatPEN(o.total)}</strong></div>)}
                  {!orders.length && <p className="text-xs text-neutral-500">Sin pedidos registrados.</p>}
                </section>
                <section className="brasa-admin-panel">
                  <div className="brasa-admin-panel-head"><h2>Alertas de stock</h2><button type="button" onClick={()=>setActiveTab('inventory')}>Inventario →</button></div>
                  {inventory.filter(i=>i.stock<=i.minThreshold).slice(0,4).map(i=><div className="brasa-admin-order-row" key={i.id}><div><strong>{i.name}</strong><small>Mínimo: {i.minThreshold} {i.unit}</small></div><strong className="text-red-700">{i.stock} {i.unit}</strong></div>)}
                  {!lowInventoryCount && <p className="text-xs text-neutral-500">No hay alertas de stock.</p>}
                </section>
              </div>
            </>
          )}

          {/* 2. ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-lg font-extrabold">Pedidos en Tiempo Real (Simulados)</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => {
                        setOrderSearch(e.target.value);
                        setOrderPage(1);
                      }}
                      placeholder="Buscar código, cliente o sede..."
                      className="pl-9 pr-3 py-1.5 rounded-lg border border-neutral-200 text-xs focus:border-[#FF651D] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-bold hover:border-[#FF651D] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exportar CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-500">
                      <th className="py-2.5 pr-3">Pedido</th>
                      <th className="py-2.5 pr-3">Cliente</th>
                      <th className="py-2.5 pr-3">Sede / Canal</th>
                      <th className="py-2.5 pr-3">Pago</th>
                      <th className="py-2.5 pr-3 text-right">Total</th>
                      <th className="py-2.5 pl-3">Estado KDS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {paginatedOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-neutral-50">
                        <td className="py-2.5 pr-3 font-mono font-bold">
                          <Link to={`/pedido/${o.id}`} className="text-[#FF651D] hover:underline">
                            {o.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold">{o.customerName}</p>
                          <p className="text-[11px] text-neutral-500">{formatDateTimePE(o.createdAt)}</p>
                        </td>
                        <td className="py-2.5 pr-3">
                          <p>{o.branchName.replace('Brasa Burger ', '')}</p>
                          <p className="text-[11px] text-neutral-500 uppercase">{o.deliveryType}</p>
                        </td>
                        <td className="py-2.5 pr-3 uppercase font-mono">{o.paymentMethod}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums">
                          {formatPEN(o.total)}
                        </td>
                        <td className="py-2.5 pl-3">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              updateOrderStatus(o.id, e.target.value as KdsOrderStatus)
                            }
                            aria-label={`Cambiar estado de ${o.orderNumber}`}
                            className="rounded-md border border-neutral-200 px-2 py-1 text-xs font-semibold bg-white cursor-pointer"
                          >
                            {(Object.keys(KDS_STATUS_LABELS) as KdsOrderStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {KDS_STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-neutral-500 pt-2">
                <span>
                  Mostrando {paginatedOrders.length} de {filteredOrders.length} pedidos
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={orderPage <= 1}
                    onClick={() => setOrderPage((p) => p - 1)}
                    className="px-3 py-1 rounded border border-neutral-200 disabled:opacity-40 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={orderPage * PAGE_SIZE >= filteredOrders.length}
                    onClick={() => setOrderPage((p) => p + 1)}
                    className="px-3 py-1 rounded border border-neutral-200 disabled:opacity-40 cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. PRODUCTS CRUD */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white rounded-xl border border-[#FF651D] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">Editar / Crear Producto</h2>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs font-semibold text-neutral-500 hover:text-[#181818] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block font-bold mb-1">Nombre del producto</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Categoría</label>
                      <select
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as ProductCategory,
                          })
                        }
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 bg-white"
                      >
                        {CATEGORY_DEFINITIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Precio (S/)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        required
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1">Descripción</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.description}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description: e.target.value })
                        }
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Ruta de imagen</label>
                      <input
                        type="text"
                        value={editingProduct.image}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, image: e.target.value })
                        }
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isBestSeller)}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            isBestSeller: e.target.checked,
                          })
                        }
                        className="accent-[#FF651D]"
                      />
                      Destacar en “Las más pedidas”
                    </label>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] cursor-pointer"
                    >
                      Guardar cambios en tienda
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-lg font-extrabold">
                    Gestión de Productos ({filteredProducts.length})
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => {
                        setProductSearch(e.target.value);
                        setProductPage(1);
                      }}
                      placeholder="Buscar producto..."
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs"
                    />
                    <select
                      value={productCatFilter}
                      onChange={(e) => {
                        setProductCatFilter(e.target.value as ProductCategory | 'all');
                        setProductPage(1);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs bg-white"
                    >
                      <option value="all">Todas las categorías</option>
                      {CATEGORY_DEFINITIONS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleCreateNewProduct}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Nuevo producto
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-500">
                        <th className="py-2.5 pr-3">Producto</th>
                        <th className="py-2.5 pr-3">Categoría</th>
                        <th className="py-2.5 pr-3 text-right">Precio</th>
                        <th className="py-2.5 pr-3">Disponibilidad</th>
                        <th className="py-2.5 pl-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {paginatedProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-neutral-50">
                          <td className="py-2.5 pr-3 font-bold">{p.name}</td>
                          <td className="py-2.5 pr-3 text-neutral-600">{p.categoryLabel}</td>
                          <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums">
                            {formatPEN(p.price)}
                          </td>
                          <td className="py-2.5 pr-3">
                            <button
                              type="button"
                              onClick={() => toggleProductAvailability(p.id)}
                              className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                p.available
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-[#B91C1C]'
                              }`}
                            >
                              {p.available ? 'Disponible' : 'Agotado'}
                            </button>
                          </td>
                          <td className="py-2.5 pl-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(p)}
                              aria-label={`Editar ${p.name}`}
                              className="inline-flex p-1.5 rounded border border-neutral-200 hover:border-[#FF651D] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(p.id)}
                              aria-label={`Eliminar ${p.name}`}
                              className="inline-flex p-1.5 rounded border border-neutral-200 hover:border-[#B91C1C] text-[#B91C1C] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-500 pt-2">
                  <span>
                    Página {productPage} · {filteredProducts.length} ítems
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={productPage <= 1}
                      onClick={() => setProductPage((p) => p - 1)}
                      className="px-3 py-1 rounded border border-neutral-200 disabled:opacity-40 cursor-pointer"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={productPage * PAGE_SIZE >= filteredProducts.length}
                      onClick={() => setProductPage((p) => p + 1)}
                      className="px-3 py-1 rounded border border-neutral-200 disabled:opacity-40 cursor-pointer"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
              <h1 className="text-lg font-extrabold">Control de Inventario e Ingredientes</h1>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-500">
                      <th className="py-2.5 pr-3">Insumo</th>
                      <th className="py-2.5 pr-3">Categoría</th>
                      <th className="py-2.5 pr-3 text-right">Stock Actual</th>
                      <th className="py-2.5 pr-3 text-right">Mínimo</th>
                      <th className="py-2.5 pr-3">Estado</th>
                      <th className="py-2.5 pl-3 text-right">Reposición rápida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {inventory.map((item) => {
                      const low = item.stock <= item.minThreshold;
                      return (
                        <tr key={item.id}>
                          <td className="py-2.5 pr-3 font-bold">{item.name}</td>
                          <td className="py-2.5 pr-3 text-neutral-600">{item.category}</td>
                          <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums">
                            {item.stock} {item.unit}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-neutral-500">
                            {item.minThreshold} {item.unit}
                          </td>
                          <td className="py-2.5 pr-3">
                            <span
                              className={`text-[11px] font-bold ${
                                low ? 'text-[#B91C1C]' : 'text-emerald-700'
                              }`}
                            >
                              {low ? 'Stock bajo · Reponer' : 'Óptimo'}
                            </span>
                          </td>
                          <td className="py-2.5 pl-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => restockInventory(item.id, 25)}
                              className="px-2.5 py-1 rounded bg-[#181818] text-white text-[11px] font-bold hover:bg-[#FF651D] cursor-pointer"
                            >
                              +25
                            </button>
                            <button
                              type="button"
                              onClick={() => restockInventory(item.id, 50)}
                              className="px-2.5 py-1 rounded border border-neutral-200 text-[11px] font-bold hover:border-[#FF651D] cursor-pointer"
                            >
                              +50
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. MARKETING: COUPONS & BANNERS */}
          {activeTab === 'marketing' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                <h1 className="text-lg font-extrabold">Cupones Promocionales</h1>
                <form onSubmit={handleAddCoupon} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    placeholder="Código (ej. BRASA25)"
                    className="px-3 py-2 rounded-lg border border-neutral-200 text-xs font-mono uppercase"
                  />
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'fixed')}
                    className="px-3 py-2 rounded-lg border border-neutral-200 text-xs bg-white"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Monto fijo (S/)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(e.target.value)}
                    className="w-24 px-3 py-2 rounded-lg border border-neutral-200 text-xs font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] cursor-pointer"
                  >
                    Crear cupón
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {coupons.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl border border-neutral-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono text-sm font-extrabold text-[#181818]">{c.code}</p>
                        <p className="text-xs text-neutral-600">{c.description}</p>
                        <p className="text-[11px] text-neutral-400">
                          Mínimo: {formatPEN(c.minSubtotal)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.id)}
                        className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                          c.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        {c.active ? 'Activo' : 'Pausado'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                <h2 className="text-lg font-extrabold">Banners Publicitarios de Portada</h2>
                <div className="space-y-4">
                  {banners.map((ban) => (
                    <div
                      key={ban.id}
                      className="p-4 rounded-xl border border-neutral-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
                    >
                      <div>
                        <label className="block font-bold mb-1">Titular</label>
                        <input
                          type="text"
                          value={ban.title}
                          onChange={(e) => updateBanner({ ...ban, title: e.target.value })}
                          className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Subtítulo</label>
                        <input
                          type="text"
                          value={ban.subtitle}
                          onChange={(e) => updateBanner({ ...ban, subtitle: e.target.value })}
                          className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Texto botón CTA</label>
                        <input
                          type="text"
                          value={ban.ctaLabel}
                          onChange={(e) => updateBanner({ ...ban, ctaLabel: e.target.value })}
                          className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-extrabold">Clientes Club Brasa (Demo)</h1>
                <button
                  type="button"
                  onClick={handleExportCustomersCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-bold hover:border-[#FF651D] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-500">
                      <th className="py-2.5 pr-3">Cliente</th>
                      <th className="py-2.5 pr-3">Distrito</th>
                      <th className="py-2.5 pr-3">Nivel</th>
                      <th className="py-2.5 pr-3 text-right">Puntos</th>
                      <th className="py-2.5 pr-3 text-right">Pedidos</th>
                      <th className="py-2.5 pl-3 text-right">Consumo Acumulado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-bold">{c.name}</p>
                          <p className="text-[11px] text-neutral-500">{c.email}</p>
                        </td>
                        <td className="py-2.5 pr-3">{c.savedDistrict}</td>
                        <td className="py-2.5 pr-3 font-semibold text-[#FF651D]">{c.tier}</td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{c.points}</td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{c.ordersCount}</td>
                        <td className="py-2.5 pl-3 text-right font-mono font-bold tabular-nums">
                          {formatPEN(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. BRANCHES & DELIVERY ZONES */}
          {activeTab === 'branches' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
              <h1 className="text-lg font-extrabold">Sucursales y Zonas de Delivery en Lima</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {branches.map((b) => (
                  <div key={b.id} className="p-4 rounded-xl border border-neutral-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{b.name}</p>
                        <p className="text-neutral-500">{b.address}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBranchActive(b.id)}
                        className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                          b.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-[#B91C1C]'
                        }`}
                      >
                        {b.active ? 'Abierta' : 'Cerrada'}
                      </button>
                    </div>
                    <p className="text-neutral-600">
                      <strong>Zonas de cobertura:</strong> {b.zones.join(', ')}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                      <label className="font-semibold">Tarifa delivery (S/)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={b.deliveryFee}
                        onChange={(e) => updateBranchDeliveryFee(b.id, Number(e.target.value))}
                        className="w-24 rounded border border-neutral-200 px-2.5 py-1 text-right font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. STAFF & ROLES */}
          {activeTab === 'staff' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
              <div>
                <h1 className="text-lg font-extrabold">Usuarios y Roles Simulados</h1>
                <p className="text-xs text-neutral-500">
                  Control de acceso referencial para futura integración con Laravel Sanctum / Spatie Permissions. No incluye contraseñas reales.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-500">
                      <th className="py-2.5 pr-3">Usuario</th>
                      <th className="py-2.5 pr-3">Rol</th>
                      <th className="py-2.5 pr-3">Sede asignada</th>
                      <th className="py-2.5 pr-3">Permisos</th>
                      <th className="py-2.5 pl-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {staffUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-3 font-bold">{u.name}</td>
                        <td className="py-2.5 pr-3 font-semibold text-[#FF651D]">{u.role}</td>
                        <td className="py-2.5 pr-3">{u.branchName}</td>
                        <td className="py-2.5 pr-3 text-neutral-600">{u.permissions.join(' · ')}</td>
                        <td className="py-2.5 pl-3 font-semibold text-emerald-700">{u.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg font-extrabold">Reportes Comerciales</h1>
                  <p className="text-xs text-neutral-500">
                    Desglose por método de pago peruano y canal de atención.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181818] text-white text-xs font-bold hover:bg-[#FF651D] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Descargar Reporte CSV Completo
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(['yape', 'plin', 'tarjeta', 'efectivo'] as const).map((method) => {
                  const methodOrders = orders.filter((o) => o.paymentMethod === method);
                  const sum = methodOrders.reduce((s, o) => s + o.total, 0);
                  return (
                    <div key={method} className="p-4 rounded-xl border border-neutral-200">
                      <p className="text-xs font-bold uppercase text-neutral-500">{method}</p>
                      <p className="mt-1 font-mono text-xl font-extrabold tabular-nums">
                        {formatPEN(sum)}
                      </p>
                      <p className="text-xs text-neutral-500">{methodOrders.length} transacciones</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. BUSINESS SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4 max-w-2xl">
              <h1 className="text-lg font-extrabold">Configuración Centralizada del Negocio</h1>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold mb-1">Nombre comercial</label>
                  <input
                    type="text"
                    value={settings.brandName}
                    onChange={(e) => updateSettings({ brandName: sanitizeText(e.target.value, 40) })}
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Texto de barra superior promocional</label>
                  <input
                    type="text"
                    value={settings.topPromoText}
                    onChange={(e) =>
                      updateSettings({ topPromoText: sanitizeText(e.target.value, 140) })
                    }
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-1">Número WhatsApp flotante (519...)</label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        updateSettings({ whatsappNumber: e.target.value.replace(/\D/g, '') })
                      }
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Envío gratis desde (S/)</label>
                    <input
                      type="number"
                      min="0"
                      value={settings.freeDeliveryThreshold}
                      onChange={(e) =>
                        updateSettings({ freeDeliveryThreshold: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
