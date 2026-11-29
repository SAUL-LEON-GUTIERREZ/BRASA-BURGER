import type { Coupon, KdsOrderStatus, Order } from '../types/domain';

export const KDS_STATUS_LABELS: Record<KdsOrderStatus, string> = {
  recibido: 'Pedido recibido',
  confirmado: 'Confirmado',
  en_preparacion: 'En preparación',
  listo: 'Listo para entregar',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const KDS_NEXT_STATUS: Partial<Record<KdsOrderStatus, KdsOrderStatus>> = {
  recibido: 'confirmado',
  confirmado: 'en_preparacion',
  en_preparacion: 'listo',
  listo: 'en_camino',
  en_camino: 'entregado',
};

export const KDS_NEXT_ACTION_LABEL: Partial<Record<KdsOrderStatus, string>> = {
  recibido: 'Confirmar pedido',
  confirmado: 'Enviar a parrilla',
  en_preparacion: 'Marcar listo',
  listo: 'Despachar',
  en_camino: 'Marcar entregado',
};

export function calculateCouponDiscount(coupon: Coupon | undefined, subtotal: number): number {
  if (!coupon || !coupon.active || subtotal < coupon.minSubtotal) {
    return 0;
  }
  if (coupon.type === 'percentage') {
    return Number(((subtotal * coupon.value) / 100).toFixed(2));
  }
  return Number(Math.min(subtotal, coupon.value).toFixed(2));
}

export function calculateOrderTotals(params: {
  subtotal: number;
  discount: number;
  pointsDiscount: number;
  deliveryType: 'delivery' | 'pickup';
  branchDeliveryFee: number;
  freeDeliveryThreshold: number;
  igvRate: number;
}) {
  const safeSubtotal = Math.max(0, Number(params.subtotal.toFixed(2)));
  const totalDiscount = Math.min(safeSubtotal, Number((params.discount + params.pointsDiscount).toFixed(2)));
  const netMerchandise = Math.max(0, Number((safeSubtotal - totalDiscount).toFixed(2)));
  const deliveryFee =
    params.deliveryType === 'pickup'
      ? 0
      : netMerchandise >= params.freeDeliveryThreshold
      ? 0
      : params.branchDeliveryFee;
  const total = Number((netMerchandise + deliveryFee).toFixed(2));
  // Prices in Peru include IGV (18%)
  const igvIncluded = Number((total - total / (1 + params.igvRate)).toFixed(2));

  return {
    subtotal: safeSubtotal,
    discount: totalDiscount,
    deliveryFee,
    igvIncluded,
    total,
  };
}

/**
 * Pure helper simulating a Laravel/MySQL REST endpoint configuration check.
 * In demo mode, reads/writes go through Zustand LocalStorage persistence.
 */
export function getIntegrationModeInfo() {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  return {
    mode: apiUrl ? ('rest_api' as const) : ('demo_localstorage' as const),
    apiUrl: apiUrl || null,
    label: apiUrl ? 'Conectado a API REST' : 'Modo Demostración (LocalStorage)',
  };
}

export function buildOrderTimelineSteps(order: Order): {
  key: KdsOrderStatus;
  label: string;
  completed: boolean;
  active: boolean;
}[] {
  const sequence: KdsOrderStatus[] =
    order.deliveryType === 'pickup'
      ? ['recibido', 'confirmado', 'en_preparacion', 'listo', 'entregado']
      : ['recibido', 'confirmado', 'en_preparacion', 'listo', 'en_camino', 'entregado'];

  const currentIdx = sequence.indexOf(order.status);
  return sequence.map((status, index) => ({
    key: status,
    label:
      status === 'listo' && order.deliveryType === 'pickup'
        ? 'Listo para recoger en tienda'
        : KDS_STATUS_LABELS[status],
    completed: order.status !== 'cancelado' && currentIdx > index,
    active: order.status !== 'cancelado' && currentIdx === index,
  }));
}
