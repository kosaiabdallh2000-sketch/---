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
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { canTransitionOrderStatus, roundMoney } from '../lib/commerce';
import {
  buildExpandedDemoCatalog,
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_PROMOTIONS,
  DEMO_ZONES,
} from '../data/demoCatalog';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  type AuditLogRecord,
  type Brand,
  type Category,
  type Coupon,
  type EmployeeRecord,
  type InventoryItem,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
  type Product,
  type ProductVariant,
  type Promotion,
  type ReviewRecord,
  type ShippingZone,
  type StaffRoleId,
  type StoreSettings,
  type UserProfile,
} from '../types/store';

export interface StaffInvitationRecord {
  id: string;
  email: string;
  fullName: string;
  roleId: Exclude<StaffRoleId, 'super_admin'>;
  inviteCode: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  invitedBy: string;
}

export interface ProductCostRecord {
  variantId: string;
  productId: string;
  unitCostUsd: number;
}

const inFlightEmployeeByUid = new Map<string, Promise<EmployeeRecord | null>>();

export async function fetchEmployeeSession(user: User): Promise<EmployeeRecord | null> {
  if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
    return null;
  }

  const existingFlight = inFlightEmployeeByUid.get(user.uid);
  if (existingFlight) {
    return existingFlight;
  }

  const run = (async (): Promise<EmployeeRecord | null> => {
    const path = `employees/${user.uid}`;
    const ref = doc(db, 'employees', user.uid);
    try {
      await user.getIdToken();
      if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
        return null;
      }

      return await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists()) {
          const emp = snap.data() as EmployeeRecord;
          if (emp.status === 'active') return emp;
          return null;
        }
        if (
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
        ) {
          const rawName = (user.displayName || '').trim();
          const ownerRecord: EmployeeRecord = {
            uid: user.uid,
            fullName: (rawName.length >= 2 ? rawName : 'مالك متجر إيلين').slice(0, 100),
            email: user.email,
            phone: '+30 694 695 3109',
            roleId: 'super_admin',
            status: 'active',
            permissionsVersion: 1,
            mfaRequired: false,
            createdBy: user.uid,
          };
          tx.set(ref, {
            ...ownerRecord,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return ownerRecord;
        }
        return null;
      });
    } catch (err) {
      if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
        return null;
      }
      handleFirestoreError(err, OperationType.GET, path);
    }
  })();

  inFlightEmployeeByUid.set(user.uid, run);
  try {
    return await run;
  } finally {
    inFlightEmployeeByUid.delete(user.uid);
  }
}

export async function acceptStaffInvitation(params: {
  user: User;
  inviteId: string;
  inviteCode: string;
}): Promise<EmployeeRecord> {
  const invitePath = `staff_invitations/${params.inviteId}`;
  try {
    const invRef = doc(db, 'staff_invitations', params.inviteId);
    const invSnap = await getDoc(invRef);
    if (!invSnap.exists()) {
      throw new Error('الدعوة غير موجودة.');
    }
    const inv = invSnap.data() as Omit<StaffInvitationRecord, 'id'>;
    if (inv.status !== 'pending') {
      throw new Error('هذه الدعوة لم تعد صالحة.');
    }
    if (inv.inviteCode !== params.inviteCode.trim()) {
      throw new Error('رمز الدعوة غير مطابق.');
    }
    if (!params.user.emailVerified || params.user.email?.toLowerCase() !== inv.email.toLowerCase()) {
      throw new Error('يجب تسجيل الدخول بنفس البريد الإلكتروني المؤكد المدعو.');
    }

    const emp: EmployeeRecord = {
      uid: params.user.uid,
      fullName: inv.fullName,
      email: params.user.email,
      roleId: inv.roleId,
      inviteId: params.inviteId,
      status: 'active',
      permissionsVersion: 1,
      mfaRequired: inv.roleId === 'admin',
      createdBy: inv.invitedBy,
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'employees', params.user.uid), {
      ...emp,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(invRef, {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return emp;
  } catch (err) {
    if (err instanceof Error && !err.message.includes('permission')) throw err;
    handleFirestoreError(err, OperationType.WRITE, invitePath);
  }
}

export async function writeAuditLog(params: {
  actor: EmployeeRecord;
  action: string;
  resourceType: string;
  resourceId: string;
  summaryAr: string;
}) {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `audit_logs/${id}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: params.actor.uid,
      actorEmail: params.actor.email,
      actorRole: params.actor.roleId,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      summaryAr: params.summaryAr.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

let inFlightSeedPromise: Promise<boolean> | null = null;

export async function seedInitialStoreCatalog(actor: EmployeeRecord): Promise<boolean> {
  if (inFlightSeedPromise) return inFlightSeedPromise;
  inFlightSeedPromise = (async () => {
    const settingsSnap = await getDoc(doc(db, 'store_settings', 'main'));
    if (settingsSnap.exists()) return false;

  // Batch 1: settings, zones, categories, brands, promotions, coupons
  const batch1 = writeBatch(db);

  batch1.set(doc(db, 'store_settings', 'main'), {
    storeNameAr: 'متجر إيلين',
    storeNameEn: 'Eileen Store',
    contactPhone: '+30 694 695 3109',
    whatsappNumber: '+30 694 695 3109',
    contactEmail: 'alinsh@alinsh.net',
    baseCurrency: 'USD',
    usdToIlsRate: 3.7,
    codEnabled: false,
    bankTransferEnabled: true,
    bankDetailsAr: 'تحويل بنكي أو عملات رقمية (BTC / USDT TRC20 / BNB BEP20): يرجى إرفاق رقم المعاملة وإثبات التحويل لإتمام التحقق وتأكيد الطلب.',
    maxGuestCodUsd: 400,
    aboutAr: 'متجر إيلين الإلكتروني منصة تسوق متعددة المنتجات توفر تشكيلة مختارة من الأزياء والإكسسوارات والعطور والإلكترونيات ومستلزمات المنزل بتسعير شفاف بالدولار وتوصيل سريع وموثوق لكافة أنحاء العالم.',
    privacyAr: 'نلتزم في متجر إيلين بحماية بياناتك الشخصية وعدم مشاركتها مع أي طرف خارجي باستثناء ما يلزم لإتمام التوصيل.',
    termsAr: 'الأسعار معروضة بالدولار الأمريكي مع تحويل فوري لعملة الزائر، ويتم تأكيد الدفع بالعملات الرقمية أو التحويل البنكي بعد التحقق الفعلي من وصول الحوالة.',
    returnPolicyAr: 'يمكن استبدال أو استرجاع المنتجات خلال 7 أيام من الاستلام بحالتها الأصلية غير المستخدمة.',
    updatedAt: serverTimestamp(),
  });

  for (const z of DEMO_ZONES) {
    const { id, ...rest } = z;
    batch1.set(doc(db, 'shipping_zones', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const c of DEMO_CATEGORIES) {
    const { id, ...rest } = c;
    batch1.set(doc(db, 'categories', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const b of DEMO_BRANDS) {
    const { id, ...rest } = b;
    batch1.set(doc(db, 'brands', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const p of DEMO_PROMOTIONS) {
    const { id, ...rest } = p;
    batch1.set(doc(db, 'promotions', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const cp of DEMO_COUPONS) {
    const { id, ...rest } = cp;
    batch1.set(doc(db, 'coupons', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await batch1.commit();

  const demo = buildExpandedDemoCatalog();

  // Batch 2: products (requires categories to exist)
  const batch2 = writeBatch(db);
  for (const p of demo.products) {
    const { id, ...rest } = p;
    batch2.set(doc(db, 'products', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch2.commit();

  // Batch 3+: chunk variants, inventory, costs, and audit log under Firestore 500-op batch limit
  type BatchOp = (b: ReturnType<typeof writeBatch>) => void;
  const ops: BatchOp[] = [];
  for (const v of demo.variants) {
    const { id, ...rest } = v;
    ops.push((b) =>
      b.set(doc(db, 'product_variants', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }
  for (const inv of demo.inventory) {
    ops.push((b) =>
      b.set(doc(db, 'inventory', inv.variantId), {
        ...inv,
        updatedAt: serverTimestamp(),
      })
    );
  }
  for (const cost of demo.costs) {
    ops.push((b) =>
      b.set(doc(db, 'product_costs', cost.variantId), {
        ...cost,
        updatedAt: serverTimestamp(),
      })
    );
  }
  ops.push((b) =>
    b.set(doc(db, 'audit_logs', `log_bootstrap_${Date.now()}`), {
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.roleId,
      action: 'store.bootstrap',
      resourceType: 'store_settings',
      resourceId: 'main',
      summaryAr: 'تهيئة كتالوج متجر إيلين بالألوان والمقاسات ومناطق الشحن العالمية',
      createdAt: serverTimestamp(),
    })
  );

  for (let i = 0; i < ops.length; i += 400) {
    const chunkBatch = writeBatch(db);
    for (const apply of ops.slice(i, i + 400)) {
      apply(chunkBatch);
    }
    await chunkBatch.commit();
  }
  return true;
  })();

  try {
    return await inFlightSeedPromise;
  } finally {
    inFlightSeedPromise = null;
  }
}

let inFlightSyncDemoPromise: Promise<boolean> | null = null;

export async function syncDemoCatalogProducts(actor: EmployeeRecord, force = false): Promise<boolean> {
  if (inFlightSyncDemoPromise) return inFlightSyncDemoPromise;
  inFlightSyncDemoPromise = (async () => {
    if (!force) {
      const marker = await getDoc(doc(db, 'products', 'prod_hoodie_oversize'));
      if (marker.exists() && Array.isArray((marker.data() as Product).colors)) {
        return false;
      }
    }

    const [catSnap, brandSnap, couponSnap, prodSnap, varSnap] = await Promise.all([
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'brands')),
      getDocs(collection(db, 'coupons')),
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'product_variants')),
    ]);

    const existingCats = new Set(catSnap.docs.map((d) => d.id));
    const existingBrands = new Set(brandSnap.docs.map((d) => d.id));
    const existingCoupons = new Set(couponSnap.docs.map((d) => d.id));
    const existingProducts = new Set(prodSnap.docs.map((d) => d.id));
    const existingVariants = new Set(varSnap.docs.map((d) => d.id));

    const batch1 = writeBatch(db);
    for (const c of DEMO_CATEGORIES) {
      const { id, ...rest } = c;
      const ref = doc(db, 'categories', id);
      if (existingCats.has(id)) {
        batch1.update(ref, { ...rest, updatedAt: serverTimestamp() });
      } else {
        batch1.set(ref, { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    for (const b of DEMO_BRANDS) {
      const { id, ...rest } = b;
      const ref = doc(db, 'brands', id);
      if (existingBrands.has(id)) {
        batch1.update(ref, { ...rest, updatedAt: serverTimestamp() });
      } else {
        batch1.set(ref, { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    for (const cp of DEMO_COUPONS) {
      const { id, ...rest } = cp;
      const ref = doc(db, 'coupons', id);
      if (existingCoupons.has(id)) {
        batch1.update(ref, { ...rest, updatedAt: serverTimestamp() });
      } else {
        batch1.set(ref, { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    await batch1.commit();

    const demo = buildExpandedDemoCatalog();

    const batch2 = writeBatch(db);
    for (const p of demo.products) {
      const { id, ...rest } = p;
      const ref = doc(db, 'products', id);
      if (existingProducts.has(id)) {
        batch2.update(ref, { ...rest, updatedAt: serverTimestamp() });
      } else {
        batch2.set(ref, { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    await batch2.commit();

    type SyncOp = (b: ReturnType<typeof writeBatch>) => void;
    const syncOps: SyncOp[] = [];
    for (const v of demo.variants) {
      const { id, ...rest } = v;
      const ref = doc(db, 'product_variants', id);
      if (existingVariants.has(id)) {
        syncOps.push((b) => b.update(ref, { ...rest, updatedAt: serverTimestamp() }));
      } else {
        syncOps.push((b) => b.set(ref, { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
      }
    }
    for (const inv of demo.inventory) {
      syncOps.push((b) =>
        b.set(doc(db, 'inventory', inv.variantId), {
          ...inv,
          updatedAt: serverTimestamp(),
        })
      );
    }
    for (const cost of demo.costs) {
      syncOps.push((b) =>
        b.set(doc(db, 'product_costs', cost.variantId), {
          ...cost,
          updatedAt: serverTimestamp(),
        })
      );
    }
    syncOps.push((b) =>
      b.set(doc(db, 'audit_logs', `log_demo_sync_${Date.now()}`), {
        actorUid: actor.uid,
        actorEmail: actor.email,
        actorRole: actor.roleId,
        action: 'catalog.demo_synced',
        resourceType: 'products',
        resourceId: 'demo_bundle',
        summaryAr: 'مزامنة وإثراء المنتجات التجريبية بالألوان والمقاسات في قاعدة البيانات',
        createdAt: serverTimestamp(),
      })
    );

    for (let i = 0; i < syncOps.length; i += 400) {
      const chunkBatch = writeBatch(db);
      for (const apply of syncOps.slice(i, i + 400)) {
        apply(chunkBatch);
      }
      await chunkBatch.commit();
    }
    return true;
  })();

  try {
    return await inFlightSyncDemoPromise;
  } finally {
    inFlightSyncDemoPromise = null;
  }
}

export async function adminFetchAllOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchAllProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchAllVariants(): Promise<ProductVariant[]> {
  const path = 'product_variants';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductVariant, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchAllInventory(): Promise<InventoryItem[]> {
  const path = 'inventory';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as InventoryItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchProductCosts(): Promise<ProductCostRecord[]> {
  const path = 'product_costs';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as ProductCostRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchBrands(): Promise<Brand[]> {
  const path = 'brands';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Brand, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchCoupons(): Promise<Coupon[]> {
  const path = 'coupons';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Coupon, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchZones(): Promise<ShippingZone[]> {
  const path = 'shipping_zones';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShippingZone, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchCustomers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchEmployees(): Promise<EmployeeRecord[]> {
  const path = 'employees';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as EmployeeRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchInvitations(): Promise<StaffInvitationRecord[]> {
  const path = 'staff_invitations';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<StaffInvitationRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchAuditLogs(): Promise<AuditLogRecord[]> {
  const path = 'audit_logs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminFetchReviews(): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminUpdateOrderStatus(params: {
  actor: EmployeeRecord;
  order: OrderRecord;
  nextStatus: OrderStatus;
  paymentStatus?: PaymentStatus;
}) {
  if (!canTransitionOrderStatus(params.order.orderStatus, params.nextStatus) && !params.paymentStatus) {
    throw new Error('انتقال حالة الطلب غير مسموح وفق آلة الحالات المعتمدة.');
  }
  const path = `orders/${params.order.id}`;
  const isRestocking =
    (params.nextStatus === 'cancelled' || params.nextStatus === 'returned') &&
    params.order.orderStatus !== 'cancelled' &&
    params.order.orderStatus !== 'returned';

  try {
    await runTransaction(db, async (tx) => {
      const ordRef = doc(db, 'orders', params.order.id);
      const trkRef = doc(db, 'order_tracking', params.order.trackingLookupId);

      // Read inventory first if restocking
      const invReads: Array<{
        variantId: string;
        productId: string;
        sku: string;
        qty: number;
        inv: InventoryItem;
        prod: Product;
      }> = [];

      if (isRestocking) {
        for (const item of params.order.items) {
          const invSnap = await tx.get(doc(db, 'inventory', item.variantId));
          const prodSnap = await tx.get(doc(db, 'products', item.productId));
          if (invSnap.exists() && prodSnap.exists()) {
            invReads.push({
              variantId: item.variantId,
              productId: item.productId,
              sku: item.sku,
              qty: item.quantity,
              inv: invSnap.data() as InventoryItem,
              prod: prodSnap.data() as Product,
            });
          }
        }
      }

      const nextPaymentStatus =
        params.paymentStatus ||
        (params.nextStatus === 'returned' && params.order.paymentStatus === 'paid'
          ? 'refunded'
          : params.order.paymentStatus);

      tx.update(ordRef, {
        orderStatus: params.nextStatus,
        paymentStatus: nextPaymentStatus,
        updatedAt: serverTimestamp(),
      });
      tx.update(trkRef, {
        orderStatus: params.nextStatus,
        paymentStatus: nextPaymentStatus,
        updatedAt: serverTimestamp(),
      });

      for (const [idx, r] of invReads.entries()) {
        const qtyAfter = r.inv.qtyOnHand + r.qty;
        tx.update(doc(db, 'inventory', r.variantId), {
          qtyOnHand: qtyAfter,
          updatedAt: serverTimestamp(),
        });
        tx.update(doc(db, 'products', r.productId), {
          totalStock: (r.prod.totalStock || 0) + r.qty,
          inStock: true,
          updatedAt: serverTimestamp(),
        });
        const movId = `mov_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`;
        tx.set(doc(db, 'inventory_movements', movId), {
          variantId: r.variantId,
          productId: r.productId,
          sku: r.sku,
          type: params.nextStatus === 'returned' ? 'return_restore' : 'order_cancel_restore',
          qtyDelta: r.qty,
          qtyBefore: r.inv.qtyOnHand,
          qtyAfter,
          referenceId: params.order.id,
          note: `استرداد مخزون للطلب ${params.order.orderNumber} (${params.nextStatus})`.slice(0, 300),
          actorUid: params.actor.uid,
          createdAt: serverTimestamp(),
        });
      }
    });

    await writeAuditLog({
      actor: params.actor,
      action: 'order.status_updated',
      resourceType: 'orders',
      resourceId: params.order.id,
      summaryAr: `تغيير حالة الطلب ${params.order.orderNumber} من ${params.order.orderStatus} إلى ${params.nextStatus}`,
    });
  } catch (err) {
    if (err instanceof Error && !err.message.includes('permission')) throw err;
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminVerifyOrderPayment(params: {
  actor: EmployeeRecord;
  order: OrderRecord;
  paymentStatus: PaymentStatus;
  alsoConfirmOrder?: boolean;
}) {
  const path = `orders/${params.order.id}`;
  try {
    const nextOrderStatus =
      params.alsoConfirmOrder && params.order.orderStatus === 'pending'
        ? 'confirmed'
        : params.order.orderStatus;

    await runTransaction(db, async (tx) => {
      tx.update(doc(db, 'orders', params.order.id), {
        paymentStatus: params.paymentStatus,
        orderStatus: nextOrderStatus,
        updatedAt: serverTimestamp(),
      });
      tx.update(doc(db, 'order_tracking', params.order.trackingLookupId), {
        paymentStatus: params.paymentStatus,
        orderStatus: nextOrderStatus,
        updatedAt: serverTimestamp(),
      });
    });

    await writeAuditLog({
      actor: params.actor,
      action: 'order.payment_verified',
      resourceType: 'orders',
      resourceId: params.order.id,
      summaryAr: `تحديث حالة دفع الطلب ${params.order.orderNumber} إلى ${params.paymentStatus}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminCreateProduct(params: {
  actor: EmployeeRecord;
  titleAr: string;
  titleEn: string;
  slug: string;
  shortDescAr: string;
  descriptionAr: string;
  categoryId: string;
  brandId?: string | null;
  imageUrl: string;
  priceUsd: number;
  compareAtPriceUsd?: number | null;
  unitCostUsd: number;
  sku: string;
  variantTitleAr: string;
  initialStock: number;
  featured: boolean;
  status: 'draft' | 'active' | 'archived';
}) {
  const productId = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const variantId = `var_${productId}`;
  const path = `products/${productId}`;
  const rawSlug = params.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  const safeSlug = rawSlug.length >= 2 ? rawSlug.slice(0, 140) : `product-${Date.now()}`;
  const rawSku = params.sku.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const safeSku = rawSku.length >= 2 ? rawSku.slice(0, 64) : `EIL-${Date.now().toString().slice(-6)}`;
  try {
    // Product first because variant rule checks exists(/products/...)
    await setDoc(doc(db, 'products', productId), {
      titleAr: params.titleAr.trim(),
      titleEn: params.titleEn.trim(),
      slug: safeSlug,
      shortDescAr: params.shortDescAr.trim(),
      descriptionAr: params.descriptionAr.trim(),
      categoryId: params.categoryId,
      brandId: params.brandId || null,
      images: [{ url: params.imageUrl, altAr: params.titleAr.trim(), sortOrder: 0 }],
      minPriceUsd: roundMoney(params.priceUsd),
      compareAtPriceUsd: params.compareAtPriceUsd ? roundMoney(params.compareAtPriceUsd) : null,
      inStock: params.initialStock > 0,
      totalStock: Math.max(0, Math.round(params.initialStock)),
      ratingAvg: 5,
      ratingCount: 0,
      salesCount: 0,
      featured: params.featured,
      status: params.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);
    batch.set(doc(db, 'product_variants', variantId), {
      productId,
      sku: safeSku,
      titleAr: params.variantTitleAr.trim() || 'افتراضي',
      priceUsd: roundMoney(params.priceUsd),
      compareAtPriceUsd: params.compareAtPriceUsd ? roundMoney(params.compareAtPriceUsd) : null,
      imageUrl: params.imageUrl,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'inventory', variantId), {
      variantId,
      productId,
      sku: safeSku,
      qtyOnHand: Math.max(0, Math.round(params.initialStock)),
      lowStockThreshold: 5,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'product_costs', variantId), {
      variantId,
      productId,
      unitCostUsd: roundMoney(params.unitCostUsd),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await writeAuditLog({
      actor: params.actor,
      action: 'product.created',
      resourceType: 'products',
      resourceId: productId,
      summaryAr: `إضافة منتج جديد: ${params.titleAr} بسعر $${params.priceUsd}`,
    });
    return productId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminUpdateProductQuick(params: {
  actor: EmployeeRecord;
  product: Product;
  variant: ProductVariant;
  priceUsd: number;
  unitCostUsd: number;
  status: Product['status'];
  featured: boolean;
}) {
  const path = `products/${params.product.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'products', params.product.id), {
      minPriceUsd: roundMoney(params.priceUsd),
      status: params.status,
      featured: params.featured,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'product_variants', params.variant.id), {
      priceUsd: roundMoney(params.priceUsd),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'product_costs', params.variant.id), {
      variantId: params.variant.id,
      productId: params.product.id,
      unitCostUsd: roundMoney(params.unitCostUsd),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await writeAuditLog({
      actor: params.actor,
      action: 'product.updated',
      resourceType: 'products',
      resourceId: params.product.id,
      summaryAr: `تحديث المنتج ${params.product.titleAr} (السعر $${params.priceUsd}، الحالة ${params.status})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

async function fileToResizedDataUrl(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.');
  }
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.readAsDataURL(file);
  });

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1200;
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && file.size <= 1_400_000) {
        resolve(rawDataUrl);
        return;
      }
      const ratio = Math.min(maxDim / width, maxDim / height, 1);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      resolve(canvas.toDataURL(outMime, 0.86));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function adminUploadProductImage(user: User, file: File): Promise<string> {
  const dataUrl = await fileToResizedDataUrl(file);
  const token = await user.getIdToken();
  const res = await fetch('/api/admin/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || 'تعذر رفع الصورة.');
  }
  return body.url;
}

export async function adminUpdateProductImage(params: {
  actor: EmployeeRecord;
  product: Product;
  variantIds: string[];
  imageUrl: string;
}) {
  const path = `products/${params.product.id}`;
  const cleanUrl = params.imageUrl.trim().slice(0, 500);
  if (!cleanUrl) {
    throw new Error('رابط الصورة مطلوب.');
  }
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'products', params.product.id), {
      images: [{ url: cleanUrl, altAr: params.product.titleAr, sortOrder: 0 }],
      updatedAt: serverTimestamp(),
    });
    for (const vid of params.variantIds) {
      batch.update(doc(db, 'product_variants', vid), {
        imageUrl: cleanUrl,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await writeAuditLog({
      actor: params.actor,
      action: 'product.image_updated',
      resourceType: 'products',
      resourceId: params.product.id,
      summaryAr: `تحديث صورة المنتج: ${params.product.titleAr}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminAdjustInventory(params: {
  actor: EmployeeRecord;
  inv: InventoryItem;
  newQty: number;
  note: string;
}) {
  const path = `inventory/${params.inv.variantId}`;
  const cleanQty = Math.max(0, Math.round(params.newQty));
  const delta = cleanQty - params.inv.qtyOnHand;
  try {
    const productInvSnap = await getDocs(
      query(collection(db, 'inventory'), where('productId', '==', params.inv.productId))
    );
    const totalProductStock = productInvSnap.docs.reduce((sum, d) => {
      if (d.id === params.inv.variantId) return sum + cleanQty;
      const item = d.data() as InventoryItem;
      return sum + Math.max(0, Math.round(item.qtyOnHand || 0));
    }, 0);

    const batch = writeBatch(db);
    batch.update(doc(db, 'inventory', params.inv.variantId), {
      qtyOnHand: cleanQty,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'products', params.inv.productId), {
      totalStock: totalProductStock,
      inStock: totalProductStock > 0,
      updatedAt: serverTimestamp(),
    });
    const movId = `mov_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    batch.set(doc(db, 'inventory_movements', movId), {
      variantId: params.inv.variantId,
      productId: params.inv.productId,
      sku: params.inv.sku,
      type: delta >= 0 ? 'purchase_restock' : 'manual_adjust',
      qtyDelta: delta,
      qtyBefore: params.inv.qtyOnHand,
      qtyAfter: cleanQty,
      referenceId: null,
      note: params.note.trim().slice(0, 300) || 'تعديل مخزون إداري',
      actorUid: params.actor.uid,
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    await writeAuditLog({
      actor: params.actor,
      action: 'inventory.adjusted',
      resourceType: 'inventory',
      resourceId: params.inv.variantId,
      summaryAr: `تعديل مخزون ${params.inv.sku} من ${params.inv.qtyOnHand} إلى ${cleanQty}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminSaveCategory(
  actor: EmployeeRecord,
  data: { nameAr: string; nameEn: string; slug: string; sortOrder: number }
) {
  const id = `cat_${Date.now()}`;
  const rawSlug = data.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  const safeSlug = rawSlug.length >= 2 ? rawSlug.slice(0, 100) : `category-${Date.now()}`;
  try {
    await setDoc(doc(db, 'categories', id), {
      nameAr: data.nameAr.trim(),
      nameEn: data.nameEn.trim(),
      slug: safeSlug,
      parentId: null,
      sortOrder: Math.round(data.sortOrder),
      isActive: true,
      isDeleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'category.created',
      resourceType: 'categories',
      resourceId: id,
      summaryAr: `إنشاء تصنيف: ${data.nameAr}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
  }
}

export async function adminSaveCoupon(
  actor: EmployeeRecord,
  data: {
    code: string;
    type: 'percent' | 'fixed_usd';
    value: number;
    minOrderUsd: number;
    maxDiscountUsd: number | null;
    usageLimitTotal: number;
  }
) {
  const code = data.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (code.length < 2 || code.length > 40) {
    throw new Error('كود الخصم يجب أن يتكون من حرفين إنجليزيين أو أرقام على الأقل.');
  }
  try {
    await setDoc(doc(db, 'coupons', code), {
      code,
      type: data.type,
      value: data.value,
      minOrderUsd: data.minOrderUsd,
      maxDiscountUsd: data.maxDiscountUsd,
      usageLimitTotal: Math.max(1, Math.round(data.usageLimitTotal)),
      usageCountTotal: 0,
      isActive: true,
      isDeleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'coupon.saved',
      resourceType: 'coupons',
      resourceId: code,
      summaryAr: `حفظ كوبون الخصم ${code}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function adminToggleCoupon(actor: EmployeeRecord, coupon: Coupon) {
  try {
    await updateDoc(doc(db, 'coupons', coupon.id), {
      isActive: !coupon.isActive,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'coupon.toggled',
      resourceType: 'coupons',
      resourceId: coupon.id,
      summaryAr: `${!coupon.isActive ? 'تفعيل' : 'تعطيل'} الكوبون ${coupon.code}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `coupons/${coupon.id}`);
  }
}

export async function adminUpdateZone(
  actor: EmployeeRecord,
  zone: ShippingZone,
  feeUsd: number,
  freeThresholdUsd: number | null,
  isActive: boolean,
  extra?: {
    expressFeeUsd?: number | null;
    estimatedDaysTextAr?: string;
    estimatedDaysTextEn?: string;
    expressDaysTextAr?: string | null;
    expressDaysTextEn?: string | null;
  }
) {
  try {
    await updateDoc(doc(db, 'shipping_zones', zone.id), {
      feeUsd: roundMoney(feeUsd),
      expressFeeUsd:
        extra?.expressFeeUsd !== undefined
          ? extra.expressFeeUsd != null
            ? roundMoney(extra.expressFeeUsd)
            : null
          : zone.expressFeeUsd ?? null,
      freeShippingThresholdUsd: freeThresholdUsd != null ? roundMoney(freeThresholdUsd) : null,
      estimatedDaysTextAr: extra?.estimatedDaysTextAr?.trim() || zone.estimatedDaysTextAr,
      estimatedDaysTextEn: extra?.estimatedDaysTextEn?.trim() || zone.estimatedDaysTextEn || null,
      expressDaysTextAr: extra?.expressDaysTextAr?.trim() || zone.expressDaysTextAr || null,
      expressDaysTextEn: extra?.expressDaysTextEn?.trim() || zone.expressDaysTextEn || null,
      isActive,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'shipping_zone.updated',
      resourceType: 'shipping_zones',
      resourceId: zone.id,
      summaryAr: `تحديث أسعار ومدة الشحن لمنطقة ${zone.nameAr} إلى $${feeUsd}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `shipping_zones/${zone.id}`);
  }
}

export async function adminUpsertShippingZone(
  actor: EmployeeRecord,
  data: Omit<ShippingZone, 'id'> & { id?: string }
) {
  const zoneId =
    data.id ||
    (data.countryCode
      ? `zone_country_${data.countryCode.toUpperCase()}`
      : `zone_custom_${Date.now()}`);
  try {
    const existingSnap = await getDoc(doc(db, 'shipping_zones', zoneId));
    const payload = {
      nameAr: data.nameAr.trim().slice(0, 100),
      nameEn: data.nameEn.trim().slice(0, 100),
      regionGroup: data.regionGroup,
      countryCode: data.countryCode ? data.countryCode.toUpperCase().slice(0, 4) : null,
      feeUsd: roundMoney(data.feeUsd),
      expressFeeUsd: data.expressFeeUsd != null ? roundMoney(data.expressFeeUsd) : null,
      freeShippingThresholdUsd:
        data.freeShippingThresholdUsd != null ? roundMoney(data.freeShippingThresholdUsd) : null,
      estimatedDaysTextAr: data.estimatedDaysTextAr.trim().slice(0, 80),
      estimatedDaysTextEn: data.estimatedDaysTextEn?.trim().slice(0, 80) || null,
      expressDaysTextAr: data.expressDaysTextAr?.trim().slice(0, 80) || null,
      expressDaysTextEn: data.expressDaysTextEn?.trim().slice(0, 80) || null,
      isActive: data.isActive,
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'shipping_zones', zoneId), payload);
    } else {
      await setDoc(doc(db, 'shipping_zones', zoneId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actor,
      action: 'shipping_zone.upserted',
      resourceType: 'shipping_zones',
      resourceId: zoneId,
      summaryAr: `حفظ إعدادات الشحن المخصصة: ${data.nameAr} ($${data.feeUsd})`,
    });
    return zoneId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `shipping_zones/${zoneId}`);
  }
}

export async function adminSyncInternationalZones(actor: EmployeeRecord) {
  try {
    const snap = await getDocs(collection(db, 'shipping_zones'));
    const existingIds = new Set(snap.docs.map((d) => d.id));
    const legacyRe = /الضفة|القدس|Jerusalem|West Bank|بيت لحم|رام الله|الخليل|جنين|طولكرم|نابلس|أريحا/i;
    const legacyIdRe = /^zone_(wb_|jerusalem|jenin)/i;

    const batch = writeBatch(db);
    for (const d of snap.docs) {
      const data = d.data() as Partial<ShippingZone>;
      if (
        legacyIdRe.test(d.id) ||
        legacyRe.test(data.nameAr || '') ||
        legacyRe.test(data.nameEn || '')
      ) {
        batch.update(doc(db, 'shipping_zones', d.id), {
          isActive: false,
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const z of DEMO_ZONES) {
      const { id, ...rest } = z;
      const ref = doc(db, 'shipping_zones', id);
      if (existingIds.has(id)) {
        batch.update(ref, {
          ...rest,
          isActive: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
    await writeAuditLog({
      actor,
      action: 'shipping_zones.synced_global',
      resourceType: 'shipping_zones',
      resourceId: 'global_sync',
      summaryAr: 'مزامنة مناطق الشحن العالمية وتعطيل المناطق المحلية القديمة (القدس/الضفة)',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'shipping_zones');
  }
}

export async function adminSaveSettings(actor: EmployeeRecord, settings: StoreSettings) {
  const rate = Number(settings.usdToIlsRate);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('سعر الصرف يجب أن يكون رقماً موجباً أكبر من صفر.');
  }
  const cleanPayload = {
    storeNameAr: (settings.storeNameAr || 'متجر إيلين').trim().slice(0, 80) || 'متجر إيلين',
    storeNameEn: (settings.storeNameEn || 'Eileen Store').trim().slice(0, 80) || 'Eileen Store',
    contactPhone: (settings.contactPhone || '').trim().slice(0, 30),
    whatsappNumber: (settings.whatsappNumber || '').trim().slice(0, 30),
    contactEmail: (settings.contactEmail || '').trim().slice(0, 180),
    baseCurrency: 'USD' as const,
    usdToIlsRate: Math.round(rate * 1000) / 1000,
    codEnabled: false,
    bankTransferEnabled: Boolean(settings.bankTransferEnabled),
    bankDetailsAr: settings.bankDetailsAr ? settings.bankDetailsAr.trim().slice(0, 600) : null,
    maxGuestCodUsd: Math.max(0, Number(settings.maxGuestCodUsd) || 0),
    aboutAr: settings.aboutAr ? settings.aboutAr.trim().slice(0, 2500) : null,
    privacyAr: settings.privacyAr ? settings.privacyAr.trim().slice(0, 2500) : null,
    termsAr: settings.termsAr ? settings.termsAr.trim().slice(0, 2500) : null,
    returnPolicyAr: settings.returnPolicyAr ? settings.returnPolicyAr.trim().slice(0, 2500) : null,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'store_settings', 'main'), cleanPayload);
    await writeAuditLog({
      actor,
      action: 'settings.updated',
      resourceType: 'store_settings',
      resourceId: 'main',
      summaryAr: `تحديث إعدادات المتجر (سعر الصرف الاسترشادي: ${cleanPayload.usdToIlsRate} ₪)`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'store_settings/main');
  }
}

export async function adminToggleCustomerStatus(
  actor: EmployeeRecord,
  customer: UserProfile
) {
  const nextStatus = customer.status === 'active' ? 'blocked' : 'active';
  try {
    await updateDoc(doc(db, 'users', customer.uid), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'customer.status_changed',
      resourceType: 'users',
      resourceId: customer.uid,
      summaryAr: `تغيير حالة العميل ${customer.fullName} إلى ${nextStatus}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${customer.uid}`);
  }
}

export async function adminCreateStaffInvite(
  actor: EmployeeRecord,
  data: {
    email: string;
    fullName: string;
    roleId: Exclude<StaffRoleId, 'super_admin'>;
  }
): Promise<{ inviteId: string; inviteCode: string }> {
  const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const inviteCode = `EIL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  try {
    await setDoc(doc(db, 'staff_invitations', inviteId), {
      email: data.email.trim().toLowerCase(),
      fullName: data.fullName.trim(),
      roleId: data.roleId,
      inviteCode,
      status: 'pending',
      invitedBy: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'staff.invited',
      resourceType: 'staff_invitations',
      resourceId: inviteId,
      summaryAr: `إرسال دعوة موظف إلى ${data.email} بدور ${data.roleId}`,
    });
    return { inviteId, inviteCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `staff_invitations/${inviteId}`);
  }
}

export async function adminUpdateEmployee(
  actor: EmployeeRecord,
  employee: EmployeeRecord,
  roleId: StaffRoleId,
  status: 'active' | 'suspended'
) {
  try {
    await updateDoc(doc(db, 'employees', employee.uid), {
      roleId,
      status,
      permissionsVersion: employee.permissionsVersion + 1,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      action: 'employee.updated',
      resourceType: 'employees',
      resourceId: employee.uid,
      summaryAr: `تحديث صلاحيات الموظف ${employee.fullName} إلى ${roleId} (${status})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `employees/${employee.uid}`);
  }
}

export async function adminModerateReview(
  actor: EmployeeRecord,
  review: ReviewRecord,
  action: 'approved' | 'rejected' | 'delete'
) {
  try {
    if (action === 'delete') {
      await deleteDoc(doc(db, 'reviews', review.id));
    } else {
      await updateDoc(doc(db, 'reviews', review.id), {
        status: action,
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actor,
      action: 'review.moderated',
      resourceType: 'reviews',
      resourceId: review.id,
      summaryAr: `مراجعة تقييم على المنتج ${review.productId}: ${action}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `reviews/${review.id}`);
  }
}
