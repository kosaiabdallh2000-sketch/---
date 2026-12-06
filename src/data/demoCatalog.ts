import type {
  Brand,
  Category,
  Coupon,
  InventoryItem,
  Product,
  ProductColorOption,
  ProductVariant,
  Promotion,
  ShippingZone,
} from '../types/store';

export interface DemoProductSeed {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  shortDescAr: string;
  descriptionAr: string;
  categoryId: string;
  brandId: string;
  imageUrl: string;
  priceUsd: number;
  compareAtPriceUsd: number | null;
  costUsd: number;
  skuPrefix: string;
  featured: boolean;
  colors: ProductColorOption[];
  sizes: string[];
  baseStockPerVariant: number;
}

export const DEMO_CATEGORIES: Category[] = [
  { id: 'cat_fashion', nameAr: 'الأزياء والأحذية', nameEn: 'Fashion & Footwear', slug: 'fashion-footwear', parentId: null, sortOrder: 1, isActive: true, isDeleted: false },
  { id: 'cat_bags', nameAr: 'حقائب وإكسسوارات', nameEn: 'Bags & Accessories', slug: 'bags-accessories', parentId: null, sortOrder: 2, isActive: true, isDeleted: false },
  { id: 'cat_fragrance', nameAr: 'العطور والجمال', nameEn: 'Fragrance & Beauty', slug: 'fragrance-beauty', parentId: null, sortOrder: 3, isActive: true, isDeleted: false },
  { id: 'cat_electronics', nameAr: 'الإلكترونيات والصوتيات', nameEn: 'Electronics & Audio', slug: 'electronics-audio', parentId: null, sortOrder: 4, isActive: true, isDeleted: false },
  { id: 'cat_watches', nameAr: 'الساعات الذكية', nameEn: 'Smart Watches', slug: 'smart-watches', parentId: null, sortOrder: 5, isActive: true, isDeleted: false },
  { id: 'cat_home', nameAr: 'المنزل والضيافة', nameEn: 'Home & Living', slug: 'home-living', parentId: null, sortOrder: 6, isActive: true, isDeleted: false },
];

export const DEMO_BRANDS: Brand[] = [
  { id: 'brand_verite', nameAr: 'فيريتيه', nameEn: 'Verite', slug: 'verite', descriptionAr: 'تصاميم جلدية وأزياء فاخرة للاستخدام اليومي.', isActive: true, isDeleted: false },
  { id: 'brand_audee', nameAr: 'أودي', nameEn: 'Audee', slug: 'audee', descriptionAr: 'عطور شرقية وعنبرية مركزة.', isActive: true, isDeleted: false },
  { id: 'brand_audica', nameAr: 'أوديكا', nameEn: 'Audica', slug: 'audica', descriptionAr: 'تقنيات صوتية وساعات ذكية عالية الجودة.', isActive: true, isDeleted: false },
  { id: 'brand_baratza', nameAr: 'باراتزا هوم', nameEn: 'Baratza Home', slug: 'baratza-home', descriptionAr: 'أدوات تحضير القهوة والضيافة العصرية.', isActive: true, isDeleted: false },
];

export const DEMO_ZONES: ShippingZone[] = [
  { id: 'zone_palestine_local', nameAr: 'فلسطين (توصيل محلي سريع)', nameEn: 'Palestine (Local Express)', regionGroup: 'other', feeUsd: 5, expressFeeUsd: 12, freeShippingThresholdUsd: 90, estimatedDaysTextAr: '1–3 أيام عمل', estimatedDaysTextEn: '1–3 business days', expressDaysTextAr: '24–48 ساعة عمل', expressDaysTextEn: '1–2 business days', isActive: true },
  { id: 'zone_jordan_levant', nameAr: 'الأردن وبلاد الشام', nameEn: 'Jordan & Levant', regionGroup: 'middle_east', feeUsd: 12, expressFeeUsd: 22, freeShippingThresholdUsd: 140, estimatedDaysTextAr: '3–5 أيام عمل', estimatedDaysTextEn: '3–5 business days', expressDaysTextAr: '2–3 أيام عمل', expressDaysTextEn: '2–3 business days', isActive: true },
  { id: 'zone_gulf', nameAr: 'دول الخليج العربي', nameEn: 'GCC & Arabian Gulf', regionGroup: 'middle_east', feeUsd: 15, expressFeeUsd: 25, freeShippingThresholdUsd: 150, estimatedDaysTextAr: '3–6 أيام عمل', estimatedDaysTextEn: '3–6 business days', expressDaysTextAr: '2–4 أيام عمل', expressDaysTextEn: '2–4 business days', isActive: true },
  { id: 'zone_europe', nameAr: 'أوروبا والمملكة المتحدة', nameEn: 'Europe & United Kingdom', regionGroup: 'europe', feeUsd: 18, expressFeeUsd: 30, freeShippingThresholdUsd: 180, estimatedDaysTextAr: '5–8 أيام عمل', estimatedDaysTextEn: '5–8 business days', expressDaysTextAr: '3–4 أيام عمل', expressDaysTextEn: '3–4 business days', isActive: true },
  { id: 'zone_north_america', nameAr: 'أمريكا الشمالية وكندا', nameEn: 'North America & Canada', regionGroup: 'americas', feeUsd: 22, expressFeeUsd: 35, freeShippingThresholdUsd: 200, estimatedDaysTextAr: '6–10 أيام عمل', estimatedDaysTextEn: '6–10 business days', expressDaysTextAr: '3–5 أيام عمل', expressDaysTextEn: '3–5 business days', isActive: true },
  { id: 'zone_worldwide', nameAr: 'باقي دول العالم (شحن دولي سريع)', nameEn: 'Rest of the World (International Express)', regionGroup: 'international', feeUsd: 24, expressFeeUsd: 38, freeShippingThresholdUsd: 220, estimatedDaysTextAr: '7–12 يوم عمل', estimatedDaysTextEn: '7–12 business days', expressDaysTextAr: '4–6 أيام عمل', expressDaysTextEn: '4–6 business days', isActive: true },
];

export const DEMO_PROMOTIONS: Promotion[] = [
  {
    id: 'promo_top',
    titleAr: 'شحن وتوصيل إلى كافة أنحاء العالم 🌍',
    subtitleAr: 'استخدم كود EILEEN10 لخصم 10% أو WELCOME15 لخصم $15 على الطلبات فوق $80',
    targetUrl: '/products',
    placement: 'top_bar',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'promo_hero',
    titleAr: 'اختيارات إيلين الموسمية للذوق الرفيع',
    subtitleAr: 'تشكيلة منتقاة بعناية من الأزياء والأحذية والحقائب الجلدية والعطور والصوتيات بتسعير شفاف بالدولار وتوصيل سريع لكافة أنحاء العالم.',
    targetUrl: '/products',
    placement: 'hero',
    sortOrder: 1,
    isActive: true,
  },
];

export const DEMO_COUPONS: Coupon[] = [
  {
    id: 'EILEEN10',
    code: 'EILEEN10',
    type: 'percent',
    value: 10,
    minOrderUsd: 40,
    maxDiscountUsd: 25,
    usageLimitTotal: 500,
    usageCountTotal: 0,
    isActive: true,
    isDeleted: false,
  },
  {
    id: 'WELCOME15',
    code: 'WELCOME15',
    type: 'fixed_usd',
    value: 15,
    minOrderUsd: 80,
    maxDiscountUsd: 15,
    usageLimitTotal: 300,
    usageCountTotal: 0,
    isActive: true,
    isDeleted: false,
  },
  {
    id: 'SAVE20',
    code: 'SAVE20',
    type: 'percent',
    value: 20,
    minOrderUsd: 120,
    maxDiscountUsd: 35,
    usageLimitTotal: 200,
    usageCountTotal: 0,
    isActive: true,
    isDeleted: false,
  },
];

export const DEMO_PRODUCT_SEEDS: DemoProductSeed[] = [
  {
    id: 'prod_hoodie_oversize',
    titleAr: 'هودي قطني فاخر للجنسين — قصة مريحة',
    titleEn: 'Verite Heavyweight Fleece Hoodie',
    slug: 'verite-heavyweight-fleece-hoodie',
    shortDescAr: 'قطن عضوي سميك 420 غرام بتفصيل عملي مريح يناسب الأجواء الشتوية والربيعية.',
    descriptionAr: 'هودي قطني فاخر مصنوع من قطن ممشط عالي الكثافة ببطانة ناعمة، مع أساور متماسكة وجيب أمامي واسع. متوفر بعدة ألوان ومقاسات كاملة تناسب الجنسين مع ثبات عالٍ للون بعد الغسيل.',
    categoryId: 'cat_fashion',
    brandId: 'brand_verite',
    imageUrl: '/src/assets/images/prod_plum_hoodie_1796415953822.jpg',
    priceUsd: 54,
    compareAtPriceUsd: 68,
    costUsd: 28,
    skuPrefix: 'VER-HDY',
    featured: true,
    colors: [
      { nameAr: 'أرجواني إيلين', hex: '#5B148C' },
      { nameAr: 'أسود فحمي', hex: '#18181B' },
      { nameAr: 'رمادي حجري', hex: '#64748B' },
      { nameAr: 'رملي دافئ', hex: '#D6C7B2' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    baseStockPerVariant: 8,
  },
  {
    id: 'prod_leather_sneaker',
    titleAr: 'حذاء رياضي جلدي يومي مريح — نعل طبي',
    titleEn: 'Verite Minimalist Leather Sneakers',
    slug: 'verite-minimalist-leather-sneakers',
    shortDescAr: 'جلد طبيعي ناعم مع بطانة مريحة ونعل مرن للمشي اليومي في الجامعة والعمل.',
    descriptionAr: 'حذاء كاجوال عصري مصنوع من الجلد الطبيعي مع تفاصيل كعب بلون متباين ونعل داخلي داعم لراحة القدم طوال اليوم، مناسب للإطلالات اليومية والرسمية البسيطة.',
    categoryId: 'cat_fashion',
    brandId: 'brand_verite',
    imageUrl: '/src/assets/images/prod_minimal_sneaker_1796415954408.jpg',
    priceUsd: 78,
    compareAtPriceUsd: 95,
    costUsd: 42,
    skuPrefix: 'VER-SNK',
    featured: true,
    colors: [
      { nameAr: 'أبيض أوف وايت', hex: '#E5E7EB' },
      { nameAr: 'أسود مطفي', hex: '#1F2937' },
      { nameAr: 'بني كاكاو', hex: '#78350F' },
    ],
    sizes: ['40', '41', '42', '43', '44'],
    baseStockPerVariant: 6,
  },
  {
    id: 'prod_plum_handbag',
    titleAr: 'حقيبة يد جلدية فاخرة — فيريتيه',
    titleEn: 'Structured Plum Leather Tote',
    slug: 'structured-plum-leather-tote',
    shortDescAr: 'حقيبة جلد طبيعي بتصميم معماري وإبزيم نحاسي مطفي مناسبة للعمل والمناسبات.',
    descriptionAr: 'حقيبة يد نسائية مصنوعة من الجلد المحبب الفاخر، مزودة ببطانة داخلية متينة وجيوب تنظيمية وسحاب علوي محكم مع حزام كتف قابل للتعديل.',
    categoryId: 'cat_bags',
    brandId: 'brand_verite',
    imageUrl: '/src/assets/images/prod_luxury_handbag_1796414506817.jpg',
    priceUsd: 89,
    compareAtPriceUsd: 112,
    costUsd: 52,
    skuPrefix: 'VER-BAG',
    featured: true,
    colors: [
      { nameAr: 'أرجواني داكن', hex: '#5B148C' },
      { nameAr: 'أسود كلاسيكي', hex: '#15111E' },
      { nameAr: 'جملي دافئ', hex: '#A16207' },
    ],
    sizes: ['وسط', 'كبير'],
    baseStockPerVariant: 7,
  },
  {
    id: 'prod_amber_perfume',
    titleAr: 'عطر أودي عنبر أوبسيديان — أو دو بارفان',
    titleEn: 'Audee Ambre Obsidienne EDP',
    slug: 'audee-ambre-obsidienne-100ml',
    shortDescAr: 'خلاصة عنبر دافئة مع نفحات خشب الأرز والفانيليا المدخنة بثبات طويل.',
    descriptionAr: 'عطر أو دو بارفان مركز بتركيز 22%، يفتتح بنفحات الهيل والفلفل الوردي ويستقر على قاعدة غنية من العنبر الذهبي وخشب الصندل والمسك الأبيض.',
    categoryId: 'cat_fragrance',
    brandId: 'brand_audee',
    imageUrl: '/src/assets/images/prod_amber_perfume_1796414507264.jpg',
    priceUsd: 64,
    compareAtPriceUsd: 78,
    costUsd: 34,
    skuPrefix: 'AUD-PRF',
    featured: true,
    colors: [
      { nameAr: 'عنبر ذهبي', hex: '#B45309' },
      { nameAr: 'عود ومسك ليلي', hex: '#312E81' },
    ],
    sizes: ['50 مل', '100 مل'],
    baseStockPerVariant: 10,
  },
  {
    id: 'prod_wireless_headphones',
    titleAr: 'سماعة رأس لاسلكية عازلة للضوضاء ANC',
    titleEn: 'Audica Studio Wireless ANC Headphones',
    slug: 'audica-studio-anc-headphones',
    shortDescAr: 'عزل ضوضاء هجين وبطارية تدوم 42 ساعة مع وسائد جلدية ناعمة مريحة.',
    descriptionAr: 'سماعة رأس لاسلكية احترافية بتقنية إلغاء الضوضاء النشط ANC، تدعم البلوتوث 5.3 والشحن السريع USB-C مع ميكروفونات نقية للمكالمات والعمل عن بُعد.',
    categoryId: 'cat_electronics',
    brandId: 'brand_audica',
    imageUrl: '/src/assets/images/prod_wireless_headphones_1796414507101.jpg',
    priceUsd: 129,
    compareAtPriceUsd: 155,
    costUsd: 78,
    skuPrefix: 'ADC-HDP',
    featured: true,
    colors: [
      { nameAr: 'رملي وألمنيوم', hex: '#D6C7B2' },
      { nameAr: 'فحمي مطفي', hex: '#1F2937' },
      { nameAr: 'أرجواني ملكي', hex: '#5B148C' },
    ],
    sizes: ['الإصدار القياسي', 'إصدار برو + حقيبة'],
    baseStockPerVariant: 6,
  },
  {
    id: 'prod_smart_watch',
    titleAr: 'ساعة ذكية تيتانيوم رياضية وكلاسيكية',
    titleEn: 'Audica Titanium Pro Smartwatch',
    slug: 'audica-titanium-pro-smartwatch',
    shortDescAr: 'هيكل تيتانيوم خفيف الوزن مع تتبع الصحة واللياقة ومقاومة ماء 5ATM.',
    descriptionAr: 'ساعة ذكية بشاشة AMOLED ساطعة وإطار تيتانيوم مقاوم للخدش، تدعم إشعارات اللغة العربية الكاملة، قياس نبض القلب، ومراقبة النوم مع بطارية تصل إلى 10 أيام.',
    categoryId: 'cat_watches',
    brandId: 'brand_audica',
    imageUrl: '/src/assets/images/prod_smart_watch_1796414507739.jpg',
    priceUsd: 149,
    compareAtPriceUsd: 179,
    costUsd: 92,
    skuPrefix: 'ADC-WTC',
    featured: true,
    colors: [
      { nameAr: 'تيتانيوم فحمي', hex: '#334155' },
      { nameAr: 'فضي معدني', hex: '#94A3B8' },
      { nameAr: 'برتقالي رياضي', hex: '#EA580C' },
    ],
    sizes: ['41 مم', '45 مم'],
    baseStockPerVariant: 5,
  },
  {
    id: 'prod_pour_over_kettle',
    titleAr: 'إبريق قهوة كهربائي بعنق دقيق + كوب خزفي',
    titleEn: 'Baratza Matte Pour-Over Kettle Set',
    slug: 'baratza-matte-pour-over-kettle',
    shortDescAr: 'تحكم دقيق بدرجة الحرارة للقهوة المختصة والشاي مع تصميم فولاذي مطفي.',
    descriptionAr: 'إبريق تحضير القهوة المختصة مع عنق صب منحني للتحكم بتدفق الماء، وكوب خزفي مصنوع يدوياً وإيقاف تشغيل تلقائي آمن.',
    categoryId: 'cat_home',
    brandId: 'brand_baratza',
    imageUrl: '/src/assets/images/prod_espresso_kettle_1796414507210.jpg',
    priceUsd: 74,
    compareAtPriceUsd: 90,
    costUsd: 43,
    skuPrefix: 'BRZ-KTL',
    featured: false,
    colors: [
      { nameAr: 'أسود مطفي', hex: '#18181B' },
      { nameAr: 'أبيض خزفي', hex: '#E4E4E7' },
    ],
    sizes: ['0.6 لتر', '0.9 لتر'],
    baseStockPerVariant: 8,
  },
  {
    id: 'prod_signature_bundle',
    titleAr: 'مجموعة إيلين الكاملة للهدايا والمناسبات',
    titleEn: 'Eileen Signature Curated Gift Set',
    slug: 'eileen-signature-curated-gift-set',
    shortDescAr: 'توليفة مختارة تجمع الأناقة اليومية والعناية الشخصية في تغليف هدايا راقٍ.',
    descriptionAr: 'باقة إيلين المميزة لهدايا المناسبات، تضم إكسسواراً جلدياً عملياً وعطراً مصغراً وكوباً سيراميكياً أنيقاً مع بطاقة إهداء مخصصة.',
    categoryId: 'cat_bags',
    brandId: 'brand_verite',
    imageUrl: '/src/assets/images/hero_eileen_showcase_1796414505759.jpg',
    priceUsd: 115,
    compareAtPriceUsd: 140,
    costUsd: 68,
    skuPrefix: 'EIL-SET',
    featured: false,
    colors: [
      { nameAr: 'تغليف أرجواني', hex: '#5B148C' },
      { nameAr: 'تغليف ذهبي', hex: '#CA8A04' },
    ],
    sizes: ['S (كلاسيك)', 'M (فاخر)', 'L (عائلي)'],
    baseStockPerVariant: 6,
  },
];

export interface ExpandedSeedBundle {
  products: Product[];
  variants: ProductVariant[];
  inventory: InventoryItem[];
  costs: Array<{ variantId: string; productId: string; unitCostUsd: number }>;
}

export function buildExpandedDemoCatalog(): ExpandedSeedBundle {
  const products: Product[] = [];
  const variants: ProductVariant[] = [];
  const inventory: InventoryItem[] = [];
  const costs: Array<{ variantId: string; productId: string; unitCostUsd: number }> = [];

  for (const seed of DEMO_PRODUCT_SEEDS) {
    let totalStock = 0;
    let vIdx = 0;

    for (let cIdx = 0; cIdx < seed.colors.length; cIdx++) {
      const color = seed.colors[cIdx];
      for (let sIdx = 0; sIdx < seed.sizes.length; sIdx++) {
        const sizeLabel = seed.sizes[sIdx];
        vIdx += 1;
        // Keep a deterministic default variant id for compatibility on legacy products if needed
        const varId = `var_${seed.id}_c${cIdx + 1}_s${sIdx + 1}`;
        const sku = `${seed.skuPrefix}-${cIdx + 1}${sIdx + 1}`;
        // Slight realistic price step on larger capacity / pro editions
        const priceBump = sIdx > 0 && (seed.id === 'prod_amber_perfume' || seed.id === 'prod_wireless_headphones' || seed.id === 'prod_signature_bundle') ? sIdx * 10 : 0;
        const unitPrice = seed.priceUsd + priceBump;
        const comparePrice = seed.compareAtPriceUsd ? seed.compareAtPriceUsd + priceBump : null;
        const stock = seed.baseStockPerVariant + ((cIdx + sIdx) % 3);
        totalStock += stock;

        variants.push({
          id: varId,
          productId: seed.id,
          sku,
          titleAr: `${color.nameAr} · ${sizeLabel}`,
          colorNameAr: color.nameAr,
          colorHex: color.hex,
          sizeLabel,
          priceUsd: unitPrice,
          compareAtPriceUsd: comparePrice,
          imageUrl: seed.imageUrl,
          isActive: true,
        });

        inventory.push({
          variantId: varId,
          productId: seed.id,
          sku,
          qtyOnHand: stock,
          lowStockThreshold: 4,
        });

        costs.push({
          variantId: varId,
          productId: seed.id,
          unitCostUsd: seed.costUsd + Math.round(priceBump * 0.5),
        });
      }
    }

    products.push({
      id: seed.id,
      titleAr: seed.titleAr,
      titleEn: seed.titleEn,
      slug: seed.slug,
      shortDescAr: seed.shortDescAr,
      descriptionAr: seed.descriptionAr,
      categoryId: seed.categoryId,
      brandId: seed.brandId,
      images: [{ url: seed.imageUrl, altAr: seed.titleAr, sortOrder: 0 }],
      colors: seed.colors,
      sizes: seed.sizes,
      minPriceUsd: seed.priceUsd,
      compareAtPriceUsd: seed.compareAtPriceUsd,
      inStock: totalStock > 0,
      totalStock,
      ratingAvg: 4.8,
      ratingCount: 12,
      salesCount: 0,
      featured: seed.featured,
      status: 'active',
    });
  }

  return { products, variants, inventory, costs };
}
