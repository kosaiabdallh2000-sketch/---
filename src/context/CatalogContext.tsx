import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  buildExpandedDemoCatalog,
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_PROMOTIONS,
  DEMO_ZONES,
} from '../data/demoCatalog';
import {
  fetchActiveBrands,
  fetchActiveCategories,
  fetchActiveProducts,
  fetchActivePromotions,
  fetchActiveShippingZones,
  fetchActiveVariants,
  fetchInventoryList,
  fetchStoreSettings,
} from '../services/storefrontService';
import { useAuth } from './AuthContext';
import type {
  Brand,
  Category,
  InventoryItem,
  Product,
  ProductVariant,
  Promotion,
  ShippingZone,
  StoreSettings,
} from '../types/store';

import { DEFAULT_USD_FX_RATES } from '../lib/worldCountries';

export interface ExchangeRateMeta {
  rate: number;
  rates: Record<string, number>;
  updatedAt: string | null;
  source: string;
  live: boolean;
  syncing: boolean;
}

interface CatalogContextValue {
  settings: StoreSettings;
  exchangeRateMeta: ExchangeRateMeta;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  variants: ProductVariant[];
  inventoryByVariant: Record<string, InventoryItem>;
  zones: ShippingZone[];
  firestoreZones: ShippingZone[];
  promotions: Promotion[];
  loading: boolean;
  error: string | null;
  isCatalogEmpty: boolean;
  isUsingDemoCatalog: boolean;
  refreshCatalog: () => Promise<void>;
  refreshExchangeRate: (force?: boolean) => Promise<number | null>;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeNameAr: 'متجر إيلين',
  storeNameEn: 'Eileen Store',
  contactPhone: '+30 694 695 3109',
  whatsappNumber: '+30 694 695 3109',
  contactEmail: 'alinsh@alinsh.net',
  baseCurrency: 'USD',
  usdToIlsRate: 3.7,
  codEnabled: false,
  bankTransferEnabled: true,
  bankDetailsAr: 'يرجى التواصل عبر الهاتف أو البريد لإتمام التحويل وتزويدنا برقم المرجع.',
  maxGuestCodUsd: 400,
};

const FX_REFRESH_INTERVAL_MS = 30 * 60 * 1000;
const LEGACY_LOCAL_ZONE_RE = /الضفة|القدس|Jerusalem|West Bank|بيت لحم|رام الله|الخليل|جنين|طولكرم|نابلس|أريحا/i;
const LEGACY_LOCAL_ZONE_ID_RE = /^zone_(wb_|jerusalem|jenin)/i;

function sanitizeStorefrontZones(fetchedZones: ShippingZone[]): ShippingZone[] {
  const intlZones = fetchedZones.filter(
    (z) =>
      !LEGACY_LOCAL_ZONE_ID_RE.test(z.id) &&
      !LEGACY_LOCAL_ZONE_RE.test(z.nameAr) &&
      !LEGACY_LOCAL_ZONE_RE.test(z.nameEn)
  );
  return intlZones.length > 0 ? intlZones : DEMO_ZONES;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const { authReady, employee } = useAuth();
  const [baseSettings, setBaseSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [liveFx, setLiveFx] = useState<ExchangeRateMeta>({
    rate: DEFAULT_SETTINGS.usdToIlsRate,
    rates: { ...DEFAULT_USD_FX_RATES },
    updatedAt: null,
    source: 'default',
    live: false,
    syncing: false,
  });
  const lastFxFetchMsRef = useRef<number>(0);

  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [brands, setBrands] = useState<Brand[]>(DEMO_BRANDS);
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [inventoryByVariant, setInventoryByVariant] = useState<Record<string, InventoryItem>>({});
  const [zones, setZones] = useState<ShippingZone[]>(DEMO_ZONES);
  const [firestoreZones, setFirestoreZones] = useState<ShippingZone[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>(DEMO_PROMOTIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingDemoCatalog, setIsUsingDemoCatalog] = useState(false);

  const refreshExchangeRate = useCallback(async (force = false): Promise<number | null> => {
    setLiveFx((prev) => ({ ...prev, syncing: true }));
    try {
      const url = force ? '/api/exchange-rate?force=1' : '/api/exchange-rate';
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        setLiveFx((prev) => ({ ...prev, syncing: false }));
        return null;
      }
      const data = (await res.json()) as {
        rate?: number;
        rates?: Record<string, number>;
        updatedAt?: string;
        source?: string;
        live?: boolean;
      };
      if (typeof data.rate === 'number' && data.rate >= 2 && data.rate <= 6) {
        lastFxFetchMsRef.current = Date.now();
        setLiveFx({
          rate: data.rate,
          rates:
            data.rates && typeof data.rates === 'object'
              ? { ...DEFAULT_USD_FX_RATES, ...data.rates, ILS: data.rate }
              : { ...DEFAULT_USD_FX_RATES, ILS: data.rate },
          updatedAt: data.updatedAt || new Date().toISOString(),
          source: data.source || 'global',
          live: Boolean(data.live),
          syncing: false,
        });
        return data.rate;
      }
    } catch {
      // Keep previous fallback rate cleanly if network is momentarily offline
    }
    setLiveFx((prev) => ({ ...prev, syncing: false }));
    return null;
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, cats, brs, prods, vars, invs, zns, promos] = await Promise.all([
        fetchStoreSettings(),
        fetchActiveCategories(),
        fetchActiveBrands(),
        fetchActiveProducts(),
        fetchActiveVariants(),
        fetchInventoryList(),
        fetchActiveShippingZones(),
        fetchActivePromotions(),
      ]);

      if (s) setBaseSettings(s);
      setFirestoreZones(zns);

      if (prods.length === 0) {
        const demo = buildExpandedDemoCatalog();
        setCategories(cats.length > 0 ? cats : DEMO_CATEGORIES);
        setBrands(brs.length > 0 ? brs : DEMO_BRANDS);
        setProducts(demo.products);
        setVariants(demo.variants);
        const demoInvMap: Record<string, InventoryItem> = {};
        for (const i of demo.inventory) demoInvMap[i.variantId] = i;
        setInventoryByVariant(demoInvMap);
        setZones(zns.length > 0 ? sanitizeStorefrontZones(zns) : DEMO_ZONES);
        setPromotions(promos.length > 0 ? promos : DEMO_PROMOTIONS);
        setIsUsingDemoCatalog(true);
      } else {
        setCategories(cats.length > 0 ? cats : DEMO_CATEGORIES);
        setBrands(brs.length > 0 ? brs : DEMO_BRANDS);
        setProducts(prods);
        setVariants(vars);
        const map: Record<string, InventoryItem> = {};
        for (const i of invs) map[i.variantId] = i;
        setInventoryByVariant(map);
        setZones(zns.length > 0 ? sanitizeStorefrontZones(zns) : DEMO_ZONES);
        setPromotions(promos.length > 0 ? promos : DEMO_PROMOTIONS);
        setIsUsingDemoCatalog(false);
      }
    } catch (err) {
      const demo = buildExpandedDemoCatalog();
      setCategories(DEMO_CATEGORIES);
      setBrands(DEMO_BRANDS);
      setProducts(demo.products);
      setVariants(demo.variants);
      const demoInvMap: Record<string, InventoryItem> = {};
      for (const i of demo.inventory) demoInvMap[i.variantId] = i;
      setInventoryByVariant(demoInvMap);
      setZones(DEMO_ZONES);
      setFirestoreZones([]);
      setPromotions(DEMO_PROMOTIONS);
      setIsUsingDemoCatalog(true);
      setError(err instanceof Error ? err.message : 'تعذر تحميل بيانات المتجر.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady) {
      refreshCatalog();
    }
  }, [authReady, employee?.uid, refreshCatalog]);

  // Fetch global USD->ILS & visitor currency rates immediately and periodically every 30 minutes
  useEffect(() => {
    refreshExchangeRate(false);

    const timer = window.setInterval(() => {
      refreshExchangeRate(false);
    }, FX_REFRESH_INTERVAL_MS);

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastFxFetchMsRef.current >= FX_REFRESH_INTERVAL_MS
      ) {
        refreshExchangeRate(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshExchangeRate]);

  const settings = useMemo<StoreSettings>(() => {
    if (liveFx.live && liveFx.rate >= 2 && liveFx.rate <= 6) {
      return { ...baseSettings, usdToIlsRate: liveFx.rate };
    }
    return baseSettings;
  }, [baseSettings, liveFx.live, liveFx.rate]);

  return (
    <CatalogContext.Provider
      value={{
        settings,
        exchangeRateMeta: liveFx,
        categories,
        brands,
        products,
        variants,
        inventoryByVariant,
        zones,
        firestoreZones,
        promotions,
        loading,
        error,
        isCatalogEmpty: !loading && products.length === 0,
        isUsingDemoCatalog,
        refreshCatalog,
        refreshExchangeRate,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
