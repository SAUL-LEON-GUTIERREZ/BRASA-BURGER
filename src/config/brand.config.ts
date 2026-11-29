import type { BusinessSettings, ProductCategory } from '../types/domain';

export const BRAND_COLORS = {
  charcoal: '#181818',
  fireOrange: '#FF651D',
  cream: '#FFF4E3',
  intenseRed: '#B91C1C',
  white: '#FFFFFF',
} as const;

export const INITIAL_BUSINESS_SETTINGS: BusinessSettings = {
  brandName: 'BRASA BURGER',
  developerName: 'HONKO Software',
  topPromoText: 'Envío gratis desde S/ 49 o 15% OFF en tu primer pedido con el cupón BIENVENIDO15',
  topPromoCoupon: 'BIENVENIDO15',
  whatsappNumber: '51999888777',
  whatsappDefaultMessage: 'Hola BRASA BURGER, quisiera hacer un pedido desde la web.',
  freeDeliveryThreshold: 49,
  igvRate: 0.18,
  pointsPer10Soles: 10,
  pointRedeemValueSoles: 0.1,
};

export const CATEGORY_DEFINITIONS: {
  id: ProductCategory;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'promociones',
    label: 'Promociones',
    shortLabel: 'Promos',
    description: 'Descuentos exclusivos y ofertas por tiempo limitado.',
  },
  {
    id: 'clasicas',
    label: 'Hamburguesas Clásicas',
    shortLabel: 'Clásicas',
    description: 'Carne 100% res a la parrilla en pan brioche artesanal.',
  },
  {
    id: 'premium',
    label: 'Hamburguesas Premium',
    shortLabel: 'Premium',
    description: 'Cortes Angus, quesos andinos y sazón criolla peruana.',
  },
  {
    id: 'personales',
    label: 'Combos Personales',
    shortLabel: 'Combos',
    description: 'Tu burger favorita con papas a la páprika y bebida helada.',
  },
  {
    id: 'familiares',
    label: 'Combos Familiares',
    shortLabel: 'Familiares',
    description: 'Cajas para compartir entre 2, 4 o más personas.',
  },
  {
    id: 'pollo',
    label: 'Hamburguesas de Pollo',
    shortLabel: 'Pollo',
    description: 'Pechuga crispy buttermilk o a la parrilla con ajíes peruanos.',
  },
  {
    id: 'acompanamientos',
    label: 'Acompañamientos',
    shortLabel: 'Papas & Extras',
    description: 'Papas brasa, aros cerveceros y tenders crocantes.',
  },
  {
    id: 'bebidas',
    label: 'Bebidas',
    shortLabel: 'Bebidas',
    description: 'Chicha morada de la casa, limonadas frozen y gaseosas.',
  },
  {
    id: 'postres',
    label: 'Postres',
    shortLabel: 'Postres',
    description: 'Milkshakes de lúcuma, brownies tibios y pie de limón.',
  },
];

export const REPOSITORY_INFO = {
  repoUrl: 'https://github.com/SAUL-LEON-GUTIERREZ/brasa-burger',
  demoUrl: 'https://saul-leon-gutierrez.github.io/brasa-burger/',
  license: 'MIT',
};

export function resolveAssetUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}
