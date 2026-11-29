import type {
  Branch,
  Coupon,
  CustomerProfile,
  Order,
  OrderDeliveryType,
  PaymentMethod,
  Product,
} from '../types/domain';

/**
 * Service contracts designed for clean migration from LocalStorage Demo
 * to a production Laravel + MySQL REST API, SUNAT e-invoicing, POS, and Payment Gateways.
 */

export interface CreateOrderPayload {
  deliveryType: OrderDeliveryType;
  branchId: string;
  district: string;
  address: string;
  reference: string;
  scheduledFor: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  cashTendered?: number;
  couponCode?: string;
  pointsToRedeem: number;
  items: {
    productId: string;
    variantId: string;
    removedIngredients: string[];
    addedExtraIds: string[];
    notes: string;
    quantity: number;
  }[];
}

export interface RestaurantRepository {
  getCatalog(): Promise<Product[]>;
  getBranches(): Promise<Branch[]>;
  validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; coupon?: Coupon; reason?: string }>;
  submitOrder(payload: CreateOrderPayload): Promise<Order>;
  getOrderById(orderId: string): Promise<Order | null>;
  getCustomerProfile(): Promise<CustomerProfile>;
}

/**
 * Future integrations blueprint interfaces (Laravel Sanctum + MySQL + SUNAT + Culqi/Niubiz)
 */
export interface PaymentGatewayAdapter {
  provider: 'culqi' | 'niubiz' | 'izipay' | 'yape_api';
  createChargeIntent(orderId: string, amountPEN: number): Promise<{ intentId: string; qrOrToken: string }>;
}

export interface SunatElectronicInvoiceAdapter {
  emitComprobante(order: Order, docType: 'BOLETA' | 'FACTURA', docNumber: string): Promise<{
    serieCorrelativo: string;
    hashCpe: string;
    xmlUrl: string;
  }>;
}

export interface PosSyncAdapter {
  pushOrderToPos(order: Order): Promise<{ posTicketId: string; syncedAt: string }>;
}
