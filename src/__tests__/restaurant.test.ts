import { describe, expect, it } from 'vitest';
import { INITIAL_CATALOG } from '../data/catalog';
import { INITIAL_COUPONS } from '../data/seedData';
import {
  calculateCouponDiscount,
  calculateOrderTotals,
  KDS_NEXT_STATUS,
} from '../services/restaurant.service';
import {
  buildSafeWhatsAppHref,
  escapeCsvCell,
  isValidEmail,
  isValidPeruvianPhone,
  sanitizeSafeUrl,
  sanitizeText,
} from '../utils/security';

describe('BRASA BURGER Catalog & Business Rules', () => {
  it('contains at least 30 products distributed across all 9 categories', () => {
    expect(INITIAL_CATALOG.length).toBeGreaterThanOrEqual(30);
    const categories = new Set(INITIAL_CATALOG.map((p) => p.category));
    expect(categories.size).toBe(9);
  });

  it('calculates percentage and fixed coupon discounts accurately', () => {
    const pctCoupon = INITIAL_COUPONS.find((c) => c.code === 'BIENVENIDO15');
    const fixedCoupon = INITIAL_COUPONS.find((c) => c.code === 'BRASAFUEGO');

    expect(calculateCouponDiscount(pctCoupon, 100)).toBe(15);
    expect(calculateCouponDiscount(pctCoupon, 20)).toBe(0); // below minSubtotal
    expect(calculateCouponDiscount(fixedCoupon, 50)).toBe(8);
  });

  it('calculates order totals with free delivery threshold and Peruvian 18% IGV', () => {
    const belowThreshold = calculateOrderTotals({
      subtotal: 30,
      discount: 0,
      pointsDiscount: 0,
      deliveryType: 'delivery',
      branchDeliveryFee: 5.9,
      freeDeliveryThreshold: 49,
      igvRate: 0.18,
    });
    expect(belowThreshold.deliveryFee).toBe(5.9);
    expect(belowThreshold.total).toBe(35.9);

    const aboveThreshold = calculateOrderTotals({
      subtotal: 60,
      discount: 5,
      pointsDiscount: 0,
      deliveryType: 'delivery',
      branchDeliveryFee: 5.9,
      freeDeliveryThreshold: 49,
      igvRate: 0.18,
    });
    expect(aboveThreshold.deliveryFee).toBe(0);
    expect(aboveThreshold.total).toBe(55);
    expect(aboveThreshold.igvIncluded).toBeCloseTo(8.39, 2);
  });

  it('advances KDS order lifecycle states cleanly', () => {
    expect(KDS_NEXT_STATUS.recibido).toBe('confirmado');
    expect(KDS_NEXT_STATUS.confirmado).toBe('en_preparacion');
    expect(KDS_NEXT_STATUS.en_preparacion).toBe('listo');
    expect(KDS_NEXT_STATUS.listo).toBe('en_camino');
    expect(KDS_NEXT_STATUS.en_camino).toBe('entregado');
  });
});

describe('Security & Validation Utilities', () => {
  it('sanitizes XSS payloads and unsafe URL protocols', () => {
    expect(sanitizeText('<script>alert(1)</script>Sin cebolla')).toBe('scriptalert(1)/scriptSin cebolla');
    expect(sanitizeSafeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeSafeUrl('https://brasaburger.pe/logo.png')).toBe('https://brasaburger.pe/logo.png');
    expect(sanitizeSafeUrl('/src/assets/images/hero.jpg')).toBe('/src/assets/images/hero.jpg');
  });

  it('validates Peruvian mobile phone numbers and emails', () => {
    expect(isValidPeruvianPhone('987654321')).toBe(true);
    expect(isValidPeruvianPhone('51987654321')).toBe(true);
    expect(isValidPeruvianPhone('12345')).toBe(false);
    expect(isValidEmail('cliente@brasaburger.pe')).toBe(true);
    expect(isValidEmail('invalido')).toBe(false);
  });

  it('neutralizes CSV formula injection and builds safe WhatsApp links', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(buildSafeWhatsAppHref('51999888777', 'Hola <script>')).toContain(
      'https://wa.me/51999888777?text='
    );
  });
});
