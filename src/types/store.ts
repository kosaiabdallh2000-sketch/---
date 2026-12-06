export type StaffRoleId =
  | 'super_admin'
  | 'admin'
  | 'product_manager'
  | 'order_manager'
  | 'customer_support'
  | 'marketing_manager';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type PaymentMethod = 'crypto' | 'bank_transfer';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid' | 'refunded';
export type CryptoNetworkId = 'BTC' | 'USDT_TRC20' | 'BNB_BEP20';
export type ShippingOptionSpeed = 'standard' | 'express';

export type Permission =
  | 'dashboard.view'
  | 'orders.read'
  | 'orders.manage'
  | 'products.read'
  | 'products.write'
  | 'inventory.read'
  | 'inventory.write'
  | 'customers.read'
  | 'customers.manage'
  | 'marketing.manage'
  | 'shipping.manage'
  | 'reviews.manage'
  | 'reports.view'
  | 'staff.manage'
  | 'settings.manage'
  | 'audit.view';

export interface ProductImage {
  url: string;
  altAr: string;
  sortOrder: number;
}

export interface ProductColorOption {
  nameAr: string;
  hex: string;
}

export interface Product {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  shortDescAr: string;
  descriptionAr: string;
  categoryId: string;
  brandId?: string | null;
  images: ProductImage[];
  colors?: ProductColorOption[];
  sizes?: string[];
  minPriceUsd: number;
  compareAtPriceUsd?: number | null;
  inStock: boolean;
  totalStock: number;
  ratingAvg: number;
  ratingCount: number;
  salesCount: number;
  featured: boolean;
  status: 'draft' | 'active' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  titleAr: string;
  colorNameAr?: string | null;
  colorHex?: string | null;
  sizeLabel?: string | null;
  priceUsd: number;
  compareAtPriceUsd?: number | null;
  imageUrl?: string | null;
  isActive: boolean;
}

export interface InventoryItem {
  variantId: string;
  productId: string;
  sku: string;
  qtyOnHand: number;
  lowStockThreshold: number;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  parentId?: string | null;
  sortOrder: number;
  isActive: boolean;
  isDeleted: boolean;
}

export interface Brand {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr?: string | null;
  isActive: boolean;
  isDeleted: boolean;
}

export interface ShippingZone {
  id: string;
  nameAr: string;
  nameEn: string;
  regionGroup:
    | 'west_bank_cities'
    | 'west_bank_villages'
    | 'jerusalem'
    | 'middle_east'
    | 'europe'
    | 'americas'
    | 'international'
    | 'other';
  countryCode?: string | null;
  feeUsd: number;
  freeShippingThresholdUsd?: number | null;
  estimatedDaysTextAr: string;
  estimatedDaysTextEn?: string;
  expressFeeUsd?: number | null;
  expressDaysTextAr?: string | null;
  expressDaysTextEn?: string | null;
  isActive: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed_usd';
  value: number;
  minOrderUsd: number;
  maxDiscountUsd?: number | null;
  usageLimitTotal: number;
  usageCountTotal: number;
  isActive: boolean;
  isDeleted: boolean;
}

export interface Promotion {
  id: string;
  titleAr: string;
  subtitleAr?: string | null;
  targetUrl?: string | null;
  placement: 'top_bar' | 'hero' | 'mid_banner';
  sortOrder: number;
  isActive: boolean;
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  baseCurrency: 'USD';
  usdToIlsRate: number;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  bankDetailsAr?: string;
  maxGuestCodUsd: number;
  aboutAr?: string;
  privacyAr?: string;
  termsAr?: string;
  returnPolicyAr?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  sku: string;
  titleAr: string;
  variantTitleAr: string;
  priceUsd: number;
  imageUrl: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  sku: string;
  titleAr: string;
  variantTitleAr: string;
  imageUrl: string;
  quantity: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  trackingLookupId: string;
  isGuest: boolean;
  customerId?: string | null;
  customerSnapshot: {
    fullName: string;
    email: string;
    phone: string;
    phoneLast4: string;
  };
  shippingAddressSnapshot: {
    zoneId: string;
    zoneNameAr: string;
    countryCode?: string | null;
    countryNameAr?: string | null;
    city: string;
    areaOrVillage: string;
    landmark: string;
    phone: string;
  };
  items: OrderItemSnapshot[];
  productIds: string[];
  currency: 'USD';
  usdToIlsRateSnapshot: number;
  subtotalUsd: number;
  discountUsd: number;
  couponCode?: string | null;
  shippingFeeUsd: number;
  shippingOption?: ShippingOptionSpeed | null;
  grandTotalUsd: number;
  estimatedTotalIls: number;
  paymentMethod: PaymentMethod | 'cod';
  paymentStatus: PaymentStatus;
  paymentReference?: string | null;
  cryptoNetwork?: CryptoNetworkId | null;
  cryptoWalletAddress?: string | null;
  transactionHash?: string | null;
  paymentProofName?: string | null;
  paymentProofDataUrl?: string | null;
  orderStatus: OrderStatus;
  idempotencyKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmployeeRecord {
  uid: string;
  fullName: string;
  email: string;
  phone?: string | null;
  roleId: StaffRoleId;
  inviteId?: string | null;
  status: 'active' | 'suspended';
  permissionsVersion: number;
  mfaRequired: boolean;
  createdBy: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  phone?: string | null;
  authProvider: 'password' | 'google';
  status: 'active' | 'blocked';
  ordersCount: number;
  totalSpentUsd: number;
  rejectedOrdersCount: number;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  zoneId: string;
  city: string;
  areaOrVillage: string;
  landmark: string;
  phone: string;
  isDefault: boolean;
}

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summaryAr: string;
  createdAt?: unknown;
}

export const FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  LANDMARK_MAX: 180,
  COMMENT_MAX: 1000,
  MAX_CART_ITEMS: 50,
};

export const ORDER_STATUS_LABELS_AR: Record<OrderStatus, string> = {
  pending: 'قيد المراجعة',
  confirmed: 'مؤكد',
  processing: 'قيد التجهيز',
  shipped: 'خرج للتوصيل',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
  returned: 'مرتجع',
};

export const ROLE_LABELS_AR: Record<StaffRoleId, string> = {
  super_admin: 'المالك (Super Admin)',
  admin: 'مدير المتجر',
  product_manager: 'مدير المنتجات والمخزون',
  order_manager: 'مدير الطلبات والتوصيل',
  customer_support: 'خدمة العملاء',
  marketing_manager: 'مدير التسويق والعروض',
};

export const BOOTSTRAP_ADMIN_EMAIL = 'kosaiabdallh2000@gmail.com';
