import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_BUSINESS_SETTINGS } from '../config/brand.config';
import { INITIAL_CATALOG } from '../data/catalog';
import {
  INITIAL_BANNERS,
  INITIAL_BRANCHES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
  INITIAL_STAFF_USERS,
} from '../data/seedData';
import { calculateCouponDiscount, calculateOrderTotals } from '../services/restaurant.service';
import type {
  Branch,
  BusinessSettings,
  CartItem,
  Coupon,
  CustomerProfile,
  DemoStaffUser,
  InventoryItem,
  KdsOrderStatus,
  Order,
  OrderDeliveryType,
  OrderPriority,
  PaymentMethod,
  Product,
  ProductCategory,
  PromoBanner,
} from '../types/domain';
import { sanitizeText } from '../utils/security';

export interface AppState {
  // Persisted Domain Data (Demo mode via LocalStorage)
  products: Product[];
  branches: Branch[];
  coupons: Coupon[];
  inventory: InventoryItem[];
  banners: PromoBanner[];
  customers: CustomerProfile[];
  staffUsers: DemoStaffUser[];
  orders: Order[];
  settings: BusinessSettings;

  // Storefront Session & UI State
  deliveryType: OrderDeliveryType;
  selectedBranchId: string;
  selectedDistrict: string;
  searchQuery: string;
  activeCategory: ProductCategory | 'all';
  cart: CartItem[];
  appliedCouponCode: string | null;
  redeemPoints: boolean;
  activeCustomerId: string | null; // null = guest mode
  promoBarDismissed: boolean;
  isCartOpen: boolean;
  customizingProductId: string | null;
  toastMessage: string | null;

  // Storefront Actions
  setDeliveryType: (type: OrderDeliveryType) => void;
  setSelectedBranchId: (branchId: string) => void;
  setSelectedDistrict: (district: string) => void;
  setSearchQuery: (query: string) => void;
  setActiveCategory: (category: ProductCategory | 'all') => void;
  setCartOpen: (open: boolean) => void;
  setCustomizingProductId: (productId: string | null) => void;
  dismissPromoBar: () => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // Customer Account Demo Actions
  loginDemoCustomer: (customerId?: string) => void;
  logoutCustomer: () => void;
  setRedeemPoints: (redeem: boolean) => void;

  // Cart Actions
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Checkout / Order Creation
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    address: string;
    reference: string;
    scheduledFor: string;
    paymentMethod: PaymentMethod;
    cashTendered?: number;
    cardLast4?: string;
  }) => Order;

  // Admin & KDS Actions
  updateOrderStatus: (orderId: string, status: KdsOrderStatus) => void;
  updateOrderPriority: (orderId: string, priority: OrderPriority) => void;
  simulateIncomingOrder: () => Order;

  upsertProduct: (product: Product) => void;
  toggleProductAvailability: (productId: string) => void;
  deleteProduct: (productId: string) => void;

  upsertCoupon: (coupon: Coupon) => void;
  toggleCouponActive: (couponId: string) => void;

  restockInventory: (itemId: string, addQty: number) => void;
  toggleBranchActive: (branchId: string) => void;
  updateBranchDeliveryFee: (branchId: string, fee: number) => void;
  updateBanner: (banner: PromoBanner) => void;
  updateSettings: (partial: Partial<BusinessSettings>) => void;

  resetDemoState: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      products: INITIAL_CATALOG,
      branches: INITIAL_BRANCHES,
      coupons: INITIAL_COUPONS,
      inventory: INITIAL_INVENTORY,
      banners: INITIAL_BANNERS,
      customers: INITIAL_CUSTOMERS,
      staffUsers: INITIAL_STAFF_USERS,
      orders: INITIAL_ORDERS,
      settings: INITIAL_BUSINESS_SETTINGS,

      deliveryType: 'delivery',
      selectedBranchId: INITIAL_BRANCHES[0].id,
      selectedDistrict: INITIAL_BRANCHES[0].district,
      searchQuery: '',
      activeCategory: 'all',
      cart: [],
      appliedCouponCode: null,
      redeemPoints: false,
      activeCustomerId: INITIAL_CUSTOMERS[0].id,
      promoBarDismissed: false,
      isCartOpen: false,
      customizingProductId: null,
      toastMessage: null,

      setDeliveryType: (deliveryType) => set({ deliveryType }),
      setSelectedBranchId: (selectedBranchId) => {
        const branch = get().branches.find((b) => b.id === selectedBranchId);
        set({
          selectedBranchId,
          selectedDistrict: branch ? branch.district : get().selectedDistrict,
        });
      },
      setSelectedDistrict: (selectedDistrict) => set({ selectedDistrict }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setActiveCategory: (activeCategory) => set({ activeCategory }),
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setCustomizingProductId: (customizingProductId) => set({ customizingProductId }),
      dismissPromoBar: () => set({ promoBarDismissed: true }),
      showToast: (toastMessage) => set({ toastMessage }),
      clearToast: () => set({ toastMessage: null }),

      loginDemoCustomer: (customerId = INITIAL_CUSTOMERS[0].id) =>
        set({ activeCustomerId: customerId, toastMessage: 'Sesión Club Brasa iniciada (Modo Demo)' }),
      logoutCustomer: () => set({ activeCustomerId: null, redeemPoints: false }),
      setRedeemPoints: (redeemPoints) => set({ redeemPoints }),

      addToCart: (item) => {
        const signature = `${item.productId}::${item.variantId}::${[...item.removedIngredients]
          .sort()
          .join(',')}::${item.addedExtras
          .map((e) => e.id)
          .sort()
          .join(',')}::${item.notes}`;

        const existing = get().cart.find((c) => {
          const cSig = `${c.productId}::${c.variantId}::${[...c.removedIngredients]
            .sort()
            .join(',')}::${c.addedExtras
            .map((e) => e.id)
            .sort()
            .join(',')}::${c.notes}`;
          return cSig === signature;
        });

        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.cartItemId === existing.cartItemId ? { ...c, quantity: c.quantity + item.quantity } : c
            ),
            toastMessage: `Se agregó otro ${item.name} al carrito`,
          });
        } else {
          const cartItemId = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          set({
            cart: [...get().cart, { ...item, cartItemId }],
            toastMessage: `${item.name} agregado al carrito`,
          });
        }
      },

      updateCartQty: (cartItemId, delta) => {
        set({
          cart: get()
            .cart.map((c) => (c.cartItemId === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
            .filter((c) => c.quantity > 0),
        });
      },

      removeCartItem: (cartItemId) => {
        set({ cart: get().cart.filter((c) => c.cartItemId !== cartItemId) });
      },

      clearCart: () => set({ cart: [], appliedCouponCode: null, redeemPoints: false }),

      applyCoupon: (rawCode) => {
        const code = sanitizeText(rawCode, 24).toUpperCase();
        const coupon = get().coupons.find((c) => c.code.toUpperCase() === code && c.active);
        if (!coupon) {
          return { ok: false, message: 'Cupón no válido o inactivo.' };
        }
        const subtotal = get().cart.reduce((acc, item) => acc + item.unitTotal * item.quantity, 0);
        if (subtotal < coupon.minSubtotal) {
          return {
            ok: false,
            message: `Este cupón requiere un pedido mínimo de S/ ${coupon.minSubtotal.toFixed(2)}.`,
          };
        }
        set({ appliedCouponCode: coupon.code });
        return { ok: true, message: `Cupón ${coupon.code} aplicado: ${coupon.description}` };
      },

      removeCoupon: () => set({ appliedCouponCode: null }),

      placeOrder: (params) => {
        const state = get();
        const branch = state.branches.find((b) => b.id === state.selectedBranchId) || state.branches[0];
        const subtotal = state.cart.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0);
        const activeCoupon = state.coupons.find(
          (c) => c.code === state.appliedCouponCode && c.active
        );
        const couponDiscount = calculateCouponDiscount(activeCoupon, subtotal);

        const activeCustomer = state.activeCustomerId
          ? state.customers.find((c) => c.id === state.activeCustomerId)
          : undefined;

        const maxRedeemablePoints =
          state.redeemPoints && activeCustomer ? Math.min(activeCustomer.points, 200) : 0;
        const pointsDiscount = Number(
          (maxRedeemablePoints * state.settings.pointRedeemValueSoles).toFixed(2)
        );

        const totals = calculateOrderTotals({
          subtotal,
          discount: couponDiscount,
          pointsDiscount,
          deliveryType: state.deliveryType,
          branchDeliveryFee: branch.deliveryFee,
          freeDeliveryThreshold: state.settings.freeDeliveryThreshold,
          igvRate: state.settings.igvRate,
        });

        const nextSeq = 1049 + state.orders.length;
        const orderNumber = `BB-${nextSeq}`;
        const nowIso = new Date().toISOString();
        const pointsEarned = activeCustomer
          ? Math.floor(totals.total / 10) * state.settings.pointsPer10Soles
          : 0;

        let paymentReference = 'EFECTIVO-CONTRAENTREGA';
        if (params.paymentMethod === 'yape') {
          paymentReference = `YAPE-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
        } else if (params.paymentMethod === 'plin') {
          paymentReference = `PLIN-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
        } else if (params.paymentMethod === 'tarjeta') {
          const last4 = (params.cardLast4 || '4242').slice(-4);
          paymentReference = `TARJETA-DEMO-${last4}`;
        }

        const newOrder: Order = {
          id: `ord-${nextSeq}-${Date.now()}`,
          orderNumber,
          createdAt: nowIso,
          updatedAt: nowIso,
          status: 'recibido',
          priority: 'normal',
          deliveryType: state.deliveryType,
          branchId: branch.id,
          branchName: branch.name,
          district: state.selectedDistrict,
          address:
            state.deliveryType === 'pickup'
              ? `Recojo en tienda · ${branch.address}`
              : sanitizeText(params.address, 180),
          reference: sanitizeText(params.reference, 140),
          scheduledFor: sanitizeText(params.scheduledFor, 60) || 'Lo antes posible',
          customerName: sanitizeText(params.customerName, 80),
          customerPhone: sanitizeText(params.customerPhone, 15),
          customerEmail: sanitizeText(params.customerEmail, 100),
          isGuest: !activeCustomer,
          paymentMethod: params.paymentMethod,
          paymentReference,
          cashTendered: params.cashTendered,
          couponCode: activeCoupon?.code,
          pointsRedeemed: maxRedeemablePoints,
          pointsEarned,
          subtotal: totals.subtotal,
          discount: totals.discount,
          deliveryFee: totals.deliveryFee,
          igvIncluded: totals.igvIncluded,
          total: totals.total,
          items: state.cart.map((c) => ({
            productId: c.productId,
            name: c.name,
            variantName: c.variantName,
            removedIngredients: c.removedIngredients,
            addedExtras: c.addedExtras.map((e) => e.name),
            notes: c.notes,
            quantity: c.quantity,
            unitTotal: c.unitTotal,
            lineTotal: Number((c.unitTotal * c.quantity).toFixed(2)),
          })),
        };

        // Deduct simulated inventory proportional to burger/fries quantities
        const totalUnits = state.cart.reduce((acc, c) => acc + c.quantity, 0);
        const updatedInventory = state.inventory.map((inv) => {
          if (inv.id === 'inv-1' || inv.id === 'inv-2') {
            return { ...inv, stock: Math.max(0, inv.stock - totalUnits), lastUpdated: 'Justo ahora' };
          }
          return inv;
        });

        const updatedCustomers = activeCustomer
          ? state.customers.map((cust) =>
              cust.id === activeCustomer.id
                ? {
                    ...cust,
                    points: Math.max(0, cust.points - maxRedeemablePoints + pointsEarned),
                    ordersCount: cust.ordersCount + 1,
                    totalSpent: Number((cust.totalSpent + totals.total).toFixed(2)),
                    tier:
                      cust.points + pointsEarned >= 800
                        ? ('Leyenda' as const)
                        : cust.points + pointsEarned >= 350
                        ? ('Fuego' as const)
                        : ('Carbón' as const),
                  }
                : cust
            )
          : state.customers;

        set({
          orders: [newOrder, ...state.orders],
          inventory: updatedInventory,
          customers: updatedCustomers,
          cart: [],
          appliedCouponCode: null,
          redeemPoints: false,
          isCartOpen: false,
        });

        return newOrder;
      },

      updateOrderStatus: (orderId, status) =>
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
          ),
        }),

      updateOrderPriority: (orderId, priority) =>
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, priority, updatedAt: new Date().toISOString() } : o
          ),
        }),

      simulateIncomingOrder: () => {
        const state = get();
        const branch = state.branches[Math.floor(Math.random() * state.branches.length)];
        const sampleProduct =
          state.products.find((p) => p.category === 'premium') || state.products[0];
        const nextSeq = 1049 + state.orders.length;
        const nowIso = new Date().toISOString();
        const isDelivery = Math.random() > 0.35;
        const deliveryFee = isDelivery ? branch.deliveryFee : 0;
        const total = Number((sampleProduct.price + deliveryFee).toFixed(2));

        const simOrder: Order = {
          id: `ord-sim-${nextSeq}-${Date.now()}`,
          orderNumber: `BB-${nextSeq}`,
          createdAt: nowIso,
          updatedAt: nowIso,
          status: 'recibido',
          priority: Math.random() > 0.7 ? 'alta' : 'normal',
          deliveryType: isDelivery ? 'delivery' : 'pickup',
          branchId: branch.id,
          branchName: branch.name,
          district: branch.district,
          address: isDelivery ? 'Av. Pardo 740, Dpto 204' : `Recojo en tienda · ${branch.address}`,
          reference: 'Pedido simulado desde panel demo',
          scheduledFor: 'Lo antes posible',
          customerName: 'Cliente Simulado Web',
          customerPhone: '987000111',
          customerEmail: 'demo@brasaburger.pe',
          isGuest: true,
          paymentMethod: 'yape',
          paymentReference: `YAPE-SIM-${nextSeq}`,
          pointsRedeemed: 0,
          pointsEarned: 0,
          subtotal: sampleProduct.price,
          discount: 0,
          deliveryFee,
          igvIncluded: Number((total - total / 1.18).toFixed(2)),
          total,
          items: [
            {
              productId: sampleProduct.id,
              name: sampleProduct.name,
              variantName: sampleProduct.variants[0]?.name || 'Estándar',
              removedIngredients: [],
              addedExtras: ['Queso Cheddar extra'],
              notes: 'Orden de prueba KDS',
              quantity: 1,
              unitTotal: sampleProduct.price,
              lineTotal: sampleProduct.price,
            },
          ],
        };

        set({
          orders: [simOrder, ...state.orders],
          toastMessage: `Nuevo pedido simulado ${simOrder.orderNumber} enviado a Cocina`,
        });
        return simOrder;
      },

      upsertProduct: (product) => {
        const exists = get().products.some((p) => p.id === product.id);
        set({
          products: exists
            ? get().products.map((p) => (p.id === product.id ? product : p))
            : [product, ...get().products],
          toastMessage: exists ? `Producto "${product.name}" actualizado` : `Producto "${product.name}" creado`,
        });
      },

      toggleProductAvailability: (productId) =>
        set({
          products: get().products.map((p) =>
            p.id === productId ? { ...p, available: !p.available } : p
          ),
        }),

      deleteProduct: (productId) =>
        set({
          products: get().products.filter((p) => p.id !== productId),
          toastMessage: 'Producto eliminado del catálogo demo',
        }),

      upsertCoupon: (coupon) => {
        const exists = get().coupons.some((c) => c.id === coupon.id);
        set({
          coupons: exists
            ? get().coupons.map((c) => (c.id === coupon.id ? coupon : c))
            : [coupon, ...get().coupons],
          toastMessage: `Cupón ${coupon.code} guardado`,
        });
      },

      toggleCouponActive: (couponId) =>
        set({
          coupons: get().coupons.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c)),
        }),

      restockInventory: (itemId, addQty) =>
        set({
          inventory: get().inventory.map((i) =>
            i.id === itemId
              ? { ...i, stock: Math.max(0, i.stock + addQty), lastUpdated: 'Justo ahora' }
              : i
          ),
        }),

      toggleBranchActive: (branchId) =>
        set({
          branches: get().branches.map((b) =>
            b.id === branchId ? { ...b, active: !b.active } : b
          ),
        }),

      updateBranchDeliveryFee: (branchId, fee) =>
        set({
          branches: get().branches.map((b) =>
            b.id === branchId ? { ...b, deliveryFee: Math.max(0, fee) } : b
          ),
        }),

      updateBanner: (banner) =>
        set({
          banners: get().banners.map((b) => (b.id === banner.id ? banner : b)),
          toastMessage: 'Banner publicitario actualizado',
        }),

      updateSettings: (partial) =>
        set({
          settings: { ...get().settings, ...partial },
          toastMessage: 'Configuración guardada en navegador',
        }),

      resetDemoState: () =>
        set({
          products: INITIAL_CATALOG,
          branches: INITIAL_BRANCHES,
          coupons: INITIAL_COUPONS,
          inventory: INITIAL_INVENTORY,
          banners: INITIAL_BANNERS,
          customers: INITIAL_CUSTOMERS,
          staffUsers: INITIAL_STAFF_USERS,
          orders: INITIAL_ORDERS,
          settings: INITIAL_BUSINESS_SETTINGS,
          cart: [],
          appliedCouponCode: null,
          redeemPoints: false,
          toastMessage: 'Datos de demostración restablecidos',
        }),
    }),
    {
      name: 'brasa-burger-demo-v1',
      version: 2,
      migrate: (persistedState: unknown) => {
        const s = (persistedState && typeof persistedState === 'object' ? persistedState : {}) as Record<
          string,
          unknown
        >;

        const rawBranches = Array.isArray(s.branches) ? (s.branches as Partial<Branch>[]) : [];
        const migratedBranches: Branch[] =
          rawBranches.length > 0
            ? rawBranches.map((b, idx) => {
                const seed = INITIAL_BRANCHES.find((sb) => sb.id === b.id) || INITIAL_BRANCHES[idx % INITIAL_BRANCHES.length];
                return {
                  ...seed,
                  ...b,
                  lat: Number.isFinite(b.lat) ? (b.lat as number) : seed.lat,
                  lng: Number.isFinite(b.lng) ? (b.lng as number) : seed.lng,
                  zones: Array.isArray(b.zones) && b.zones.length > 0 ? b.zones : seed.zones,
                };
              })
            : INITIAL_BRANCHES;

        const selectedBranchId =
          typeof s.selectedBranchId === 'string' &&
          migratedBranches.some((b) => b.id === s.selectedBranchId)
            ? s.selectedBranchId
            : migratedBranches[0].id;

        return {
          ...s,
          branches: migratedBranches,
          selectedBranchId,
          products:
            Array.isArray(s.products) && s.products.length > 0
              ? (s.products as Product[])
              : INITIAL_CATALOG,
          banners:
            Array.isArray(s.banners) && s.banners.length > 0
              ? (s.banners as PromoBanner[])
              : INITIAL_BANNERS,
          coupons:
            Array.isArray(s.coupons) && s.coupons.length > 0
              ? (s.coupons as Coupon[])
              : INITIAL_COUPONS,
          inventory:
            Array.isArray(s.inventory) && s.inventory.length > 0
              ? (s.inventory as InventoryItem[])
              : INITIAL_INVENTORY,
          customers:
            Array.isArray(s.customers) && s.customers.length > 0
              ? (s.customers as CustomerProfile[])
              : INITIAL_CUSTOMERS,
          orders:
            Array.isArray(s.orders) && s.orders.length > 0
              ? (s.orders as Order[])
              : INITIAL_ORDERS,
          settings:
            s.settings && typeof s.settings === 'object'
              ? { ...INITIAL_BUSINESS_SETTINGS, ...(s.settings as Partial<BusinessSettings>) }
              : INITIAL_BUSINESS_SETTINGS,
        };
      },
      merge: (persistedState, currentState) => {
        const persisted = (
          persistedState && typeof persistedState === 'object' ? persistedState : {}
        ) as Partial<AppState>;
        const mergedBranches =
          Array.isArray(persisted.branches) && persisted.branches.length > 0
            ? persisted.branches.map((b, idx) => {
                const seed =
                  INITIAL_BRANCHES.find((sb) => sb.id === b.id) ||
                  INITIAL_BRANCHES[idx % INITIAL_BRANCHES.length];
                return {
                  ...seed,
                  ...b,
                  lat: Number.isFinite(b.lat) ? b.lat : seed.lat,
                  lng: Number.isFinite(b.lng) ? b.lng : seed.lng,
                  zones: Array.isArray(b.zones) && b.zones.length > 0 ? b.zones : seed.zones,
                };
              })
            : currentState.branches;

        return {
          ...currentState,
          ...persisted,
          branches: mergedBranches,
          selectedBranchId:
            persisted.selectedBranchId &&
            mergedBranches.some((b) => b.id === persisted.selectedBranchId)
              ? persisted.selectedBranchId
              : mergedBranches[0].id,
          settings: {
            ...currentState.settings,
            ...(persisted.settings || {}),
          },
        };
      },
      partialize: (state) => ({
        products: state.products,
        branches: state.branches,
        coupons: state.coupons,
        inventory: state.inventory,
        banners: state.banners,
        customers: state.customers,
        orders: state.orders,
        settings: state.settings,
        deliveryType: state.deliveryType,
        selectedBranchId: state.selectedBranchId,
        selectedDistrict: state.selectedDistrict,
        cart: state.cart,
        appliedCouponCode: state.appliedCouponCode,
        activeCustomerId: state.activeCustomerId,
      }),
    }
  )
);
