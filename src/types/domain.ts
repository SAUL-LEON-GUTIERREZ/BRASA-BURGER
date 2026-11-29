export type ProductCategory =
  | 'clasicas'
  | 'premium'
  | 'pollo'
  | 'personales'
  | 'familiares'
  | 'acompanamientos'
  | 'bebidas'
  | 'postres'
  | 'promociones';

export type OrderDeliveryType = 'delivery' | 'pickup';

export type PaymentMethod = 'yape' | 'plin' | 'tarjeta' | 'efectivo';

export type KdsOrderStatus =
  | 'recibido'
  | 'confirmado'
  | 'en_preparacion'
  | 'listo'
  | 'en_camino'
  | 'entregado'
  | 'cancelado';

export type OrderPriority = 'normal' | 'alta' | 'urgente';

export interface ProductIngredient {
  id: string;
  name: string;
  removable: boolean;
  defaultIncluded: boolean;
}

export interface ProductVariant {
  id: string;
  name: string;
  priceDelta: number;
}

export interface ProductExtra {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  available: boolean;
  isBestSeller?: boolean;
  isLimitedOffer?: boolean;
  limitedLabel?: string;
  prepMinutes: number;
  calories: number;
  ingredients: ProductIngredient[];
  variants: ProductVariant[];
  extras: ProductExtra[];
  crossSellIds: string[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  image: string;
  basePrice: number;
  variantId: string;
  variantName: string;
  variantPriceDelta: number;
  removedIngredients: string[];
  addedExtras: { id: string; name: string; price: number }[];
  notes: string;
  quantity: number;
  unitTotal: number;
}

export interface Branch {
  id: string;
  name: string;
  district: string;
  address: string;
  phone: string;
  hours: string;
  deliveryFee: number;
  minOrder: number;
  estimatedMinutes: number;
  active: boolean;
  zones: string[];
  lat: number;
  lng: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSubtotal: number;
  active: boolean;
  expiresAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  minThreshold: number;
  lastUpdated: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory: ProductCategory | 'all';
  badgeText: string;
  image: string;
  active: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dni?: string;
  points: number;
  tier: 'Carbón' | 'Fuego' | 'Leyenda';
  savedAddress: string;
  savedDistrict: string;
  ordersCount: number;
  totalSpent: number;
}

export interface DemoStaffUser {
  id: string;
  name: string;
  role: 'Super Admin' | 'Gerente de Sede' | 'Cajero POS' | 'Chef KDS';
  branchName: string;
  status: 'Activo' | 'En turno' | 'Inactivo';
  permissions: string[];
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  variantName: string;
  removedIngredients: string[];
  addedExtras: string[];
  notes: string;
  quantity: number;
  unitTotal: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  status: KdsOrderStatus;
  priority: OrderPriority;
  deliveryType: OrderDeliveryType;
  branchId: string;
  branchName: string;
  district: string;
  address: string;
  reference: string;
  scheduledFor: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  cashTendered?: number;
  couponCode?: string;
  pointsRedeemed: number;
  pointsEarned: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  igvIncluded: number;
  total: number;
  items: OrderItemSnapshot[];
}

export interface BusinessSettings {
  brandName: string;
  developerName: string;
  topPromoText: string;
  topPromoCoupon: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  freeDeliveryThreshold: number;
  igvRate: number;
  pointsPer10Soles: number;
  pointRedeemValueSoles: number;
}
