import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Archive,
  BarChart3,
  Boxes,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FolderTree,
  Globe,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Store,
  Tag,
  Truck,
  Upload,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import {
  formatIls,
  formatUsd,
  getAllowedNextStatuses,
  hasPermission,
  roundMoney,
} from '../../lib/commerce';
import { WORLD_COUNTRIES } from '../../lib/worldCountries';
import {
  adminAdjustInventory,
  adminCreateProduct,
  adminCreateStaffInvite,
  adminFetchAllInventory,
  adminFetchAllOrders,
  adminFetchAllProducts,
  adminFetchAllVariants,
  adminFetchAuditLogs,
  adminFetchBrands,
  adminFetchCategories,
  adminFetchCoupons,
  adminFetchCustomers,
  adminFetchEmployees,
  adminFetchInvitations,
  adminFetchProductCosts,
  adminFetchReviews,
  adminFetchZones,
  adminModerateReview,
  adminSaveCategory,
  adminSaveCoupon,
  adminSaveSettings,
  adminSyncInternationalZones,
  adminToggleCoupon,
  adminToggleCustomerStatus,
  adminUpdateEmployee,
  adminUpdateOrderStatus,
  adminUpdateProductImage,
  adminUpdateProductQuick,
  adminUpdateZone,
  adminUploadProductImage,
  adminUpsertShippingZone,
  adminVerifyOrderPayment,
  seedInitialStoreCatalog,
  syncDemoCatalogProducts,
  type ProductCostRecord,
  type StaffInvitationRecord,
} from '../../services/adminService';
import { useStore } from '../../store/useStore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  ORDER_STATUS_LABELS_AR,
  ROLE_LABELS_AR,
  type AuditLogRecord,
  type Brand,
  type Category,
  type Coupon,
  type EmployeeRecord,
  type InventoryItem,
  type OrderRecord,
  type Product,
  type ProductVariant,
  type ReviewRecord,
  type ShippingZone,
  type StaffRoleId,
  type StoreSettings,
  type UserProfile,
} from '../../types/store';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'customers'
  | 'coupons'
  | 'shipping'
  | 'reports'
  | 'staff'
  | 'audit';

const GENERATED_IMAGE_PRESETS = [
  { label: 'هودي قطني أرجواني', url: '/src/assets/images/prod_plum_hoodie_1796415953822.jpg' },
  { label: 'حذاء رياضي جلدي', url: '/src/assets/images/prod_minimal_sneaker_1796415954408.jpg' },
  { label: 'حقيبة جلدية أرجوانية', url: '/src/assets/images/prod_luxury_handbag_1796414506817.jpg' },
  { label: 'عطر عنبر أوبسيديان', url: '/src/assets/images/prod_amber_perfume_1796414507264.jpg' },
  { label: 'سماعة رأس لاسلكية', url: '/src/assets/images/prod_wireless_headphones_1796414507101.jpg' },
  { label: 'ساعة ذكية تيتانيوم', url: '/src/assets/images/prod_smart_watch_1796414507739.jpg' },
  { label: 'إبريق قهوة مختصة', url: '/src/assets/images/prod_espresso_kettle_1796414507210.jpg' },
  { label: 'طقم هدايا إيلين', url: '/src/assets/images/hero_eileen_showcase_1796414505759.jpg' },
];

export default function AdminDashboard({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, employee, authReady, logout } = useAuth();
  const { settings, exchangeRateMeta, refreshCatalog, refreshExchangeRate } = useCatalog();
  const { pushToast } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [costs, setCosts] = useState<ProductCostRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [invitations, setInvitations] = useState<StaffInvitationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);

  // Filter & Form states
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [newProd, setNewProd] = useState({
    titleAr: '',
    titleEn: '',
    slug: '',
    shortDescAr: '',
    descriptionAr: '',
    categoryId: '',
    brandId: '',
    imageUrl: GENERATED_IMAGE_PRESETS[0].url,
    priceUsd: 45,
    compareAtPriceUsd: 55,
    unitCostUsd: 24,
    sku: 'EIL-NEW-01',
    variantTitleAr: 'قياسي',
    initialStock: 10,
    featured: true,
    status: 'active' as Product['status'],
  });
  const [newCat, setNewCat] = useState({ nameAr: '', nameEn: '', slug: '', sortOrder: 6 });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percent' as 'percent' | 'fixed_usd',
    value: 10,
    minOrderUsd: 25,
    maxDiscountUsd: 20,
    usageLimitTotal: 100,
  });
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    fullName: '',
    roleId: 'order_manager' as Exclude<StaffRoleId, 'super_admin'>,
  });
  const [createdInviteInfo, setCreatedInviteInfo] = useState<{
    inviteId: string;
    inviteCode: string;
  } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [updatingImageForId, setUpdatingImageForId] = useState<string | null>(null);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [previewProofOrder, setPreviewProofOrder] = useState<OrderRecord | null>(null);
  const [syncingZones, setSyncingZones] = useState(false);
  const [customZoneForm, setCustomZoneForm] = useState({
    countryCode: 'SA',
    feeUsd: 14,
    expressFeeUsd: 24,
    freeShippingThresholdUsd: 150,
    estimatedDaysTextAr: '3–5 أيام عمل',
    estimatedDaysTextEn: '3–5 business days',
    expressDaysTextAr: '2–3 أيام عمل',
    expressDaysTextEn: '2–3 business days',
  });

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const loadAll = useCallback(async () => {
    if (!employee) return;
    setLoadingData(true);
    try {
      const [ords, prods, vars, invs, cts, cats, brs, cps, zns, custs, emps, invsList, logs, revs] =
        await Promise.all([
          hasPermission(employee.roleId, 'orders.read') ? adminFetchAllOrders().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'products.read') ? adminFetchAllProducts().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'products.read') ? adminFetchAllVariants().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'inventory.read') ? adminFetchAllInventory().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'products.read') ? adminFetchProductCosts().catch(() => []) : Promise.resolve([]),
          adminFetchCategories().catch(() => []),
          adminFetchBrands().catch(() => []),
          hasPermission(employee.roleId, 'marketing.manage') ? adminFetchCoupons().catch(() => []) : Promise.resolve([]),
          adminFetchZones().catch(() => []),
          hasPermission(employee.roleId, 'customers.read') ? adminFetchCustomers().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'staff.manage') ? adminFetchEmployees().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'staff.manage') ? adminFetchInvitations().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'audit.view') ? adminFetchAuditLogs().catch(() => []) : Promise.resolve([]),
          hasPermission(employee.roleId, 'reviews.manage') ? adminFetchReviews().catch(() => []) : Promise.resolve([]),
        ]);

      setOrders(ords);
      setProducts(prods);
      setVariants(vars);
      setInventory(invs);
      setCosts(cts);
      setCategories(cats);
      setBrands(brs);
      setCoupons(cps);
      setZones(zns);
      setCustomers(custs);
      setEmployees(emps);
      setInvitations(invsList);
      setAuditLogs(logs);
      setReviews(revs);
      if (!newProd.categoryId && cats[0]) {
        setNewProd((prev) => ({ ...prev, categoryId: cats[0].id, brandId: brs[0]?.id || '' }));
      }
    } finally {
      setLoadingData(false);
    }
  }, [employee]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const costByVariant = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of costs) map[c.variantId] = c.unitCostUsd;
    return map;
  }, [costs]);

  const metrics = useMemo(() => {
    const createdCount = orders.length;
    const deliveredOrders = orders.filter((o) => o.orderStatus === 'delivered');
    const cancelledOrders = orders.filter((o) => o.orderStatus === 'cancelled');
    const returnedOrders = orders.filter((o) => o.orderStatus === 'returned');

    const deliveredRevenueUsd = roundMoney(
      deliveredOrders.reduce((s, o) => s + (o.subtotalUsd - o.discountUsd), 0)
    );
    const totalCreatedSalesUsd = roundMoney(
      orders
        .filter((o) => o.orderStatus !== 'cancelled')
        .reduce((s, o) => s + o.grandTotalUsd, 0)
    );
    const estimatedGrossProfitUsd = roundMoney(
      deliveredOrders.reduce((sum, ord) => {
        const orderCost = ord.items.reduce(
          (cSum, item) => cSum + (costByVariant[item.variantId] || 0) * item.quantity,
          0
        );
        return sum + (ord.subtotalUsd - ord.discountUsd - orderCost);
      }, 0)
    );
    const refundedUsd = roundMoney(
      returnedOrders.reduce((s, o) => s + o.grandTotalUsd, 0)
    );
    const lowStockItems = inventory.filter((i) => i.qtyOnHand <= i.lowStockThreshold);

    return {
      createdCount,
      deliveredCount: deliveredOrders.length,
      cancelledCount: cancelledOrders.length,
      returnedCount: returnedOrders.length,
      deliveredRevenueUsd,
      totalCreatedSalesUsd,
      estimatedGrossProfitUsd,
      refundedUsd,
      lowStockItems,
    };
  }, [orders, inventory, costByVariant]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#5A546B]">
        جاري التحقق من الجلسة الإدارية...
      </div>
    );
  }

  if (!user || !employee) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-600 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#15111E]">
          الوصول مقتصر على طاقم الإدارة
        </h1>
        <p className="text-sm text-[#5A546B]">
          هذه البوابة محمية. يرجى تسجيل الدخول بحساب موظف معتمد أو حساب المالك.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="px-5 py-2.5 rounded-lg bg-[#5B148C] text-white text-sm font-semibold"
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 rounded-lg border border-[#E6E4EE] text-sm font-semibold"
          >
            العودة للمتجر
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    allowed: boolean;
  }> = [
    { id: 'overview', label: 'الرئيسية والإحصائيات', icon: <LayoutDashboard className="w-4 h-4" />, allowed: true },
    { id: 'orders', label: 'الطلبات', icon: <ShoppingCart className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'orders.read') },
    { id: 'products', label: 'المنتجات والتصنيفات', icon: <PackagePlus className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'products.read') },
    { id: 'inventory', label: 'المخزون', icon: <Boxes className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'inventory.read') },
    { id: 'customers', label: 'العملاء والتقييمات', icon: <Users className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'customers.read') || hasPermission(employee.roleId, 'reviews.manage') },
    { id: 'coupons', label: 'الكوبونات والعروض', icon: <Tag className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'marketing.manage') },
    { id: 'shipping', label: 'التوصيل والدفع والإعدادات', icon: <Truck className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'shipping.manage') || hasPermission(employee.roleId, 'settings.manage') },
    { id: 'reports', label: 'التقارير والتصدير', icon: <BarChart3 className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'reports.view') },
    { id: 'staff', label: 'الموظفون والصلاحيات', icon: <UserCog className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'staff.manage') },
    { id: 'audit', label: 'سجل التدقيق', icon: <Activity className="w-4 h-4" />, allowed: hasPermission(employee.roleId, 'audit.view') },
  ];

  const handleBootstrap = async () => {
    try {
      const created = await seedInitialStoreCatalog(employee);
      pushToast(
        'success',
        created ? 'تمت تهيئة الكتالوج ومناطق الشحن العالمية بنجاح.' : 'البيانات مهيأة مسبقاً.'
      );
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'تعذرت التهيئة.');
    }
  };

  const handleExportOrdersCsv = () => {
    const header = ['رقم الطلب', 'العميل', 'الهاتف', 'المنطقة', 'الحالة', 'الدفع', 'المنتجات USD', 'التوصيل USD', 'الإجمالي USD', 'المعادل ILS'];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.customerSnapshot.fullName,
      o.customerSnapshot.phone,
      o.shippingAddressSnapshot.zoneNameAr,
      ORDER_STATUS_LABELS_AR[o.orderStatus],
      o.paymentMethod,
      o.subtotalUsd.toFixed(2),
      o.shippingFeeUsd.toFixed(2),
      o.grandTotalUsd.toFixed(2),
      o.estimatedTotalIls.toFixed(0),
    ]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eileen-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'تم تصدير تقرير الطلبات بصيغة CSV.');
  };

  const isSuperAdminOwner = Boolean(user?.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL);

  const handleDownloadProjectZip = async () => {
    if (!user) return;
    try {
      pushToast('info', 'جاري تجهيز الملف المضغوط للموقع...');
      const token = await user.getIdToken();
      const res = await fetch('/api/admin/export-project', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'تعذر تنزيل الملف المضغوط.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `eileen-store-project-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('success', 'تم تنزيل الموقع كاملاً بصيغة ZIP بنجاح.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'تعذر تنزيل الملف المضغوط.');
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] flex text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-e border-[#E2E8F0] flex-col">
        <div className="p-5 border-b border-[#E2E8F0] flex items-center gap-2.5">
          <img src="/assets/aistudio/image_55be1e10.png" alt="إيلين" className="h-8 w-auto" />
          <div>
            <p className="font-display font-bold text-sm text-[#0F172A]">إدارة متجر إيلين</p>
            <p className="text-[11px] text-[#5A546B]">{ROLE_LABELS_AR[employee.roleId]}</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.filter((n) => n.allowed).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors text-start ${
                tab === item.id
                  ? 'bg-[#5B148C] text-white'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-[#E2E8F0] space-y-1.5">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <Store className="w-4 h-4 text-[#5B148C]" />
            <span>معاينة المتجر</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-white h-full p-4 space-y-2 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <span className="font-display font-bold text-sm">إدارة متجر إيلين</span>
              <button type="button" onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {navItems.filter((n) => n.allowed).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold ${
                  tab === item.id ? 'bg-[#5B148C] text-white' : 'text-[#475569]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-semibold text-[#0F172A]">
              لوحة الإدارة / {navItems.find((n) => n.id === tab)?.label}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSuperAdminOwner && (
              <button
                type="button"
                onClick={handleDownloadProjectZip}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#5B148C] text-xs font-semibold whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل الموقع ZIP</span>
              </button>
            )}
            {products.length === 0 && employee.roleId === 'super_admin' && (
              <button
                type="button"
                onClick={handleBootstrap}
                className="px-3.5 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap"
              >
                تهيئة بيانات المتجر الأولية
              </button>
            )}
            <span className="hidden sm:inline text-xs text-[#64748B] font-mono">
              {employee.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {loadingData ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
              جاري تحميل بيانات لوحة التحكم...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-1">
                      <p className="text-xs text-[#64748B]">إجمالي المبيعات المنشأة</p>
                      <p dir="ltr" className="font-mono tabular-nums text-xl font-bold text-[#0F172A] text-end">
                        {formatUsd(metrics.totalCreatedSalesUsd)}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {metrics.createdCount} طلب منشأ
                      </p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-1">
                      <p className="text-xs text-[#64748B]">الإيرادات المكتملة (المسلمة)</p>
                      <p dir="ltr" className="font-mono tabular-nums text-xl font-bold text-emerald-700 text-end">
                        {formatUsd(metrics.deliveredRevenueUsd)}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {metrics.deliveredCount} طلب مكتمل
                      </p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-1">
                      <p className="text-xs text-[#64748B]">إجمالي الربح (بعد التكلفة)</p>
                      <p dir="ltr" className="font-mono tabular-nums text-xl font-bold text-[#5B148C] text-end">
                        {formatUsd(metrics.estimatedGrossProfitUsd)}
                      </p>
                      <p className="text-[11px] text-[#64748B]">للطلبات المكتملة</p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-1">
                      <p className="text-xs text-[#64748B]">الطلبات الملغاة</p>
                      <p className="font-mono tabular-nums text-xl font-bold text-amber-700">
                        {metrics.cancelledCount}
                      </p>
                      <p className="text-[11px] text-[#64748B]">تم استرداد مخزونها</p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-1">
                      <p className="text-xs text-[#64748B]">المبالغ المستردة (مرتجع)</p>
                      <p dir="ltr" className="font-mono tabular-nums text-xl font-bold text-red-700 text-end">
                        {formatUsd(metrics.refundedUsd)}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{metrics.returnedCount} طلب مرتجع</p>
                    </div>
                  </div>

                  {metrics.lowStockItems.length > 0 && (
                    <div className="bg-white border border-amber-300 rounded-xl p-5 space-y-3">
                      <h2 className="font-display text-base font-bold text-amber-900">
                        تنبيهات انخفاض المخزون ({metrics.lowStockItems.length})
                      </h2>
                      <div className="divide-y divide-[#E2E8F0] text-sm">
                        {metrics.lowStockItems.map((i) => (
                          <div key={i.variantId} className="py-2 flex justify-between">
                            <span className="font-mono text-xs">{i.sku}</span>
                            <span className="font-mono tabular-nums font-bold text-red-700">
                              المتبقي: {i.qtyOnHand}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-bold">أحدث الطلبات</h2>
                      <button
                        type="button"
                        onClick={() => setTab('orders')}
                        className="text-xs font-semibold text-[#5B148C] hover:underline"
                      >
                        إدارة كافة الطلبات
                      </button>
                    </div>
                    {orders.length === 0 ? (
                      <p className="text-sm text-[#64748B]">لا توجد طلبات مسجلة بعد.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-start">
                          <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                            <tr>
                              <th className="py-2.5 pe-3 text-start">رقم الطلب</th>
                              <th className="py-2.5 px-3 text-start">العميل</th>
                              <th className="py-2.5 px-3 text-start">المنطقة</th>
                              <th className="py-2.5 px-3 text-start">الحالة</th>
                              <th className="py-2.5 ps-3 text-end">الإجمالي</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {orders.slice(0, 8).map((o) => (
                              <tr key={o.id} className="h-10 hover:bg-[#F8FAFC]">
                                <td className="pe-3 font-mono font-semibold">{o.orderNumber}</td>
                                <td className="px-3">{o.customerSnapshot.fullName}</td>
                                <td className="px-3">{o.shippingAddressSnapshot.zoneNameAr}</td>
                                <td className="px-3 font-semibold text-[#5B148C]">
                                  {ORDER_STATUS_LABELS_AR[o.orderStatus]}
                                </td>
                                <td dir="ltr" className="ps-3 font-mono tabular-nums text-end font-semibold">
                                  {formatUsd(o.grandTotalUsd)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ORDERS TAB */}
              {tab === 'orders' && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold">إدارة الطلبات ({orders.length})</h2>
                    <div className="flex items-center gap-2">
                      <select
                        value={orderFilter}
                        onChange={(e) => setOrderFilter(e.target.value)}
                        className="h-9 px-3 rounded-lg border border-[#E2E8F0] text-xs"
                      >
                        <option value="all">جميع الحالات</option>
                        {Object.entries(ORDER_STATUS_LABELS_AR).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleExportOrdersCsv}
                        className="h-9 px-3 rounded-lg border border-[#E2E8F0] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {orders
                      .filter((o) => orderFilter === 'all' || o.orderStatus === orderFilter)
                      .map((ord) => {
                        const nextStatuses = getAllowedNextStatuses(ord.orderStatus);
                        return (
                          <div
                            key={ord.id}
                            className="border border-[#E2E8F0] rounded-xl p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <span className="font-mono font-bold text-sm">{ord.orderNumber}</span>
                                <span className="text-xs text-[#64748B] mx-2">·</span>
                                <span className="text-xs font-semibold">
                                  {ord.customerSnapshot.fullName} ({ord.customerSnapshot.phone})
                                </span>
                                {ord.isGuest && (
                                  <span className="text-xs text-[#EA580C] mx-2">· ضيف</span>
                                )}
                              </div>
                              <div className="text-xs font-mono tabular-nums font-bold">
                                {formatUsd(ord.grandTotalUsd)} (≈ {formatIls(ord.estimatedTotalIls)})
                              </div>
                            </div>

                            <p className="text-xs text-[#64748B]">
                              الوجهة: {ord.shippingAddressSnapshot.countryNameAr || ord.shippingAddressSnapshot.zoneNameAr} — {ord.shippingAddressSnapshot.city}،{' '}
                              {ord.shippingAddressSnapshot.areaOrVillage} ({ord.shippingAddressSnapshot.landmark})
                              {ord.shippingOption && ` · ${ord.shippingOption === 'express' ? 'شحن سريع' : 'شحن قياسي'}`}
                              {ord.paymentReference && ` · مرجع التحويل: ${ord.paymentReference}`}
                            </p>

                            {ord.paymentMethod === 'crypto' && (
                              <div className="rounded-lg border border-[#5B148C]/20 bg-[#F8F6FC] p-3 space-y-2 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-bold text-[#5B148C]">
                                    دفع كريبتو ({ord.cryptoNetwork || 'CRYPTO'})
                                  </span>
                                  {ord.cryptoWalletAddress && (
                                    <span dir="ltr" className="font-mono text-[11px] text-[#475569]">
                                      Wallet: {ord.cryptoWalletAddress}
                                    </span>
                                  )}
                                </div>
                                {ord.transactionHash && (
                                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5">
                                    <span dir="ltr" className="font-mono text-[11px] break-all">
                                      TxHash: {ord.transactionHash}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await navigator.clipboard.writeText(ord.transactionHash || '').catch(() => {});
                                        pushToast('info', 'تم نسخ رقم المعاملة.');
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B148C] hover:underline shrink-0"
                                    >
                                      <Copy className="w-3 h-3" />
                                      <span>نسخ</span>
                                    </button>
                                  </div>
                                )}
                                {ord.paymentProofDataUrl && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#475569]">
                                      إثبات التحويل: {ord.paymentProofName || 'مرفق'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewProofOrder(ord)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#5B148C] font-semibold hover:bg-[#F1F5F9]"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>عرض الإثبات</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="text-xs text-[#475569] bg-[#F8FAFC] p-2.5 rounded-lg space-y-1">
                              {ord.items.map((it, idx) => (
                                <div key={idx} className="flex justify-between">
                                  <span>
                                    {it.titleAr} ({it.variantTitleAr}) × {it.quantity}
                                  </span>
                                  <span dir="ltr" className="font-mono tabular-nums">
                                    {formatUsd(it.lineTotalUsd)}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-[#5B148C]">
                                  الحالة: {ORDER_STATUS_LABELS_AR[ord.orderStatus]}
                                </span>
                                <span className="text-[#64748B]">·</span>
                                <span className="font-semibold text-[#0F172A]">
                                  الدفع:{' '}
                                  {ord.paymentMethod === 'crypto'
                                    ? 'عملات رقمية'
                                    : ord.paymentMethod === 'bank_transfer'
                                      ? 'تحويل بنكي'
                                      : 'أرشيفي (دفع عند الاستلام)'}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded font-semibold ${
                                    ord.paymentStatus === 'paid'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : ord.paymentStatus === 'refunded'
                                        ? 'bg-red-100 text-red-800'
                                        : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {ord.paymentStatus === 'paid'
                                    ? 'تم تأكيد التحويل'
                                    : ord.paymentStatus === 'refunded'
                                      ? 'مسترد'
                                      : 'بانتظار التحقق من التحويل'}
                                </span>
                              </div>

                              {hasPermission(employee.roleId, 'orders.manage') && (
                                <div className="flex flex-wrap gap-1.5">
                                  {ord.paymentStatus !== 'paid' &&
                                    ord.orderStatus !== 'cancelled' &&
                                    ord.orderStatus !== 'returned' && (
                                      <button
                                        type="button"
                                        disabled={verifyingOrderId === ord.id}
                                        onClick={async () => {
                                          setVerifyingOrderId(ord.id);
                                          try {
                                            await adminVerifyOrderPayment({
                                              actor: employee,
                                              order: ord,
                                              paymentStatus: 'paid',
                                              alsoConfirmOrder: true,
                                            });
                                            await loadAll();
                                            pushToast('success', `تم تأكيد وصول التحويل المالي للطلب ${ord.orderNumber}.`);
                                          } catch (err) {
                                            pushToast('error', err instanceof Error ? err.message : 'فشل التحقق.');
                                          } finally {
                                            setVerifyingOrderId(null);
                                          }
                                        }}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>تأكيد وصول التحويل</span>
                                      </button>
                                    )}
                                  {nextStatuses.map((ns) => (
                                    <button
                                      key={ns}
                                      type="button"
                                      onClick={async () => {
                                        try {
                                          await adminUpdateOrderStatus({
                                            actor: employee,
                                            order: ord,
                                            nextStatus: ns,
                                          });
                                          await loadAll();
                                          pushToast('success', `تم تحديث الطلب ${ord.orderNumber}.`);
                                        } catch (err) {
                                          pushToast('error', err instanceof Error ? err.message : 'فشل التحديث.');
                                        }
                                      }}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                                        ns === 'cancelled' || ns === 'returned'
                                          ? 'border-red-200 text-red-700 hover:bg-red-50'
                                          : 'border-[#E2E8F0] hover:bg-[#5B148C] hover:text-white'
                                      }`}
                                    >
                                      تحويل إلى: {ORDER_STATUS_LABELS_AR[ns]}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* PRODUCTS & CATEGORIES TAB */}
              {tab === 'products' && (
                <div className="space-y-6">
                  {hasPermission(employee.roleId, 'products.write') && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const targetCategoryId = newProd.categoryId || categories[0]?.id || '';
                          if (!targetCategoryId) {
                            pushToast('error', 'يرجى إضافة تصنيف واحد على الأقل قبل إنشاء منتج.');
                            return;
                          }
                          try {
                            await adminCreateProduct({
                              actor: employee,
                              ...newProd,
                              categoryId: targetCategoryId,
                              brandId: newProd.brandId || null,
                            });
                            setNewProd((prev) => ({
                              ...prev,
                              titleAr: '',
                              titleEn: '',
                              slug: '',
                              shortDescAr: '',
                              descriptionAr: '',
                              sku: `EIL-${Math.floor(100 + Math.random() * 900)}`,
                            }));
                            await Promise.all([loadAll(), refreshCatalog()]);
                            pushToast('success', 'تمت إضافة المنتج الجديد.');
                          } catch (err) {
                            pushToast('error', err instanceof Error ? err.message : 'تعذرت الإضافة.');
                          }
                        }}
                        className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4"
                      >
                        <h2 className="font-display text-base font-bold">إضافة منتج جديد</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            required
                            value={newProd.titleAr}
                            onChange={(e) => setNewProd({ ...newProd, titleAr: e.target.value })}
                            placeholder="اسم المنتج بالعربية *"
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                          />
                          <input
                            required
                            value={newProd.titleEn}
                            onChange={(e) => setNewProd({ ...newProd, titleEn: e.target.value })}
                            placeholder="Product Name (EN) *"
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                          />
                          <input
                            required
                            dir="ltr"
                            value={newProd.slug}
                            onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                            placeholder="product-url-slug"
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono text-end"
                          />
                          <input
                            required
                            dir="ltr"
                            value={newProd.sku}
                            onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                            placeholder="SKU"
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono text-end"
                          />
                          <select
                            required
                            value={newProd.categoryId}
                            onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>{c.nameAr}</option>
                            ))}
                          </select>
                          <select
                            value={newProd.brandId}
                            onChange={(e) => setNewProd({ ...newProd, brandId: e.target.value })}
                            className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                          >
                            <option value="">بدون علامة</option>
                            {brands.map((b) => (
                              <option key={b.id} value={b.id}>{b.nameAr}</option>
                            ))}
                          </select>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">سعر البيع ($)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0.5"
                              required
                              value={newProd.priceUsd}
                              onChange={(e) => setNewProd({ ...newProd, priceUsd: Number(e.target.value) })}
                              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">سعر التكلفة السري ($)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              required
                              value={newProd.unitCostUsd}
                              onChange={(e) => setNewProd({ ...newProd, unitCostUsd: Number(e.target.value) })}
                              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">المخزون الابتدائي</label>
                            <input
                              type="number"
                              min="0"
                              required
                              value={newProd.initialStock}
                              onChange={(e) => setNewProd({ ...newProd, initialStock: Number(e.target.value) })}
                              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-xs font-bold text-[#0F172A]">
                                صورة المنتج (ارفع من جهازك أو الصق رابطاً أو اختر صورة جاهزة)
                              </label>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <img
                                src={newProd.imageUrl}
                                alt="معاينة صورة المنتج"
                                className="w-16 h-16 rounded-lg object-cover border border-[#E2E8F0] bg-white shrink-0"
                              />
                              <div className="flex-1 min-w-[220px] space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-xs font-semibold cursor-pointer transition-colors">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>
                                      {uploadingImage ? 'جاري رفع الصورة...' : 'رفع صورة من الجهاز'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/png,image/jpeg,image/webp"
                                      disabled={uploadingImage}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        e.target.value = '';
                                        if (!file || !user) return;
                                        setUploadingImage(true);
                                        try {
                                          const url = await adminUploadProductImage(user, file);
                                          setNewProd((prev) => ({ ...prev, imageUrl: url }));
                                          pushToast('success', 'تم رفع صورة المنتج بنجاح.');
                                        } catch (err) {
                                          pushToast(
                                            'error',
                                            err instanceof Error ? err.message : 'تعذر رفع الصورة.'
                                          );
                                        } finally {
                                          setUploadingImage(false);
                                        }
                                      }}
                                      className="hidden"
                                    />
                                  </label>

                                  <select
                                    aria-label="اختيار صورة جاهزة"
                                    value={
                                      GENERATED_IMAGE_PRESETS.some((p) => p.url === newProd.imageUrl)
                                        ? newProd.imageUrl
                                        : ''
                                    }
                                    onChange={(e) => {
                                      if (e.target.value) {
                                        setNewProd({ ...newProd, imageUrl: e.target.value });
                                      }
                                    }}
                                    className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                                  >
                                    <option value="">أو اختر صورة جاهزة...</option>
                                    {GENERATED_IMAGE_PRESETS.map((img) => (
                                      <option key={img.url} value={img.url}>
                                        {img.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <input
                                  dir="ltr"
                                  value={newProd.imageUrl}
                                  onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                                  placeholder="أو الصق رابط الصورة https://..."
                                  className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs font-mono text-end"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <input
                          required
                          value={newProd.shortDescAr}
                          onChange={(e) => setNewProd({ ...newProd, shortDescAr: e.target.value })}
                          placeholder="وصف مختصر يظهر في البطاقة..."
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                        />
                        <textarea
                          rows={2}
                          required
                          value={newProd.descriptionAr}
                          onChange={(e) => setNewProd({ ...newProd, descriptionAr: e.target.value })}
                          placeholder="الوصف الكامل للمنتج..."
                          className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
                        />
                        <button
                          type="submit"
                          className="px-5 h-10 rounded-lg bg-[#5B148C] text-white text-xs font-semibold"
                        >
                          حفظ ونشر المنتج
                        </button>
                      </form>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          try {
                            await adminSaveCategory(employee, newCat);
                            setNewCat({ nameAr: '', nameEn: '', slug: '', sortOrder: categories.length + 1 });
                            await Promise.all([loadAll(), refreshCatalog()]);
                            pushToast('success', 'تمت إضافة التصنيف.');
                          } catch (err) {
                            pushToast('error', err instanceof Error ? err.message : 'تعذرت إضافة التصنيف.');
                          }
                        }}
                        className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 h-fit"
                      >
                        <div className="flex items-center gap-2">
                          <FolderTree className="w-4 h-4 text-[#5B148C]" />
                          <h2 className="font-display text-base font-bold">إضافة تصنيف</h2>
                        </div>
                        <input
                          required
                          value={newCat.nameAr}
                          onChange={(e) => setNewCat({ ...newCat, nameAr: e.target.value })}
                          placeholder="اسم التصنيف بالعربية"
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                        />
                        <input
                          required
                          value={newCat.nameEn}
                          onChange={(e) => setNewCat({ ...newCat, nameEn: e.target.value })}
                          placeholder="Category Name (EN)"
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                        />
                        <input
                          required
                          dir="ltr"
                          value={newCat.slug}
                          onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })}
                          placeholder="category-slug"
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono text-end"
                        />
                        <button
                          type="submit"
                          className="w-full h-10 rounded-lg border border-[#E2E8F0] hover:bg-[#F1F5F9] text-xs font-semibold"
                        >
                          حفظ التصنيف
                        </button>
                      </form>
                    </div>
                  )}

                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold">كتالوج المنتجات ({products.length})</h2>
                      {hasPermission(employee.roleId, 'products.write') && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await syncDemoCatalogProducts(employee, true);
                              await Promise.all([loadAll(), refreshCatalog()]);
                              pushToast('success', 'تمت مزامنة المنتجات التجريبية بالألوان والمقاسات.');
                            } catch (err) {
                              pushToast('error', err instanceof Error ? err.message : 'تعذرت المزامنة.');
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F1F5F9] text-xs font-semibold text-[#5B148C]"
                        >
                          مزامنة المنتجات التجريبية (الألوان والمقاسات)
                        </button>
                      )}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-start">
                        <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                          <tr>
                            <th className="py-2.5 pe-3 text-start">المنتج</th>
                            <th className="py-2.5 px-3 text-start">السعر ($)</th>
                            <th className="py-2.5 px-3 text-start">التكلفة ($)</th>
                            <th className="py-2.5 px-3 text-start">المخزون</th>
                            <th className="py-2.5 px-3 text-start">الحالة</th>
                            <th className="py-2.5 ps-3 text-end">إجراء</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {products.map((p) => {
                            const prodVars = variants.filter((vv) => vv.productId === p.id);
                            const v = prodVars[0];
                            const cost = v ? costByVariant[v.id] ?? 0 : 0;
                            const isUploadingRow = updatingImageForId === p.id;
                            return (
                              <tr key={p.id} className="h-12 hover:bg-[#F8FAFC]">
                                <td className="pe-3 font-semibold">
                                  <div className="flex items-center gap-2.5">
                                    <img
                                      src={p.images[0]?.url}
                                      alt={p.titleAr}
                                      className="w-9 h-9 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                                    />
                                    <span className="line-clamp-1">{p.titleAr}</span>
                                  </div>
                                </td>
                                <td className="px-3 font-mono tabular-nums">{formatUsd(p.minPriceUsd)}</td>
                                <td className="px-3 font-mono tabular-nums text-[#64748B]">{formatUsd(cost)}</td>
                                <td className="px-3 font-mono tabular-nums">{p.totalStock}</td>
                                <td className="px-3">{p.status}</td>
                                <td className="ps-3 text-end">
                                  <div className="inline-flex items-center gap-3">
                                    {hasPermission(employee.roleId, 'products.write') && (
                                      <label className="inline-flex items-center gap-1 text-[#0F172A] hover:text-[#5B148C] font-semibold cursor-pointer">
                                        <ImagePlus className="w-3.5 h-3.5" />
                                        <span>{isUploadingRow ? 'جاري الرفع...' : 'تغيير الصورة'}</span>
                                        <input
                                          type="file"
                                          accept="image/png,image/jpeg,image/webp"
                                          disabled={isUploadingRow}
                                          onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            e.target.value = '';
                                            if (!file || !user) return;
                                            setUpdatingImageForId(p.id);
                                            try {
                                              const url = await adminUploadProductImage(user, file);
                                              await adminUpdateProductImage({
                                                actor: employee,
                                                product: p,
                                                variantIds: prodVars.map((pv) => pv.id),
                                                imageUrl: url,
                                              });
                                              await Promise.all([loadAll(), refreshCatalog()]);
                                              pushToast('success', `تم تحديث صورة "${p.titleAr}".`);
                                            } catch (err) {
                                              pushToast(
                                                'error',
                                                err instanceof Error ? err.message : 'تعذر تحديث الصورة.'
                                              );
                                            } finally {
                                              setUpdatingImageForId(null);
                                            }
                                          }}
                                          className="hidden"
                                        />
                                      </label>
                                    )}
                                    {v && hasPermission(employee.roleId, 'products.write') && (
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          try {
                                            const nextStatus = p.status === 'active' ? 'archived' : 'active';
                                            await adminUpdateProductQuick({
                                              actor: employee,
                                              product: p,
                                              variant: v,
                                              priceUsd: p.minPriceUsd,
                                              unitCostUsd: cost,
                                              status: nextStatus,
                                              featured: p.featured,
                                            });
                                            await Promise.all([loadAll(), refreshCatalog()]);
                                            pushToast('info', 'تم تحديث حالة المنتج.');
                                          } catch (err) {
                                            pushToast('error', err instanceof Error ? err.message : 'تعذر تحديث حالة المنتج.');
                                          }
                                        }}
                                        className="inline-flex items-center gap-1 text-[#5B148C] font-semibold hover:underline"
                                      >
                                        <Archive className="w-3.5 h-3.5" />
                                        <span>{p.status === 'active' ? 'أرشفة' : 'تفعيل'}</span>
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* INVENTORY TAB */}
              {tab === 'inventory' && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                  <h2 className="font-display text-lg font-bold">إدارة المخزون الذري ({inventory.length})</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-start">
                      <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                        <tr>
                          <th className="py-2.5 pe-3 text-start">SKU</th>
                          <th className="py-2.5 px-3 text-start">المنتج</th>
                          <th className="py-2.5 px-3 text-start">الكمية الحالية</th>
                          <th className="py-2.5 px-3 text-start">حد التنبيه</th>
                          <th className="py-2.5 ps-3 text-end">تعديل سريع</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {inventory.map((inv) => {
                          const prod = products.find((p) => p.id === inv.productId);
                          return (
                            <tr key={inv.variantId} className="h-11">
                              <td className="pe-3 font-mono font-semibold">{inv.sku}</td>
                              <td className="px-3">{prod?.titleAr || inv.productId}</td>
                              <td className={`px-3 font-mono tabular-nums font-bold ${inv.qtyOnHand <= inv.lowStockThreshold ? 'text-red-700' : 'text-emerald-700'}`}>
                                {inv.qtyOnHand}
                              </td>
                              <td className="px-3 font-mono tabular-nums">{inv.lowStockThreshold}</td>
                              <td className="ps-3 text-end space-x-2 space-x-reverse">
                                {hasPermission(employee.roleId, 'inventory.write') && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        try {
                                          await adminAdjustInventory({
                                            actor: employee,
                                            inv,
                                            newQty: inv.qtyOnHand + 5,
                                            note: 'توريد مخزون سريع (+5)',
                                          });
                                          await Promise.all([loadAll(), refreshCatalog()]);
                                          pushToast('success', `تمت زيادة مخزون ${inv.sku}`);
                                        } catch (err) {
                                          pushToast('error', err instanceof Error ? err.message : 'تعذر تعديل المخزون.');
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded border border-[#E2E8F0] hover:bg-[#F1F5F9] font-semibold"
                                    >
                                      +5
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        try {
                                          await adminAdjustInventory({
                                            actor: employee,
                                            inv,
                                            newQty: Math.max(0, inv.qtyOnHand - 1),
                                            note: 'تسوية جرد (-1)',
                                          });
                                          await Promise.all([loadAll(), refreshCatalog()]);
                                          pushToast('info', `تمت تسوية مخزون ${inv.sku}`);
                                        } catch (err) {
                                          pushToast('error', err instanceof Error ? err.message : 'تعذر تعديل المخزون.');
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded border border-[#E2E8F0] hover:bg-[#F1F5F9] font-semibold"
                                    >
                                      -1
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* CUSTOMERS & REVIEWS TAB */}
              {tab === 'customers' && (
                <div className="space-y-6">
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-base font-bold">العملاء المسجلون ({customers.length})</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-start">
                        <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                          <tr>
                            <th className="py-2.5 pe-3 text-start">الاسم</th>
                            <th className="py-2.5 px-3 text-start">البريد</th>
                            <th className="py-2.5 px-3 text-start">الطلبات</th>
                            <th className="py-2.5 px-3 text-start">الإنفاق ($)</th>
                            <th className="py-2.5 px-3 text-start">الحالة</th>
                            <th className="py-2.5 ps-3 text-end">إجراء</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {customers.map((c) => (
                            <tr key={c.uid} className="h-10">
                              <td className="pe-3 font-semibold">{c.fullName}</td>
                              <td className="px-3 font-mono">{c.email}</td>
                              <td className="px-3 font-mono tabular-nums">{c.ordersCount}</td>
                              <td className="px-3 font-mono tabular-nums">{formatUsd(c.totalSpentUsd)}</td>
                              <td className="px-3">{c.status === 'active' ? 'نشط' : 'محظور'}</td>
                              <td className="ps-3 text-end">
                                {hasPermission(employee.roleId, 'customers.manage') && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await adminToggleCustomerStatus(employee, c);
                                      await loadAll();
                                    }}
                                    className="text-xs font-semibold text-[#5B148C] hover:underline"
                                  >
                                    {c.status === 'active' ? 'حظر' : 'فك الحظر'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-base font-bold">التقييمات ({reviews.length})</h2>
                    {reviews.map((r) => (
                      <div key={r.id} className="border border-[#E2E8F0] rounded-lg p-3 flex justify-between items-center gap-4 text-xs">
                        <div>
                          <p className="font-bold">{r.authorName} · ★ {r.rating}</p>
                          <p className="text-[#475569]">{r.comment}</p>
                        </div>
                        {hasPermission(employee.roleId, 'reviews.manage') && (
                          <button
                            type="button"
                            onClick={async () => {
                              await adminModerateReview(employee, r, 'delete');
                              await loadAll();
                            }}
                            className="text-red-700 font-semibold hover:underline"
                          >
                            حذف
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* COUPONS TAB */}
              {tab === 'coupons' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await adminSaveCoupon(employee, newCoupon);
                        setNewCoupon({ code: '', type: 'percent', value: 10, minOrderUsd: 25, maxDiscountUsd: 20, usageLimitTotal: 100 });
                        await loadAll();
                        pushToast('success', 'تم حفظ الكوبون.');
                      } catch (err) {
                        pushToast('error', err instanceof Error ? err.message : 'تعذر حفظ الكوبون.');
                      }
                    }}
                    className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                  >
                    <h2 className="font-display text-base font-bold">إنشاء كوبون خصم</h2>
                    <input
                      required
                      dir="ltr"
                      value={newCoupon.code}
                      onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                      placeholder="EILEEN20"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono uppercase text-end"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={newCoupon.type}
                        onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value as 'percent' | 'fixed_usd' })}
                        className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                      >
                        <option value="percent">نسبة مئوية (%)</option>
                        <option value="fixed_usd">مبلغ ثابت ($)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newCoupon.value}
                        onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })}
                        placeholder="القيمة"
                        className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        min="0"
                        value={newCoupon.minOrderUsd}
                        onChange={(e) => setNewCoupon({ ...newCoupon, minOrderUsd: Number(e.target.value) })}
                        placeholder="حد الطلب الأدنى $"
                        className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                      />
                      <input
                        type="number"
                        min="1"
                        value={newCoupon.usageLimitTotal}
                        onChange={(e) => setNewCoupon({ ...newCoupon, usageLimitTotal: Number(e.target.value) })}
                        placeholder="الحد الأقصى للاستخدام"
                        className="h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                      />
                    </div>
                    <button type="submit" className="w-full h-10 rounded-lg bg-[#5B148C] text-white text-xs font-semibold">
                      حفظ الكوبون
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-base font-bold">الكوبونات الحالية ({coupons.length})</h2>
                    <div className="divide-y divide-[#E2E8F0] text-xs">
                      {coupons.map((cp) => (
                        <div key={cp.id} className="py-3 flex items-center justify-between">
                          <div>
                            <span className="font-mono font-bold text-sm">{cp.code}</span>
                            <span className="text-[#64748B] mx-2">
                              · {cp.type === 'percent' ? `${cp.value}%` : formatUsd(cp.value)} · استخدام {cp.usageCountTotal}/{cp.usageLimitTotal}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminToggleCoupon(employee, cp);
                              await loadAll();
                            }}
                            className="font-semibold text-[#5B148C] hover:underline"
                          >
                            {cp.isActive ? 'تعطيل' : 'تفعيل'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SHIPPING & SETTINGS TAB */}
              {tab === 'shipping' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-[#5B148C]" />
                          <h2 className="font-display text-base font-bold">مناطق ووجهات الشحن العالمية ({zones.length})</h2>
                        </div>
                        {hasPermission(employee.roleId, 'shipping.manage') && (
                          <button
                            type="button"
                            disabled={syncingZones}
                            onClick={async () => {
                              setSyncingZones(true);
                              try {
                                await adminSyncInternationalZones(employee);
                                await Promise.all([loadAll(), refreshCatalog()]);
                                pushToast('success', 'تمت مزامنة مناطق الشحن العالمية وتعطيل المناطق المحلية القديمة.');
                              } catch (err) {
                                pushToast('error', err instanceof Error ? err.message : 'تعذرت المزامنة.');
                              } finally {
                                setSyncingZones(false);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-semibold text-[#5B148C] disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${syncingZones ? 'animate-spin' : ''}`} />
                            <span>مزامنة الشحن العالمي وتعطيل القديمة</span>
                          </button>
                        )}
                      </div>

                      <div className="divide-y divide-[#E2E8F0] text-xs">
                        {zones.map((z) => (
                          <div key={z.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-sm">{z.nameAr}</p>
                                {z.countryCode && (
                                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569]">
                                    {z.countryCode}
                                  </span>
                                )}
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                    z.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {z.isActive ? 'نشط' : 'معطل'}
                                </span>
                              </div>
                              <p className="text-[#64748B]">
                                قياسي: {formatUsd(z.feeUsd)} ({z.estimatedDaysTextAr}) · سريع:{' '}
                                {formatUsd(z.expressFeeUsd ?? z.feeUsd + 10)} ({z.expressDaysTextAr || z.estimatedDaysTextAr})
                                {z.freeShippingThresholdUsd ? ` · مجاني فوق ${formatUsd(z.freeShippingThresholdUsd)}` : ''}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await adminUpdateZone(employee, z, z.feeUsd + 1, z.freeShippingThresholdUsd ?? null, z.isActive);
                                    await Promise.all([loadAll(), refreshCatalog()]);
                                    pushToast('success', 'تم تحديث رسوم الشحن.');
                                  } catch (err) {
                                    pushToast('error', err instanceof Error ? err.message : 'تعذر تحديث منطقة الشحن.');
                                  }
                                }}
                                className="px-2 py-1 border border-[#E2E8F0] rounded hover:bg-[#F8FAFC]"
                              >
                                قياسي +$1
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await adminUpdateZone(employee, z, Math.max(0, z.feeUsd - 1), z.freeShippingThresholdUsd ?? null, z.isActive);
                                    await Promise.all([loadAll(), refreshCatalog()]);
                                    pushToast('success', 'تم تحديث رسوم الشحن.');
                                  } catch (err) {
                                    pushToast('error', err instanceof Error ? err.message : 'تعذر تحديث منطقة الشحن.');
                                  }
                                }}
                                className="px-2 py-1 border border-[#E2E8F0] rounded hover:bg-[#F8FAFC]"
                              >
                                قياسي -$1
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await adminUpdateZone(employee, z, z.feeUsd, z.freeShippingThresholdUsd ?? null, !z.isActive);
                                    await Promise.all([loadAll(), refreshCatalog()]);
                                    pushToast('info', 'تم تغيير حالة منطقة الشحن.');
                                  } catch (err) {
                                    pushToast('error', err instanceof Error ? err.message : 'تعذر تحديث حالة المنطقة.');
                                  }
                                }}
                                className="px-2 py-1 border border-[#E2E8F0] rounded font-semibold text-[#5B148C] hover:bg-[#F8FAFC]"
                              >
                                {z.isActive ? 'تعطيل' : 'تفعيل'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {hasPermission(employee.roleId, 'shipping.manage') && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const c = WORLD_COUNTRIES.find((wc) => wc.code === customZoneForm.countryCode);
                          if (!c) return;
                          if (customZoneForm.estimatedDaysTextAr.trim().length < 2) {
                            pushToast('error', 'يرجى إدخال مدة التوصيل القياسي.');
                            return;
                          }
                          try {
                            await adminUpsertShippingZone(employee, {
                              nameAr: c.nameAr,
                              nameEn: c.nameEn,
                              regionGroup: 'international',
                              countryCode: c.code,
                              feeUsd: customZoneForm.feeUsd,
                              expressFeeUsd: customZoneForm.expressFeeUsd,
                              freeShippingThresholdUsd: customZoneForm.freeShippingThresholdUsd || null,
                              estimatedDaysTextAr: customZoneForm.estimatedDaysTextAr,
                              estimatedDaysTextEn: customZoneForm.estimatedDaysTextEn,
                              expressDaysTextAr: customZoneForm.expressDaysTextAr,
                              expressDaysTextEn: customZoneForm.expressDaysTextEn,
                              isActive: true,
                            });
                            await Promise.all([loadAll(), refreshCatalog()]);
                            pushToast('success', `تم حفظ تسعيرة الشحن المخصصة لدولة ${c.nameAr}.`);
                          } catch (err) {
                            pushToast('error', err instanceof Error ? err.message : 'تعذر حفظ التسعيرة.');
                          }
                        }}
                        className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <Plus className="w-4 h-4 text-[#5B148C]" />
                          <h3 className="font-display text-base font-bold">تخصيص سعر ومدة الشحن لدولة محددة</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">الدولة</label>
                            <select
                              value={customZoneForm.countryCode}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, countryCode: e.target.value })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                            >
                              {WORLD_COUNTRIES.map((wc) => (
                                <option key={wc.code} value={wc.code}>
                                  {wc.nameAr} ({wc.code})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">حد الشحن المجاني ($)</label>
                            <input
                              type="number"
                              min="0"
                              value={customZoneForm.freeShippingThresholdUsd}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, freeShippingThresholdUsd: Number(e.target.value) })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">رسوم الشحن القياسي ($)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              value={customZoneForm.feeUsd}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, feeUsd: Number(e.target.value) })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">رسوم الشحن السريع ($)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              value={customZoneForm.expressFeeUsd}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, expressFeeUsd: Number(e.target.value) })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">مدة التوصيل القياسي (AR)</label>
                            <input
                              required
                              minLength={2}
                              value={customZoneForm.estimatedDaysTextAr}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, estimatedDaysTextAr: e.target.value })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#64748B] mb-1">مدة التوصيل السريع (AR)</label>
                            <input
                              required
                              minLength={2}
                              value={customZoneForm.expressDaysTextAr}
                              onChange={(e) => setCustomZoneForm({ ...customZoneForm, expressDaysTextAr: e.target.value })}
                              className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="px-4 h-9 rounded-lg bg-[#5B148C] text-white text-xs font-semibold"
                        >
                          حفظ تسعيرة الدولة
                        </button>
                      </form>
                    )}
                  </div>

                  {hasPermission(employee.roleId, 'settings.manage') && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await adminSaveSettings(employee, { ...settingsDraft, codEnabled: false });
                          await refreshCatalog();
                          pushToast('success', 'تم حفظ إعدادات المتجر وسعر الصرف.');
                        } catch (err) {
                          pushToast('error', err instanceof Error ? err.message : 'تعذر حفظ الإعدادات.');
                        }
                      }}
                      className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 text-[#5B148C]" />
                        <h2 className="font-display text-base font-bold">إعدادات المتجر وسعر الصرف</h2>
                      </div>
                      <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#15111E]">
                            السعر العالمي الحي: <span dir="ltr" className="font-mono text-[#5B148C]">1$ = {exchangeRateMeta.rate} ₪</span>
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            يتحدث تلقائياً كل 30 دقيقة {exchangeRateMeta.updatedAt ? `· آخر تحديث: ${new Date(exchangeRateMeta.updatedAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={exchangeRateMeta.syncing}
                          onClick={async () => {
                            const rate = await refreshExchangeRate(true);
                            if (rate) {
                              setSettingsDraft((prev) => ({ ...prev, usdToIlsRate: rate }));
                              pushToast('success', `تم سحب السعر العالمي المحدث: 1$ = ${rate} ₪`);
                            } else {
                              pushToast('error', 'تعذر الاتصال بمصدر الأسعار العالمي حالياً.');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-xs font-semibold text-[#5B148C] disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${exchangeRateMeta.syncing ? 'animate-spin' : ''}`} />
                          <span>مزامنة الآن</span>
                        </button>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#64748B] mb-1">السعر الاحتياطي في القاعدة (1$ بالشيكل)</label>
                        <input
                          type="number"
                          step="0.001"
                          min="1"
                          value={settingsDraft.usdToIlsRate}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, usdToIlsRate: Number(e.target.value) })}
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#64748B] mb-1">رقم الهاتف / واتساب</label>
                        <input
                          dir="ltr"
                          value={settingsDraft.contactPhone}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value, whatsappNumber: e.target.value })}
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono text-end"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#64748B] mb-1">البريد الرسمي</label>
                        <input
                          dir="ltr"
                          value={settingsDraft.contactEmail}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })}
                          className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono text-end"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#64748B] mb-1">تعليمات التحويل البنكي / المحفظة</label>
                        <textarea
                          rows={2}
                          value={settingsDraft.bankDetailsAr || ''}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, bankDetailsAr: e.target.value })}
                          className="w-full p-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                        />
                      </div>
                      <button type="submit" className="px-5 h-10 rounded-lg bg-[#5B148C] text-white text-xs font-semibold">
                        حفظ الإعدادات
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* REPORTS TAB */}
              {tab === 'reports' && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">التقارير المالية والتشغيلية</h2>
                    <button
                      type="button"
                      onClick={handleExportOrdersCsv}
                      className="px-4 h-9 rounded-lg bg-[#5B148C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تصدير CSV عربي</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-2">
                      <p className="font-bold">ملخص الربحية بالدولار</p>
                      <div className="flex justify-between"><span>صافي إيراد الطلبات المسلمة</span><span className="font-mono tabular-nums">{formatUsd(metrics.deliveredRevenueUsd)}</span></div>
                      <div className="flex justify-between"><span>إجمالي الربح المحقق</span><span className="font-mono tabular-nums text-emerald-700 font-bold">{formatUsd(metrics.estimatedGrossProfitUsd)}</span></div>
                      <div className="flex justify-between"><span>المبالغ المستردة</span><span className="font-mono tabular-nums text-red-700">{formatUsd(metrics.refundedUsd)}</span></div>
                    </div>
                    <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-2">
                      <p className="font-bold">التوزيع حسب وجهات الشحن</p>
                      {zones.map((z) => {
                        const zoneOrders = orders.filter((o) => o.shippingAddressSnapshot.zoneId === z.id);
                        return (
                          <div key={z.id} className="flex justify-between text-xs">
                            <span>{z.nameAr}</span>
                            <span className="font-mono tabular-nums">{zoneOrders.length} طلب</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STAFF & RBAC TAB */}
              {tab === 'staff' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const res = await adminCreateStaffInvite(employee, inviteForm);
                        setCreatedInviteInfo(res);
                        setInviteForm({ email: '', fullName: '', roleId: 'order_manager' });
                        await loadAll();
                        pushToast('success', 'تم إنشاء دعوة الموظف بنجاح.');
                      } catch (err) {
                        pushToast('error', err instanceof Error ? err.message : 'تعذر إنشاء دعوة الموظف.');
                      }
                    }}
                    className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                  >
                    <h2 className="font-display text-base font-bold">دعوة موظف جديد (مغلق)</h2>
                    <input
                      required
                      value={inviteForm.fullName}
                      onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })}
                      placeholder="اسم الموظف"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      placeholder="staff@eileen.store"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-end"
                    />
                    <select
                      value={inviteForm.roleId}
                      onChange={(e) => setInviteForm({ ...inviteForm, roleId: e.target.value as Exclude<StaffRoleId, 'super_admin'> })}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    >
                      <option value="admin">مدير متجر (Admin)</option>
                      <option value="product_manager">مدير المنتجات والمخزون</option>
                      <option value="order_manager">مدير الطلبات والتوصيل</option>
                      <option value="customer_support">خدمة العملاء</option>
                      <option value="marketing_manager">مدير التسويق والعروض</option>
                    </select>
                    <button type="submit" className="w-full h-10 rounded-lg bg-[#5B148C] text-white text-xs font-semibold">
                      إصدار دعوة موظف
                    </button>
                    {createdInviteInfo && (
                      <div className="p-3 rounded-lg bg-[#F3F2F7] text-xs space-y-1 font-mono">
                        <p>معرف الدعوة: {createdInviteInfo.inviteId}</p>
                        <p>الرمز السري: {createdInviteInfo.inviteCode}</p>
                      </div>
                    )}
                  </form>

                  <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                    <h2 className="font-display text-base font-bold">طاقم العمل ({employees.length})</h2>
                    <div className="divide-y divide-[#E2E8F0] text-xs">
                      {employees.map((emp) => (
                        <div key={emp.uid} className="py-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-bold text-sm">{emp.fullName}</p>
                            <p className="text-[#64748B] font-mono">{emp.email} · {ROLE_LABELS_AR[emp.roleId]}</p>
                          </div>
                          {emp.uid !== employee.uid && emp.roleId !== 'super_admin' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await adminUpdateEmployee(
                                    employee,
                                    emp,
                                    emp.roleId,
                                    emp.status === 'active' ? 'suspended' : 'active'
                                  );
                                  await loadAll();
                                  pushToast('success', 'تم تحديث حالة الموظف.');
                                } catch (err) {
                                  pushToast('error', err instanceof Error ? err.message : 'تعذر تحديث حساب الموظف.');
                                }
                              }}
                              className="font-semibold text-[#5B148C] hover:underline"
                            >
                              {emp.status === 'active' ? 'تعطيل الحساب' : 'إعادة التفعيل'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {invitations.length > 0 && (
                      <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                        <h3 className="text-xs font-bold text-[#64748B]">الدعوات الصادرة</h3>
                        {invitations.map((inv) => (
                          <div key={inv.id} className="text-xs flex justify-between font-mono">
                            <span>{inv.email} ({inv.roleId})</span>
                            <span>{inv.status} · {inv.inviteCode}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* AUDIT LOGS TAB */}
              {tab === 'audit' && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold">سجل التدقيق غير القابل للتعديل ({auditLogs.length})</h2>
                  <div className="divide-y divide-[#E2E8F0] text-xs">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="py-3 flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#0F172A]">{log.summaryAr}</p>
                          <p className="text-[#64748B] font-mono">
                            {log.actorEmail} ({log.actorRole}) · {log.action}
                          </p>
                        </div>
                        <span className="font-mono text-[#64748B]">{log.resourceType}/{log.resourceId}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Transfer Proof Modal */}
      {previewProofOrder && previewProofOrder.paymentProofDataUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="font-bold text-sm text-[#0F172A]">
                  إثبات تحويل الطلب {previewProofOrder.orderNumber}
                </p>
                <p dir="ltr" className="text-xs font-mono text-[#64748B]">
                  {previewProofOrder.transactionHash}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProofOrder(null)}
                className="p-1.5 rounded-lg hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewProofOrder.paymentProofDataUrl.startsWith('data:image/') ? (
              <img
                src={previewProofOrder.paymentProofDataUrl}
                alt="Transfer proof"
                className="w-full max-h-[65vh] object-contain rounded-lg border border-[#E2E8F0]"
              />
            ) : (
              <div className="p-6 text-center space-y-3 bg-[#F8FAFC] rounded-lg">
                <p className="text-xs text-[#475569]">
                  {previewProofOrder.paymentProofName || 'ملف مرفق'}
                </p>
                <a
                  href={previewProofOrder.paymentProofDataUrl}
                  download={previewProofOrder.paymentProofName || 'transfer-proof'}
                  className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#5B148C] text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تنزيل الإثبات</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
