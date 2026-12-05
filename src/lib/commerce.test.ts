import { describe, expect, it } from 'vitest';
import {
  calculateOrderTotals,
  canTransitionOrderStatus,
  hasPermission,
  isValidPalestinianOrIntlPhone,
  normalizeArabic,
  searchProductSuggestions,
} from './commerce';
import type { Coupon, Product, ShippingZone } from '../types/store';

describe('Eileen Store Commerce Core', () => {
  it('normalizes Arabic characters accurately for search', () => {
    expect(normalizeArabic('أحذية إلكترونيات آلة')).toBe('احذيه الكترونيات اله');
    expect(normalizeArabic('ساعة ذكية')).toBe('ساعه ذكيه');
  });

  it('calculates USD totals, coupon cap, free shipping, and ILS COD estimate', () => {
    const coupon: Coupon = {
      id: 'c1',
      code: 'EILEEN20',
      type: 'percent',
      value: 20,
      minOrderUsd: 30,
      maxDiscountUsd: 15,
      usageLimitTotal: 100,
      usageCountTotal: 5,
      isActive: true,
      isDeleted: false,
    };
    const zone: ShippingZone = {
      id: 'z1',
      nameAr: 'رام الله والبيرة',
      nameEn: 'Ramallah & Al-Bireh',
      regionGroup: 'west_bank_cities',
      feeUsd: 5,
      freeShippingThresholdUsd: 100,
      estimatedDaysTextAr: '1-2 أيام عمل',
      isActive: true,
    };

    const result = calculateOrderTotals({
      items: [{ unitPriceUsd: 50, quantity: 2 }],
      coupon,
      zone,
      usdToIlsRate: 3.7,
    });

    expect(result.subtotalUsd).toBe(100);
    expect(result.discountUsd).toBe(15); // capped at maxDiscountUsd
    expect(result.shippingFeeUsd).toBe(5); // 85 < 100 free shipping threshold
    expect(result.grandTotalUsd).toBe(90);
    expect(result.estimatedTotalIls).toBe(333);
  });

  it('grants free shipping when net total exceeds threshold', () => {
    const zone: ShippingZone = {
      id: 'z1',
      nameAr: 'نابلس',
      nameEn: 'Nablus',
      regionGroup: 'west_bank_cities',
      feeUsd: 6,
      freeShippingThresholdUsd: 80,
      estimatedDaysTextAr: '2-3 أيام عمل',
      isActive: true,
    };
    const result = calculateOrderTotals({
      items: [{ unitPriceUsd: 90, quantity: 1 }],
      coupon: null,
      zone,
      usdToIlsRate: 3.7,
    });
    expect(result.shippingFeeUsd).toBe(0);
    expect(result.grandTotalUsd).toBe(90);
  });

  it('enforces strict order status state machine transitions', () => {
    expect(canTransitionOrderStatus('pending', 'confirmed')).toBe(true);
    expect(canTransitionOrderStatus('pending', 'delivered')).toBe(false);
    expect(canTransitionOrderStatus('cancelled', 'shipped')).toBe(false);
    expect(canTransitionOrderStatus('delivered', 'returned')).toBe(true);
    expect(canTransitionOrderStatus('returned', 'confirmed')).toBe(false);
  });

  it('enforces least-privilege RBAC permissions per staff role', () => {
    expect(hasPermission('super_admin', 'staff.manage')).toBe(true);
    expect(hasPermission('admin', 'staff.manage')).toBe(false);
    expect(hasPermission('product_manager', 'products.write')).toBe(true);
    expect(hasPermission('product_manager', 'orders.manage')).toBe(false);
    expect(hasPermission('order_manager', 'orders.manage')).toBe(true);
    expect(hasPermission('customer_support', 'settings.manage')).toBe(false);
  });

  it('validates Palestinian mobile and international support phone formats', () => {
    expect(isValidPalestinianOrIntlPhone('0599123456')).toBe(true);
    expect(isValidPalestinianOrIntlPhone('+970599123456')).toBe(true);
    expect(isValidPalestinianOrIntlPhone('+30 694 695 3109')).toBe(true);
    expect(isValidPalestinianOrIntlPhone('123')).toBe(false);
  });

  it('ranks real-time product search suggestions with Arabic normalization', () => {
    const baseProduct: Omit<Product, 'id' | 'titleAr' | 'titleEn' | 'slug' | 'shortDescAr' | 'categoryId'> = {
      descriptionAr: '',
      brandId: 'brand_1',
      minPriceUsd: 50,
      compareAtPriceUsd: null,
      images: [],
      status: 'active',
      featured: false,
      inStock: true,
      totalStock: 5,
      ratingAvg: 4.5,
      ratingCount: 10,
      salesCount: 0,
    };
    const products: Product[] = [
      {
        ...baseProduct,
        id: 'p1',
        titleAr: 'سماعة رأس لاسلكية ANC',
        titleEn: 'Wireless ANC Headphones',
        slug: 'headphones',
        shortDescAr: 'عزل ضوضاء احترافي',
        categoryId: 'cat_elec',
      },
      {
        ...baseProduct,
        id: 'p2',
        titleAr: 'هودي قطني فاخر للجنسين',
        titleEn: 'Heavyweight Cotton Hoodie',
        slug: 'hoodie',
        shortDescAr: 'قطن سميك مريح',
        categoryId: 'cat_fashion',
      },
      {
        ...baseProduct,
        id: 'p3',
        titleAr: 'ساعة ذكية تيتانيوم',
        titleEn: 'Titanium Smartwatch',
        slug: 'watch',
        shortDescAr: 'تعمل مع سماعة بلوتوث',
        categoryId: 'cat_watch',
      },
    ];

    const byArabic = searchProductSuggestions({ query: 'سماعه', products });
    expect(byArabic.map((p) => p.id)).toEqual(['p1', 'p3']);

    const byCategory = searchProductSuggestions({
      query: 'ازياء',
      products,
      categoriesById: { cat_fashion: 'الأزياء والأحذية' },
    });
    expect(byCategory.map((p) => p.id)).toEqual(['p2']);

    expect(searchProductSuggestions({ query: '   ', products })).toEqual([]);
  });
});
