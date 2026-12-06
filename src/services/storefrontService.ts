import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  calculateOrderTotals,
  extractPhoneLast4,
  roundMoney,
  sha256Hex,
} from '../lib/commerce';
import type {
  Brand,
  CartItem,
  Category,
  Coupon,
  CryptoNetworkId,
  InventoryItem,
  OrderItemSnapshot,
  OrderRecord,
  PaymentMethod,
  Product,
  ProductVariant,
  Promotion,
  ReviewRecord,
  ShippingOptionSpeed,
  ShippingZone,
  StoreSettings,
  UserAddress,
  UserProfile,
} from '../types/store';
import { DEMO_ZONES } from '../data/demoCatalog';
import { getCryptoWalletById } from '../lib/cryptoWallets';
import { findCountryByCode, resolveCountryShippingZone } from '../lib/worldCountries';

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const path = 'store_settings/main';
  try {
    const snap = await getDoc(doc(db, 'store_settings', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as StoreSettings;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchActiveCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      where('isDeleted', '==', false)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveBrands(): Promise<Brand[]> {
  const path = 'brands';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      where('isDeleted', '==', false)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Brand, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveVariants(): Promise<ProductVariant[]> {
  const path = 'product_variants';
  try {
    const q = query(collection(db, path), where('isActive', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductVariant, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchInventoryList(): Promise<InventoryItem[]> {
  const path = 'inventory';
  try {
    const q = query(collection(db, path), where('qtyOnHand', '>=', 0));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InventoryItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveShippingZones(): Promise<ShippingZone[]> {
  const path = 'shipping_zones';
  try {
    const q = query(collection(db, path), where('isActive', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShippingZone, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActivePromotions(): Promise<Promotion[]> {
  const path = 'promotions';
  try {
    const q = query(collection(db, path), where('isActive', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Promotion, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchApprovedReviews(productId: string): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('productId', '==', productId),
      where('status', '==', 'approved')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function validateCouponCode(rawCode: string): Promise<Coupon | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code || !/^[A-Z0-9_-]{2,40}$/.test(code)) return null;
  const path = `coupons/${code}`;
  try {
    const snap = await getDoc(doc(db, 'coupons', code));
    if (!snap.exists()) return null;
    const data = snap.data() as Omit<Coupon, 'id'>;
    if (!data.isActive || data.isDeleted) return null;
    return { id: snap.id, ...data };
  } catch {
    return null;
  }
}

const inFlightProfileByUid = new Map<string, Promise<UserProfile>>();

export async function ensureUserProfile(
  user: User,
  provider: 'password' | 'google',
  fullNameOverride?: string
): Promise<UserProfile> {
  if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
    throw new Error('AUTH_SESSION_ENDED');
  }

  const existingFlight = inFlightProfileByUid.get(user.uid);
  if (existingFlight) {
    return existingFlight;
  }

  const run = (async (): Promise<UserProfile> => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    const rawName = (fullNameOverride || user.displayName || '').trim();
    const safeName = (rawName.length >= 2 ? rawName : 'عميل إيلين').slice(0, 100);
    const rawEmail = (user.email || '').trim();
    const safeEmail = (rawEmail.length >= 3 ? rawEmail : 'customer@eileen.store').slice(0, 180);

    try {
      await user.getIdToken();
      if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
        throw new Error('AUTH_SESSION_ENDED');
      }

      return await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) {
          const profile: UserProfile = {
            uid: user.uid,
            fullName: safeName,
            email: safeEmail,
            emailVerified: user.emailVerified,
            phone: user.phoneNumber ? user.phoneNumber.slice(0, 24) : null,
            authProvider: provider,
            status: 'active',
            ordersCount: 0,
            totalSpentUsd: 0,
            rejectedOrdersCount: 0,
          };
          tx.set(ref, {
            ...profile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return profile;
        }

        const existing = snap.data() as UserProfile;
        if (existing.emailVerified !== user.emailVerified) {
          tx.update(ref, {
            emailVerified: user.emailVerified,
            updatedAt: serverTimestamp(),
          });
          return { ...existing, emailVerified: user.emailVerified };
        }
        return existing;
      });
    } catch (err) {
      if (
        (err instanceof Error && err.message === 'AUTH_SESSION_ENDED') ||
        !auth.currentUser ||
        auth.currentUser.uid !== user.uid
      ) {
        throw new Error('AUTH_SESSION_ENDED');
      }
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  })();

  inFlightProfileByUid.set(user.uid, run);
  try {
    return await run;
  } finally {
    inFlightProfileByUid.delete(user.uid);
  }
}

export async function updateUserProfileDetails(
  uid: string,
  fullName: string,
  phone: string | null,
  emailVerified: boolean
) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: fullName.trim().slice(0, 100),
      phone: phone ? phone.trim().slice(0, 24) : null,
      emailVerified,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchMyAddresses(uid: string): Promise<UserAddress[]> {
  const path = `users/${uid}/addresses`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'addresses'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserAddress, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveUserAddress(
  uid: string,
  address: Omit<UserAddress, 'id' | 'userId'>,
  addressId?: string
): Promise<string> {
  const id = addressId || `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/addresses/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'addresses', id);
    if (addressId) {
      await updateDoc(ref, {
        ...address,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...address,
        userId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteUserAddress(uid: string, addressId: string) {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncCartToUser(uid: string, items: CartItem[]) {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const path = `users/${uid}/cart/current`;
  try {
    await setDoc(doc(db, 'users', uid, 'cart', 'current'), {
      userId: uid,
      items: items.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (!auth.currentUser || auth.currentUser.uid !== uid) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserCart(uid: string): Promise<CartItem[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = `users/${uid}/cart/current`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'cart', 'current'));
    if (!snap.exists()) return [];
    const data = snap.data() as { items?: CartItem[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch (err) {
    if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchUserWishlistIds(uid: string): Promise<string[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = `users/${uid}/wishlist`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'wishlist'));
    return snap.docs.map((d) => d.id);
  } catch (err) {
    if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function toggleWishlistInFirestore(
  uid: string,
  productId: string,
  shouldAdd: boolean
) {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const path = `users/${uid}/wishlist/${productId}`;
  try {
    const ref = doc(db, 'users', uid, 'wishlist', productId);
    if (shouldAdd) {
      await setDoc(ref, {
        userId: uid,
        productId,
        addedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (err) {
    if (!auth.currentUser || auth.currentUser.uid !== uid) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchMyOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('customerId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch {
    // Fallback without composite index if still building
    try {
      const q2 = query(collection(db, 'orders'), where('customerId', '==', uid));
      const snap = await getDocs(q2);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
    } catch (err2) {
      handleFirestoreError(err2, OperationType.LIST, path);
    }
  }
}

function isFirebaseSdkError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  if (typeof code === 'string' && code.length > 0) return true;
  const msg = (err as { message?: unknown }).message;
  return typeof msg === 'string' && /permission|PERMISSION_DENIED|firestore/i.test(msg);
}

export async function submitProductReview(params: {
  userId: string;
  authorName: string;
  productId: string;
  rating: number;
  comment: string;
}) {
  const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `reviews/${reviewId}`;
  try {
    await runTransaction(db, async (tx) => {
      const prodRef = doc(db, 'products', params.productId);
      const prodSnap = await tx.get(prodRef);
      if (!prodSnap.exists()) {
        throw new Error('المنتج غير موجود.');
      }
      const prod = prodSnap.data() as Product;
      const newCount = (prod.ratingCount || 0) + 1;
      const newAvg = roundMoney(
        ((prod.ratingAvg || 0) * (prod.ratingCount || 0) + params.rating) / newCount
      );

      tx.set(doc(db, 'reviews', reviewId), {
        productId: params.productId,
        userId: params.userId,
        authorName: params.authorName.trim().slice(0, 80),
        rating: Math.min(5, Math.max(1, Math.round(params.rating))),
        comment: params.comment.trim().slice(0, 1000),
        status: 'approved',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.update(prodRef, {
        ratingAvg: newAvg,
        ratingCount: newCount,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (err instanceof Error && !isFirebaseSdkError(err)) throw err;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export interface PlaceOrderInput {
  user: User | null;
  fullName: string;
  email: string;
  phone: string;
  zoneId: string;
  countryCode?: string;
  countryNameAr?: string;
  shippingOption?: ShippingOptionSpeed;
  city: string;
  areaOrVillage: string;
  landmark: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  cryptoNetwork?: CryptoNetworkId;
  cryptoWalletAddress?: string;
  transactionHash?: string;
  paymentProofName?: string | null;
  paymentProofDataUrl?: string | null;
  couponCode?: string;
  cartItems: CartItem[];
  idempotencyKey: string;
  liveUsdToIlsRate?: number;
}

export interface PlaceOrderResult {
  orderId: string;
  orderNumber: string;
  trackingCode: string;
  phoneLast4: string;
  grandTotalUsd: number;
  estimatedTotalIls: number;
  zoneNameAr: string;
}

export async function placeOrderTransactional(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  if (!input.cartItems.length) {
    throw new Error('سلة المشتريات فارغة.');
  }
  if (input.paymentMethod === 'crypto') {
    const cleanTx = (input.transactionHash || '').trim();
    if (cleanTx.length < 6) {
      throw new Error('يرجى إدخال رقم المعاملة (Transaction Hash) للتحقق من التحويل.');
    }
  }
  const mergedMap = new Map<string, CartItem>();
  for (const item of input.cartItems) {
    const cleanQty = Math.min(50, Math.max(1, Math.round(item.quantity || 1)));
    const existing = mergedMap.get(item.variantId);
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + cleanQty);
    } else {
      mergedMap.set(item.variantId, { ...item, quantity: cleanQty });
    }
  }
  const normalizedItems = Array.from(mergedMap.values());

  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const orderNumber = `EIL-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const trackingCode = `TRK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const phoneLast4 = extractPhoneLast4(input.phone);
  const trackingLookupId = await sha256Hex(`${trackingCode}:${phoneLast4}`);

  const couponKey = input.couponCode?.trim().toUpperCase() || '';

  try {
    const result = await runTransaction(db, async (tx) => {
      // 1. ALL READS FIRST
      const settingsSnap = await tx.get(doc(db, 'store_settings', 'main'));
      const settings = settingsSnap.exists()
        ? (settingsSnap.data() as StoreSettings)
        : null;
      const hasValidLiveRate =
        typeof input.liveUsdToIlsRate === 'number' &&
        Number.isFinite(input.liveUsdToIlsRate) &&
        input.liveUsdToIlsRate >= 2 &&
        input.liveUsdToIlsRate <= 6;
      const usdToIlsRate = hasValidLiveRate
        ? input.liveUsdToIlsRate!
        : settings?.usdToIlsRate || 3.7;

      const zoneSnap = await tx.get(doc(db, 'shipping_zones', input.zoneId));
      const countryObj = input.countryCode ? findCountryByCode(input.countryCode) : undefined;
      let zone: ShippingZone | null = null;
      if (zoneSnap.exists()) {
        zone = { id: zoneSnap.id, ...(zoneSnap.data() as Omit<ShippingZone, 'id'>) };
      } else if (countryObj) {
        const resolved = resolveCountryShippingZone(
          countryObj,
          DEMO_ZONES,
          'ar',
          input.shippingOption || 'standard'
        );
        zone = resolved.effectiveZone;
      } else {
        zone = DEMO_ZONES.find((z) => z.id === input.zoneId) || null;
      }
      if (!zone) {
        throw new Error('منطقة التوصيل المختارة غير صالحة.');
      }
      const displayDestinationAr = (
        countryObj?.nameAr ||
        input.countryNameAr ||
        zone.nameAr
      )
        .trim()
        .slice(0, 100);

      let coupon: Coupon | null = null;
      const couponRef = couponKey ? doc(db, 'coupons', couponKey) : null;
      if (couponRef) {
        const couponSnap = await tx.get(couponRef);
        if (couponSnap.exists()) {
          coupon = { id: couponSnap.id, ...(couponSnap.data() as Omit<Coupon, 'id'>) };
        }
      }

      const userRef = input.user ? doc(db, 'users', input.user.uid) : null;
      const userSnap = userRef ? await tx.get(userRef) : null;
      if (userSnap?.exists()) {
        const profile = userSnap.data() as UserProfile;
        if (profile.status === 'blocked') {
          throw new Error('هذا الحساب مقيد حالياً. يرجى التواصل مع خدمة العملاء.');
        }
      }

      const variantReads: Array<{
        cartItem: CartItem;
        variant: ProductVariant;
        inv: InventoryItem;
        product: Product;
      }> = [];

      const uniqueProductIds = Array.from(
        new Set(normalizedItems.map((i) => i.productId))
      );
      const productSnaps = new Map<string, Product>();
      for (const pid of uniqueProductIds) {
        const pSnap = await tx.get(doc(db, 'products', pid));
        if (!pSnap.exists()) {
          throw new Error('أحد المنتجات في سلتك لم يعد متوفراً.');
        }
        productSnaps.set(pid, { id: pSnap.id, ...(pSnap.data() as Omit<Product, 'id'>) });
      }

      for (const ci of normalizedItems) {
        const vSnap = await tx.get(doc(db, 'product_variants', ci.variantId));
        const invSnap = await tx.get(doc(db, 'inventory', ci.variantId));
        if (!vSnap.exists() || !invSnap.exists()) {
          throw new Error(`المنتج "${ci.titleAr}" غير متوفر حالياً.`);
        }
        const variant = { id: vSnap.id, ...(vSnap.data() as Omit<ProductVariant, 'id'>) };
        const inv = invSnap.data() as InventoryItem;
        const product = productSnaps.get(ci.productId)!;
        if (!variant.isActive || product.status !== 'active') {
          throw new Error(`المنتج "${product.titleAr}" غير متاح للبيع حالياً.`);
        }
        if (inv.qtyOnHand < ci.quantity) {
          throw new Error(
            `الكمية المطلوبة من "${product.titleAr} (${variant.titleAr})" غير متوفرة. المتاح حالياً: ${inv.qtyOnHand}.`
          );
        }
        variantReads.push({ cartItem: ci, variant, inv, product });
      }

      // 2. SERVER-TRUSTED MATH
      const orderItems: OrderItemSnapshot[] = variantReads.map(
        ({ cartItem, variant, product }) => ({
          productId: product.id,
          variantId: variant.id,
          sku: variant.sku,
          titleAr: product.titleAr,
          variantTitleAr: variant.titleAr,
          imageUrl: variant.imageUrl || product.images[0]?.url || '',
          quantity: cartItem.quantity,
          unitPriceUsd: variant.priceUsd,
          lineTotalUsd: roundMoney(variant.priceUsd * cartItem.quantity),
        })
      );

      const shippingOption: ShippingOptionSpeed =
        input.shippingOption === 'express' ? 'express' : 'standard';

      const totals = calculateOrderTotals({
        items: orderItems,
        coupon,
        zone,
        usdToIlsRate,
        shippingOption,
      });

      if (couponKey && totals.couponError) {
        throw new Error(totals.couponError);
      }

      // 3. ALL WRITES
      const productStockDeltas = new Map<string, { qty: number }>();
      for (const [idx, { cartItem, inv }] of variantReads.entries()) {
        const qtyAfter = inv.qtyOnHand - cartItem.quantity;
        tx.update(doc(db, 'inventory', inv.variantId), {
          qtyOnHand: qtyAfter,
          updatedAt: serverTimestamp(),
        });
        const movId = `mov_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`;
        tx.set(doc(db, 'inventory_movements', movId), {
          variantId: inv.variantId,
          productId: inv.productId,
          sku: inv.sku,
          type: 'order_deduct',
          qtyDelta: -cartItem.quantity,
          qtyBefore: inv.qtyOnHand,
          qtyAfter,
          referenceId: orderId,
          note: `خصم تلقائي للطلب ${orderNumber}`.slice(0, 300),
          actorUid: input.user?.uid || 'guest',
          createdAt: serverTimestamp(),
        });
        const prev = productStockDeltas.get(inv.productId)?.qty || 0;
        productStockDeltas.set(inv.productId, { qty: prev + cartItem.quantity });
      }

      for (const [pid, delta] of productStockDeltas.entries()) {
        const p = productSnaps.get(pid)!;
        const newTotal = Math.max(0, (p.totalStock || 0) - delta.qty);
        tx.update(doc(db, 'products', pid), {
          totalStock: newTotal,
          inStock: newTotal > 0,
          salesCount: (p.salesCount || 0) + delta.qty,
          updatedAt: serverTimestamp(),
        });
      }

      if (couponRef && coupon && totals.discountUsd > 0) {
        tx.update(couponRef, {
          usageCountTotal: coupon.usageCountTotal + 1,
          updatedAt: serverTimestamp(),
        });
      }

      // Never auto-confirm payment: always requires manual transfer verification
      const paymentStatus = 'pending_verification';
      const selectedWallet =
        input.paymentMethod === 'crypto'
          ? getCryptoWalletById(input.cryptoNetwork || 'USDT_TRC20')
          : null;
      const cleanTxHash =
        input.paymentMethod === 'crypto'
          ? (input.transactionHash || input.paymentReference || '').trim().slice(0, 200)
          : null;
      const cleanProofDataUrl =
        input.paymentProofDataUrl && input.paymentProofDataUrl.length <= 215000
          ? input.paymentProofDataUrl
          : null;

      tx.set(doc(db, 'orders', orderId), {
        orderNumber,
        trackingLookupId,
        isGuest: !input.user,
        customerId: input.user ? input.user.uid : null,
        customerSnapshot: {
          fullName: input.fullName.trim().slice(0, 100),
          email: input.email.trim().slice(0, 180),
          phone: input.phone.trim().slice(0, 24),
          phoneLast4,
        },
        shippingAddressSnapshot: {
          zoneId: zone.id,
          zoneNameAr: displayDestinationAr,
          countryCode: countryObj?.code || input.countryCode || null,
          countryNameAr: displayDestinationAr,
          city: input.city.trim().slice(0, 80),
          areaOrVillage: input.areaOrVillage.trim().slice(0, 100),
          landmark: input.landmark.trim().slice(0, 180),
          phone: input.phone.trim().slice(0, 24),
        },
        items: orderItems,
        productIds: uniqueProductIds,
        currency: 'USD',
        usdToIlsRateSnapshot: usdToIlsRate,
        subtotalUsd: totals.subtotalUsd,
        discountUsd: totals.discountUsd,
        couponCode: totals.discountUsd > 0 && coupon ? coupon.code : null,
        shippingFeeUsd: totals.shippingFeeUsd,
        shippingOption,
        grandTotalUsd: totals.grandTotalUsd,
        estimatedTotalIls: totals.estimatedTotalIls,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        paymentReference:
          cleanTxHash || input.paymentReference?.trim().slice(0, 200) || null,
        cryptoNetwork: selectedWallet ? selectedWallet.id : null,
        cryptoWalletAddress: selectedWallet ? selectedWallet.address : null,
        transactionHash: cleanTxHash,
        paymentProofName: input.paymentProofName?.trim().slice(0, 180) || null,
        paymentProofDataUrl: cleanProofDataUrl,
        orderStatus: 'pending',
        idempotencyKey: input.idempotencyKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.set(doc(db, 'order_tracking', trackingLookupId), {
        orderId,
        orderNumber,
        orderStatus: 'pending',
        paymentStatus,
        zoneNameAr: displayDestinationAr,
        grandTotalUsd: totals.grandTotalUsd,
        estimatedTotalIls: totals.estimatedTotalIls,
        itemCount: orderItems.reduce((s, i) => s + i.quantity, 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      tx.set(doc(db, 'notifications', notifId), {
        recipientType: 'staff',
        recipientId: 'orders',
        titleAr: `طلب جديد بانتظار التحقق ${orderNumber}`.slice(0, 120),
        bodyAr: `طلب بقيمة $${totals.grandTotalUsd.toFixed(2)} إلى ${displayDestinationAr} (${input.city.trim()})`.slice(0, 400),
        linkUrl: `/admin/orders`,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      if (userRef && userSnap?.exists()) {
        const up = userSnap.data() as UserProfile;
        tx.update(userRef, {
          ordersCount: (up.ordersCount || 0) + 1,
          totalSpentUsd: roundMoney((up.totalSpentUsd || 0) + totals.grandTotalUsd),
          updatedAt: serverTimestamp(),
        });
      }

      return {
        orderId,
        orderNumber,
        trackingCode,
        phoneLast4,
        grandTotalUsd: totals.grandTotalUsd,
        estimatedTotalIls: totals.estimatedTotalIls,
        zoneNameAr: displayDestinationAr,
      };
    });

    // Post-commit async email/notification hook (never blocks checkout)
    fetch('/api/orders/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: result.orderNumber,
        customerEmail: input.email || '',
        customerName: input.fullName,
        grandTotalUsd: result.grandTotalUsd,
        estimatedTotalIls: result.estimatedTotalIls,
        zoneNameAr: result.zoneNameAr,
      }),
    }).catch(() => {});

    return result;
  } catch (err) {
    if (err instanceof Error && !isFirebaseSdkError(err)) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function lookupOrderTracking(
  trackingCode: string,
  phoneLast4: string
) {
  const code = trackingCode.trim().toUpperCase();
  const suffix = phoneLast4.replace(/\D/g, '').slice(-4);
  if (!code || suffix.length !== 4) {
    throw new Error('يرجى إدخال رمز التتبع وآخر 4 أرقام من الهاتف.');
  }
  const lookupId = await sha256Hex(`${code}:${suffix}`);
  const path = `order_tracking/${lookupId}`;
  try {
    const snap = await getDoc(doc(db, 'order_tracking', lookupId));
    if (!snap.exists()) return null;
    return snap.data() as {
      orderId: string;
      orderNumber: string;
      orderStatus: OrderRecord['orderStatus'];
      paymentStatus: OrderRecord['paymentStatus'];
      zoneNameAr: string;
      grandTotalUsd: number;
      estimatedTotalIls: number;
      itemCount: number;
      createdAt?: unknown;
      updatedAt?: unknown;
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function cancelMyPendingOrder(order: OrderRecord) {
  const path = `orders/${order.id}`;
  try {
    await runTransaction(db, async (tx) => {
      const ordRef = doc(db, 'orders', order.id);
      const trkRef = doc(db, 'order_tracking', order.trackingLookupId);
      const ordSnap = await tx.get(ordRef);
      if (!ordSnap.exists()) throw new Error('الطلب غير موجود.');
      const current = ordSnap.data() as OrderRecord;
      if (current.orderStatus !== 'pending') {
        throw new Error('لا يمكن إلغاء الطلب بعد بدء التجهيز.');
      }
      tx.update(ordRef, {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      tx.update(trkRef, {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (err instanceof Error && !isFirebaseSdkError(err)) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
