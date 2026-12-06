import type {
  Coupon,
  OrderStatus,
  Permission,
  Product,
  ShippingOptionSpeed,
  ShippingZone,
  StaffRoleId,
} from '../types/store';

export function normalizeArabic(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number): string {
  return `$${roundMoney(amount).toFixed(2)}`;
}

export function formatIls(amount: number): string {
  return `${Math.round(amount)} ₪`;
}

export function calculateCouponDiscount(
  subtotalUsd: number,
  coupon: Coupon | null
): { discountUsd: number; error?: string } {
  if (!coupon) return { discountUsd: 0 };
  if (!coupon.isActive || coupon.isDeleted) {
    return { discountUsd: 0, error: 'كود الخصم غير فعال حالياً.' };
  }
  if (coupon.usageCountTotal >= coupon.usageLimitTotal) {
    return { discountUsd: 0, error: 'تم استنفاد الحد الأقصى لاستخدام هذا الكوبون.' };
  }
  if (subtotalUsd < coupon.minOrderUsd) {
    return {
      discountUsd: 0,
      error: `الحد الأدنى لتطبيق هذا الكوبون هو ${formatUsd(coupon.minOrderUsd)}.`,
    };
  }
  let discount =
    coupon.type === 'percent'
      ? (subtotalUsd * coupon.value) / 100
      : coupon.value;
  if (coupon.maxDiscountUsd != null && coupon.maxDiscountUsd > 0) {
    discount = Math.min(discount, coupon.maxDiscountUsd);
  }
  discount = Math.min(discount, subtotalUsd);
  return { discountUsd: roundMoney(discount) };
}

export function calculateShippingFee(
  subtotalAfterDiscount: number,
  zone: ShippingZone | null,
  shippingOption: ShippingOptionSpeed = 'standard'
): number {
  if (!zone) return 0;
  const standardFee = roundMoney(zone.feeUsd);
  const expressFee =
    zone.expressFeeUsd != null && zone.expressFeeUsd >= 0
      ? roundMoney(zone.expressFeeUsd)
      : roundMoney(standardFee + 10);

  const qualifiesForFreeStandard =
    zone.freeShippingThresholdUsd != null &&
    zone.freeShippingThresholdUsd > 0 &&
    subtotalAfterDiscount >= zone.freeShippingThresholdUsd;

  if (shippingOption === 'express') {
    if (qualifiesForFreeStandard) {
      return roundMoney(Math.max(0, expressFee - standardFee));
    }
    return expressFee;
  }

  return qualifiesForFreeStandard ? 0 : standardFee;
}

export function calculateOrderTotals(params: {
  items: Array<{ unitPriceUsd: number; quantity: number }>;
  coupon: Coupon | null;
  zone: ShippingZone | null;
  usdToIlsRate: number;
  shippingOption?: ShippingOptionSpeed;
}) {
  const subtotalUsd = roundMoney(
    params.items.reduce((acc, item) => acc + item.unitPriceUsd * item.quantity, 0)
  );
  const { discountUsd, error: couponError } = calculateCouponDiscount(
    subtotalUsd,
    params.coupon
  );
  const netAfterDiscount = roundMoney(Math.max(0, subtotalUsd - discountUsd));
  const shippingFeeUsd = calculateShippingFee(
    netAfterDiscount,
    params.zone,
    params.shippingOption || 'standard'
  );
  const grandTotalUsd = roundMoney(netAfterDiscount + shippingFeeUsd);
  const estimatedTotalIls = Math.round(grandTotalUsd * params.usdToIlsRate);

  return {
    subtotalUsd,
    discountUsd,
    shippingFeeUsd,
    grandTotalUsd,
    estimatedTotalIls,
    couponError,
  };
}

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return false;
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAllowedNextStatuses(from: OrderStatus): OrderStatus[] {
  return VALID_TRANSITIONS[from] ?? [];
}

const ROLE_PERMISSIONS: Record<StaffRoleId, Permission[]> = {
  super_admin: [
    'dashboard.view',
    'orders.read',
    'orders.manage',
    'products.read',
    'products.write',
    'inventory.read',
    'inventory.write',
    'customers.read',
    'customers.manage',
    'marketing.manage',
    'shipping.manage',
    'reviews.manage',
    'reports.view',
    'staff.manage',
    'settings.manage',
    'audit.view',
  ],
  admin: [
    'dashboard.view',
    'orders.read',
    'orders.manage',
    'products.read',
    'products.write',
    'inventory.read',
    'inventory.write',
    'customers.read',
    'customers.manage',
    'marketing.manage',
    'shipping.manage',
    'reviews.manage',
    'reports.view',
    'settings.manage',
    'audit.view',
  ],
  product_manager: [
    'dashboard.view',
    'products.read',
    'products.write',
    'inventory.read',
    'inventory.write',
  ],
  order_manager: [
    'dashboard.view',
    'orders.read',
    'orders.manage',
    'inventory.read',
    'inventory.write',
    'customers.read',
    'shipping.manage',
    'reports.view',
  ],
  customer_support: [
    'dashboard.view',
    'orders.read',
    'orders.manage',
    'customers.read',
    'customers.manage',
    'reviews.manage',
  ],
  marketing_manager: [
    'dashboard.view',
    'products.read',
    'marketing.manage',
    'reports.view',
  ],
};

export function hasPermission(
  roleId: StaffRoleId | null | undefined,
  permission: Permission
): boolean {
  if (!roleId) return false;
  return ROLE_PERMISSIONS[roleId]?.includes(permission) ?? false;
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function extractPhoneLast4(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.slice(-4).padStart(4, '0');
}

export function isValidPalestinianOrIntlPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+?\d{8,15}|05\d{8})$/.test(cleaned);
}

export function searchProductSuggestions(params: {
  query: string;
  products: Product[];
  categoriesById?: Record<string, string>;
  brandsById?: Record<string, string>;
  limit?: number;
}): Product[] {
  const q = normalizeArabic(params.query);
  if (!q) return [];
  const tokens = q.split(' ').filter(Boolean);
  const limit = params.limit ?? 6;

  const scored: Array<{ product: Product; score: number }> = [];

  for (const product of params.products) {
    if (product.status !== 'active') continue;
    const titleAr = normalizeArabic(product.titleAr);
    const titleEn = normalizeArabic(product.titleEn);
    const shortDesc = normalizeArabic(product.shortDescAr);
    const catName = normalizeArabic(params.categoriesById?.[product.categoryId] || '');
    const brandName = normalizeArabic(
      (product.brandId ? params.brandsById?.[product.brandId] : '') || ''
    );
    const haystack = `${titleAr} ${titleEn} ${shortDesc} ${catName} ${brandName}`;

    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (titleAr.startsWith(q) || titleEn.startsWith(q)) {
      score += 100;
    } else if (titleAr.includes(q) || titleEn.includes(q)) {
      score += 65;
    } else {
      const titleWords = `${titleAr} ${titleEn}`.split(' ');
      if (titleWords.some((w) => w.startsWith(q))) {
        score += 45;
      } else if (tokens.every((t) => titleAr.includes(t) || titleEn.includes(t))) {
        score += 35;
      }
    }

    if (catName.includes(q) || brandName.includes(q)) score += 20;
    if (shortDesc.includes(q)) score += 10;
    if (product.featured) score += 5;
    if (product.inStock && product.totalStock > 0) score += 3;

    scored.push({ product, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.product.ratingAvg - a.product.ratingAvg;
  });

  return scored.slice(0, limit).map((s) => s.product);
}
