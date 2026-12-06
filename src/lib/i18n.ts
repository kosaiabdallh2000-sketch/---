import type {
  Brand,
  Category,
  OrderStatus,
  Product,
  ProductVariant,
  ShippingZone,
} from '../types/store';
import type { SupportedLang } from './geoLocale';

export interface StoreTranslations {
  brandName: string;
  pageTitle: string;
  countryBoxLabel: string;
  countryDetecting: string;
  countryUnknown: string;
  languageLabel: string;
  manualMode: string;
  resetAutoLang: string;
  nav: {
    home: string;
    products: string;
    categories: string;
    trackOrder: string;
    contact: string;
    wishlist: string;
    account: string;
    login: string;
    admin: string;
    cart: string;
    menu: string;
  };
  search: {
    placeholder: string;
    ariaLabel: string;
    clear: string;
    noResultsPrefix: string;
    noResultsHint: string;
    browseAll: string;
    suggested: string;
    viewAllResultsPrefix: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    browseProducts: string;
    trackYourOrder: string;
    trustDeliveryTitle: string;
    trustDeliveryDesc: string;
    trustCodTitle: string;
    trustCodDesc: string;
    trustSafeTitle: string;
    trustSafeDesc: string;
    trustReturnsTitle: string;
    trustReturnsDesc: string;
    featuredTitle: string;
    featuredPriceNote: string;
    allTab: string;
    emptyAdminTitle: string;
    emptyUserTitle: string;
    emptyAdminDesc: string;
    emptyUserDesc: string;
    emptyAdminCta: string;
    emptyUserCta: string;
    emptyCatTitle: string;
    emptyCatDesc: string;
    viewAllProducts: string;
    promiseTitle: string;
    promiseDesc: string;
    contactUs: string;
    promoBanner: string;
  };
  product: {
    inStock: string;
    outOfStock: string;
    addToCart: string;
    buyNow: string;
    addedToast: string;
    unavailableToast: string;
    wishlistAdded: string;
    wishlistRemoved: string;
    breadcrumbProducts: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backToProducts: string;
    deliveryTitle: string;
    deliverySelectLabel: string;
    deliveryCostLabel: string;
    freeShipping: string;
    deliveryPolicyLabel: string;
    freeAbove: string;
    codOrBank: string;
    shippingNotice: string;
    colorsAvailable: string;
    sizesAvailable: string;
    quantity: string;
    inStockCount: string;
    couponSectionTitle: string;
    removeCode: string;
    couponPlaceholder: string;
    apply: string;
    availableCodes: string;
    itemsSubtotal: string;
    codeDiscount: string;
    shippingLabel: string;
    estimatedTotal: string;
    reviewsTitle: string;
    noReviews: string;
    addReviewTitle: string;
    ratingLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    publishReview: string;
    publishing: string;
    reviewsRatingWord: string;
  };
  productsPage: {
    title: string;
    showingCount: string;
    searchPlaceholder: string;
    allCategories: string;
    allBrands: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    inStockOnly: string;
    filtersApplied: string;
    clearAll: string;
    noMatchTitle: string;
    noMatchDesc: string;
    resetFilters: string;
  };
  categoriesPage: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    backHome: string;
    productUnit: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    browseProducts: string;
    subtotal: string;
    ilsEstimate: string;
    viewCart: string;
    checkout: string;
    orderSummary: string;
    zonePreviewLabel: string;
    estimatedShipping: string;
    estimatedTotal: string;
    continueCheckout: string;
    remove: string;
  };
  checkout: {
    title: string;
    loggedInAs: string;
    guestSubtitle: string;
    quickGoogle: string;
    loginOrRegister: string;
    savedAddresses: string;
    recipientSection: string;
    fullName: string;
    phone: string;
    dialCodeLabel: string;
    phoneHint: string;
    email: string;
    countryLabel: string;
    countrySearchPlaceholder: string;
    arabGulfGroup: string;
    restWorldGroup: string;
    zone: string;
    shippingSpeedLabel: string;
    standardShipping: string;
    expressShipping: string;
    city: string;
    cityOtherOption: string;
    cityCustomPlaceholder: string;
    area: string;
    landmark: string;
    paymentTitle: string;
    cryptoPay: string;
    cryptoDesc: string;
    cryptoSelectWallet: string;
    copyAddress: string;
    copiedAddress: string;
    scanQrHint: string;
    txHashLabel: string;
    txHashPlaceholder: string;
    proofUploadLabel: string;
    proofUploadBtn: string;
    proofAttached: string;
    proofRemove: string;
    verificationNotice: string;
    bankTransfer: string;
    bankDesc: string;
    bankRefLabel: string;
    couponCode: string;
    subtotal: string;
    discount: string;
    shipping: string;
    grandTotal: string;
    ilsGuide: string;
    localGuide: string;
    confirmOrder: string;
    submittingOrder: string;
    atomicNotice: string;
    emptyCartTitle: string;
    emptyCartDesc: string;
  };
  track: {
    title: string;
    subtitle: string;
    codeLabel: string;
    phoneLast4Label: string;
    submit: string;
    checking: string;
    notFound: string;
    orderNumber: string;
    currentStatus: string;
    deliveryZone: string;
    itemCount: string;
    total: string;
    confirmedTitle: string;
    trackingCodeLabel: string;
    continueShopping: string;
    noSummary: string;
    goTrack: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    googleBtn: string;
    googleBusy: string;
    orEmail: string;
    email: string;
    password: string;
    forgotPassword: string;
    loginBtn: string;
    loggingIn: string;
    noAccount: string;
    createAccount: string;
    guestCheckout: string;
    alreadySignedIn: string;
    welcomeWord: string;
    openAdmin: string;
    goAccount: string;
    switchGoogle: string;
    registerTitle: string;
    registerSubtitle: string;
    registerGoogle: string;
    orCreateEmail: string;
    fullName: string;
    minPassHint: string;
    registerBtn: string;
    creatingAccount: string;
    haveAccount: string;
    forgotTitle: string;
    forgotSubtitle: string;
    sendReset: string;
    sending: string;
    backToLogin: string;
  };
  account: {
    signInTitle: string;
    signInDesc: string;
    logout: string;
    verifiedEmail: string;
    sendVerification: string;
    ordersTab: string;
    addressesTab: string;
    profileTab: string;
    loadingOrders: string;
    noOrdersTitle: string;
    noOrdersDesc: string;
    browseStore: string;
    cancelOrder: string;
    total: string;
    noAddresses: string;
    addAddressTitle: string;
    saveAddress: string;
    editProfileTitle: string;
    saveChanges: string;
    saving: string;
  };
  wishlist: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    explore: string;
  };
  info: {
    contactTitle: string;
    contactSubtitle: string;
    phoneTitle: string;
    whatsappAction: string;
    emailTitle: string;
    emailAction: string;
    aboutTitle: string;
    privacyTitle: string;
    termsTitle: string;
    returnsTitle: string;
    shippingTitle: string;
    shippingFaqTitle: string;
    shippingFaqParagraph: string;
    aboutFallback: string;
    privacyFallback: string;
    termsFallback: string;
    returnsFallback: string;
  };
  footer: {
    tagline: string;
    worldwideBadge: string;
    shopCol: string;
    policiesCol: string;
    contactCol: string;
    allProducts: string;
    categories: string;
    trackOrder: string;
    wishlist: string;
    about: string;
    shipping: string;
    returns: string;
    privacy: string;
    terms: string;
    rights: string;
    currencyNote: string;
  };
  offline: {
    banner: string;
  };
  orderStatuses: Record<OrderStatus, string>;
}

const AR_DICT: StoreTranslations = {
  brandName: 'متجر إيلين',
  pageTitle: 'متجر إيلين | Eileen Store',
  countryBoxLabel: 'دولتك الحالية',
  countryDetecting: 'جاري تحديد الدولة...',
  countryUnknown: 'غير محدد',
  languageLabel: 'اللغة',
  manualMode: 'يدوي',
  resetAutoLang: 'تلقائي',
  nav: {
    home: 'الرئيسية',
    products: 'المنتجات',
    categories: 'التصنيفات',
    trackOrder: 'تتبع الطلب',
    contact: 'تواصل معنا',
    wishlist: 'المفضلة',
    account: 'حسابي',
    login: 'دخول',
    admin: 'لوحة الإدارة',
    cart: 'السلة',
    menu: 'القائمة',
  },
  search: {
    placeholder: 'ابحث عن منتج...',
    ariaLabel: 'ابحث عن منتج',
    clear: 'مسح البحث',
    noResultsPrefix: 'لا توجد منتجات مطابقة لـ',
    noResultsHint: 'جرّب كلمة أخرى مثل: هودي، حذاء، حقيبة، عطر، سماعة، أو ساعة.',
    browseAll: 'تصفح كل المنتجات',
    suggested: 'نتائج مقترحة',
    viewAllResultsPrefix: 'عرض جميع النتائج لـ',
  },
  home: {
    heroKicker: 'شحن دولي سريع · التوصيل لكافة أنحاء العالم 🌍',
    heroTitle: 'اختيارات إيلين الموسمية للذوق الرفيع',
    heroSubtitle:
      'تسوق تشكيلة مختارة من الحقائب، العطور، الصوتيات، ومستلزمات المنزل بتسعير شفاف بالدولار وتوصيل سريع ومضمون لكافة أنحاء العالم.',
    browseProducts: 'تصفح المنتجات',
    trackYourOrder: 'تتبع طلبك',
    trustDeliveryTitle: 'التوصيل لكافة أنحاء العالم',
    trustDeliveryDesc: 'شحن سريع وموثوق لجميع الدول والوجهات',
    trustCodTitle: 'دفع بالعملات الرقمية والتحويل',
    trustCodDesc: 'تحويل آمن بالكريبتو (BTC · USDT · BNB) أو تحويل بنكي',
    trustSafeTitle: 'شراء آمن كضيف أو مسجل',
    trustSafeDesc: 'دخول سريع عبر Google أو البريد',
    trustReturnsTitle: 'سياسة استبدال واضحة',
    trustReturnsDesc: 'خلال 7 أيام من تاريخ الاستلام',
    featuredTitle: 'التشكيلة المختارة',
    featuredPriceNote: 'الأسعار بالدولار الأمريكي',
    allTab: 'الكل',
    emptyAdminTitle: 'لم يتم تفعيل كتالوج المتجر بعد',
    emptyUserTitle: 'تشكيلتنا قيد التجهيز حالياً',
    emptyAdminDesc: 'يمكنك تهيئة الكتالوج الحقيقي ومناطق الشحن العالمية مباشرة من لوحة الإدارة.',
    emptyUserDesc: 'نعمل على تجهيز المنتجات للعرض قريباً. يمكنك تسجيل الدخول لمتابعة حسابك.',
    emptyAdminCta: 'تهيئة الكتالوج من لوحة الإدارة',
    emptyUserCta: 'تسجيل الدخول',
    emptyCatTitle: 'لا توجد منتجات في هذا التصنيف حالياً',
    emptyCatDesc: 'يمكنك تصفح كافة المنتجات أو اختيار تصنيف آخر.',
    viewAllProducts: 'عرض كافة المنتجات',
    promiseTitle: 'تجربة تسوق عالمية واضحة وموثوقة',
    promiseDesc:
      'نحفظ لك لقطة كاملة من تفاصيل طلبك وسعره وقت الشراء، مع شحن موثوق لكافة أنحاء العالم وإمكانية متابعة حالة التجهيز والتوصيل خطوة بخطوة.',
    contactUs: 'تواصل معنا',
    promoBanner: 'شحن وتوصيل إلى كافة أنحاء العالم 🌍',
  },
  product: {
    inStock: 'متوفر',
    outOfStock: 'نفذت الكمية',
    addToCart: 'أضف للسلة',
    buyNow: 'اشترِ الآن',
    addedToast: 'تمت إضافة المنتج إلى السلة.',
    unavailableToast: 'الكمية غير متوفرة حالياً.',
    wishlistAdded: 'أُضيف للمفضلة.',
    wishlistRemoved: 'أُزيل من المفضلة.',
    breadcrumbProducts: 'المنتجات',
    notFoundTitle: 'المنتج غير موجود',
    notFoundDesc: 'ربما تم أرشفة هذا المنتج أو تغيير رابطه.',
    backToProducts: 'العودة للمنتجات',
    deliveryTitle: 'التوصيل لكافة أنحاء العالم',
    deliverySelectLabel: 'اختر وجهتك لحساب تكلفة ومدة الشحن:',
    deliveryCostLabel: 'تكلفة الشحن لهذا الطلب:',
    freeShipping: 'شحن مجاني',
    deliveryPolicyLabel: 'الشحن المجاني ووسائل الدفع:',
    freeAbove: 'مجاني فوق',
    codOrBank: 'العملات الرقمية (Crypto) أو تحويل بنكي',
    shippingNotice:
      'نوفر خدمة التوصيل السريع إلى كافة أنحاء العالم، مع عرض تفاصيل وتكلفة الشحن بوضوح قبل تأكيد الطلب.',
    colorsAvailable: 'الألوان المتاحة',
    sizesAvailable: 'المقاسات / الخيارات',
    quantity: 'الكمية:',
    inStockCount: 'متوفر في المخزون',
    couponSectionTitle: 'كود الخصم وحساب السعر النهائي',
    removeCode: 'إزالة الكود',
    couponPlaceholder: 'أدخل الكود مثال: EILEEN10',
    apply: 'تطبيق',
    availableCodes: 'أكواد متاحة:',
    itemsSubtotal: 'قيمة القطع',
    codeDiscount: 'خصم الكود',
    shippingLabel: 'التوصيل',
    estimatedTotal: 'الإجمالي التقديري مع التوصيل',
    reviewsTitle: 'تقييمات العملاء',
    noReviews: 'لا توجد تقييمات مكتوبة بعد. كن أول من يشارك تجربته مع هذا المنتج.',
    addReviewTitle: 'أضف تقييمك',
    ratingLabel: 'التقييم (من 5)',
    commentLabel: 'تعليقك',
    commentPlaceholder: 'شارك رأيك بجودة المنتج والتغليف...',
    publishReview: 'نشر التقييم',
    publishing: 'جاري النشر...',
    reviewsRatingWord: 'تقييم',
  },
  productsPage: {
    title: 'متجر المنتجات',
    showingCount: 'عرض',
    searchPlaceholder: 'ابحث بالاسم أو المواصفة...',
    allCategories: 'كل التصنيفات',
    allBrands: 'كل العلامات',
    sortFeatured: 'الأكثر تميزاً',
    sortPriceAsc: 'السعر: من الأقل',
    sortPriceDesc: 'السعر: من الأعلى',
    sortRating: 'الأعلى تقييماً',
    inStockOnly: 'المتوفر فقط',
    filtersApplied: 'تم تطبيق عوامل التصفية',
    clearAll: 'مسح الكل',
    noMatchTitle: 'لا توجد نتائج مطابقة لبحثك',
    noMatchDesc: 'جرّب تغيير كلمات البحث أو إزالة بعض الفلاتر لعرض جميع المنتجات المتوفرة.',
    resetFilters: 'إعادة ضبط البحث والفلاتر',
  },
  categoriesPage: {
    title: 'تصنيفات المتجر',
    subtitle: 'اختر القسم المناسب لتصفح المنتجات المتاحة.',
    emptyTitle: 'لا توجد تصنيفات مضافة بعد',
    emptyDesc: 'سيظهر هيكل الأقسام فور توفر المنتجات في المتجر.',
    backHome: 'العودة للرئيسية',
    productUnit: 'منتج',
  },
  cart: {
    title: 'سلة المشتريات',
    emptyTitle: 'سلة المشتريات فارغة',
    emptyDesc: 'أضف منتجاتك المفضلة للبدء بإتمام الطلب.',
    browseProducts: 'تصفح المنتجات',
    subtotal: 'المجموع الفرعي',
    ilsEstimate: 'المعادل الاسترشادي بعملتك',
    viewCart: 'عرض السلة',
    checkout: 'إتمام الطلب',
    orderSummary: 'ملخص الطلب',
    zonePreviewLabel: 'تقدير رسوم الشحن (كافة أنحاء العالم)',
    estimatedShipping: 'الشحن التقديري',
    estimatedTotal: 'الإجمالي التقديري',
    continueCheckout: 'متابعة لإتمام الطلب',
    remove: 'إزالة',
  },
  checkout: {
    title: 'إتمام الطلب',
    loggedInAs: 'مسجل باسم',
    guestSubtitle: 'متابعة كضيف بدون إنشاء حساب — أو يمكنك تسجيل الدخول لحفظ طلباتك',
    quickGoogle: 'دخول سريع عبر Google',
    loginOrRegister: 'تسجيل الدخول / حساب جديد',
    savedAddresses: 'عناويني المحفوظة',
    recipientSection: 'بيانات المستلم وعنوان التوصيل العالمي',
    fullName: 'الاسم الكامل *',
    phone: 'رقم الهاتف / واتساب *',
    dialCodeLabel: 'مفتاح الدولة',
    phoneHint: 'أدخل رقم الهاتف بصيغة دولية مع مفتاح الدولة (مثال: +966501234567 أو +970599123456).',
    email: 'البريد الإلكتروني (لإشعارات الطلب)',
    countryLabel: 'دولة الوجهة *',
    countrySearchPlaceholder: 'ابحث عن الدولة بالاسم أو الرمز...',
    arabGulfGroup: 'الدول العربية والخليج العربي',
    restWorldGroup: 'باقي دول العالم',
    zone: 'دولة الوجهة / منطقة الشحن *',
    shippingSpeedLabel: 'خيار الشحن وسرعة التوصيل *',
    standardShipping: 'الشحن الدولي القياسي',
    expressShipping: 'الشحن الدولي السريع (أولوية)',
    city: 'المدينة التابعة للدولة المختارة *',
    cityOtherOption: 'مدينة أخرى (إدخال يدوي)',
    cityCustomPlaceholder: 'اكتب اسم المدينة أو الولاية...',
    area: 'الحي / الشارع / الرمز البريدي *',
    landmark: 'أقرب معلم واضح *',
    paymentTitle: 'طريقة الدفع',
    cryptoPay: 'الدفع عبر العملات الرقمية (Crypto Payment)',
    cryptoDesc: 'تحويل مباشر بالعملات الرقمية (BTC · USDT TRC20 · BNB BEP20)',
    cryptoSelectWallet: 'اختر الشبكة والمحفظة للتحويل:',
    copyAddress: 'نسخ العنوان',
    copiedAddress: 'تم النسخ ✓',
    scanQrHint: 'امسح رمز QR من محفظتك لتحويل المبلغ بدقة',
    txHashLabel: 'رقم المعاملة (Transaction Hash) *',
    txHashPlaceholder: 'ألصق رقم المعاملة (TxHash) بعد إتمام التحويل...',
    proofUploadLabel: 'إرفاق إثبات التحويل (صورة الشاشة / الإيصال — اختياري)',
    proofUploadBtn: 'اختيار ملف إثبات التحويل',
    proofAttached: 'تم إرفاق الإثبات',
    proofRemove: 'إزالة',
    verificationNotice: 'تنبيه هام: لا يتم تأكيد الدفع تلقائياً، وسيبقى الطلب بانتظار المراجعة حتى التحقق الفعلي من وصول التحويل.',
    bankTransfer: 'تحويل بنكي دولي',
    bankDesc: 'تأكيد الطلب بعد التحقق من وصول الحوالة',
    bankRefLabel: 'رقم مرجع التحويل أو اسم الحساب المحوّل *',
    couponCode: 'كود الخصم',
    subtotal: 'المجموع الفرعي',
    discount: 'الخصم',
    shipping: 'تكلفة الشحن',
    grandTotal: 'الإجمالي النهائي',
    ilsGuide: 'المعادل الاسترشادي بالشيكل',
    localGuide: 'المعادل بعملة وجهتك',
    confirmOrder: 'إرسال الطلب للمراجعة والتحقق',
    submittingOrder: 'جاري إرسال الطلب...',
    atomicNotice: 'يتم التحقق من الأسعار والمخزون ذرياً، ولا يُعتمد الدفع إلا بعد تأكيد وصول التحويل',
    emptyCartTitle: 'لا توجد منتجات في السلة لإتمام الطلب',
    emptyCartDesc: 'أضف منتجات للسلة أولاً ثم انتقل لإتمام الطلب.',
  },
  track: {
    title: 'تتبع حالة الطلب',
    subtitle: 'أدخل رمز التتبع مع آخر 4 أرقام من رقم الهاتف المستخدم في الطلب لحماية خصوصيتك.',
    codeLabel: 'رمز التتبع *',
    phoneLast4Label: 'آخر 4 أرقام من الهاتف *',
    submit: 'عرض حالة الطلب',
    checking: 'جاري التحقق...',
    notFound: 'لم يتم العثور على طلب مطابق لرمز التتبع وآخر 4 أرقام من الهاتف.',
    orderNumber: 'رقم الطلب',
    currentStatus: 'الحالة الحالية',
    deliveryZone: 'منطقة التوصيل',
    itemCount: 'عدد القطع',
    total: 'الإجمالي',
    confirmedTitle: 'تم استلام طلبك بنجاح',
    trackingCodeLabel: 'رمز التتبع الآمن (احفظه للمتابعة):',
    continueShopping: 'مواصلة التسوق',
    noSummary: 'لا توجد بيانات تأكيد حالية.',
    goTrack: 'الانتقال لتتبع الطلب',
  },
  auth: {
    loginTitle: 'تسجيل الدخول',
    loginSubtitle: 'ادخل بحساب Google أو بالبريد الإلكتروني لمتابعة طلباتك وعناوينك',
    googleBtn: 'تسجيل الدخول عبر حساب Google',
    googleBusy: 'جاري تسجيل الدخول عبر Google...',
    orEmail: 'أو بالبريد الإلكتروني',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    loginBtn: 'دخول',
    loggingIn: 'جاري الدخول...',
    noAccount: 'ليس لديك حساب؟',
    createAccount: 'إنشاء حساب جديد',
    guestCheckout: 'أو أتمم الشراء كضيف بدون حساب',
    alreadySignedIn: 'أنت مسجل الدخول حالياً',
    welcomeWord: 'مرحباً',
    openAdmin: 'فتح لوحة الإدارة',
    goAccount: 'الانتقال إلى حسابي',
    switchGoogle: 'تبديل الحساب عبر Google',
    registerTitle: 'إنشاء حساب عميل',
    registerSubtitle: 'احفظ عناوينك وتابع طلباتك بسهولة',
    registerGoogle: 'التسجيل السريع باستخدام Google',
    orCreateEmail: 'أو أنشئ حساباً بالبريد',
    fullName: 'الاسم الكامل',
    minPassHint: 'كلمة المرور (6 أحرف فأكثر)',
    registerBtn: 'إنشاء الحساب',
    creatingAccount: 'جاري الإنشاء...',
    haveAccount: 'لديك حساب بالفعل؟',
    forgotTitle: 'استعادة كلمة المرور',
    forgotSubtitle: 'أدخل بريدك الإلكتروني المسجل وسنرسل لك رابط تعيين كلمة مرور جديدة.',
    sendReset: 'إرسال رابط الاستعادة',
    sending: 'جاري الإرسال...',
    backToLogin: 'العودة لتسجيل الدخول',
  },
  account: {
    signInTitle: 'يرجى تسجيل الدخول للوصول لحسابك',
    signInDesc: 'يمكنك متابعة طلباتك وإدارة عناوين التوصيل الخاصة بك حول العالم بعد تسجيل الدخول.',
    logout: 'تسجيل الخروج',
    verifiedEmail: 'بريد مؤكد',
    sendVerification: 'إرسال رابط تأكيد البريد',
    ordersTab: 'طلباتي',
    addressesTab: 'عناويني',
    profileTab: 'الملف الشخصي',
    loadingOrders: 'جاري تحميل طلباتك...',
    noOrdersTitle: 'لم تقم بأي طلبات بعد',
    noOrdersDesc: 'تصفح منتجاتنا واطلب بسهولة مع التوصيل السريع لكافة أنحاء العالم.',
    browseStore: 'تصفح المتجر',
    cancelOrder: 'إلغاء الطلب',
    total: 'الإجمالي',
    noAddresses: 'لا توجد عناوين محفوظة بعد. أضف عنوانك لتعبئة الطلبات بسرعة.',
    addAddressTitle: 'إضافة عنوان جديد',
    saveAddress: 'حفظ العنوان',
    editProfileTitle: 'تعديل الملف الشخصي',
    saveChanges: 'حفظ التغييرات',
    saving: 'جاري الحفظ...',
  },
  wishlist: {
    title: 'قائمة المفضلة',
    emptyTitle: 'قائمة المفضلة فارغة',
    emptyDesc: 'اضغط على أيقونة القلب بجانب أي منتج لحفظه هنا والرجوع إليه لاحقاً.',
    explore: 'استكشف المنتجات',
  },
  info: {
    contactTitle: 'تواصل مع',
    contactSubtitle: 'فريق خدمة العملاء جاهز للرد على استفساراتكم حول الطلبات والشحن لكافة أنحاء العالم.',
    phoneTitle: 'الهاتف والواتساب المباشر',
    whatsappAction: 'مراسلة عبر واتساب',
    emailTitle: 'البريد الإلكتروني الرسمي',
    emailAction: 'إرسال رسالة بريدية',
    aboutTitle: 'عن المتجر',
    privacyTitle: 'سياسة الخصوصية',
    termsTitle: 'الشروط والأحكام',
    returnsTitle: 'سياسة الاستبدال والاسترجاع',
    shippingTitle: 'سياسة الشحن والأسئلة الشائعة',
    shippingFaqTitle: 'الشحن والتوصيل — الأسئلة الشائعة',
    shippingFaqParagraph:
      'خدمة الشحن متاحة لجميع دول العالم دون استثناء، وتتحدد مدة التوصيل وتكلفة الشحن بدقة حسب الوجهة المختارة، مع عرض كافة التفاصيل بوضوح في صفحة المنتج وسلة التسوق قبل تأكيد الطلب.',
    aboutFallback:
      'متجر إيلين منصة تجارة إلكترونية متعددة المنتجات توفر تشكيلة منتقاة بتسعير شفاف بالدولار وتوصيل سريع وموثوق لكافة أنحاء العالم.',
    privacyFallback:
      'نحترم خصوصية بيانات عملائنا ولا نشاركها مع أي جهة إلا لغرض إتمام الشحن وتوصيل الطلبات.',
    termsFallback:
      'الأسعار معتمدة بالدولار الأمريكي مع توضيح تكلفة الشحن حسب الوجهة المختارة وقبل تأكيد الطلب.',
    returnsFallback:
      'يمكن طلب الاستبدال أو الاسترجاع خلال 7 أيام من الاستلام بشرط بقاء المنتج بحالته الأصلية.',
  },
  footer: {
    tagline: 'تسوق منتجات أصلية مختارة بتسعير شفاف بالدولار مع خدمة التوصيل لكافة أنحاء العالم وخيارات دفع مرنة.',
    worldwideBadge: 'التوصيل لكافة أنحاء العالم 🌍',
    shopCol: 'التسوق',
    policiesCol: 'المعلومات والسياسات',
    contactCol: 'التواصل والدعم',
    allProducts: 'جميع المنتجات',
    categories: 'التصنيفات',
    trackOrder: 'تتبع الطلب',
    wishlist: 'قائمة المفضلة',
    about: 'من نحن',
    shipping: 'سياسة الشحن والأسئلة الشائعة',
    returns: 'سياسة الاستبدال والاسترجاع',
    privacy: 'سياسة الخصوصية',
    terms: 'الشروط والأحكام',
    rights: 'جميع الحقوق محفوظة.',
    currencyNote: 'العملة الأساسية: USD ($) · التوصيل لكافة أنحاء العالم',
  },
  offline: {
    banner: 'انقطع الاتصال بالإنترنت. يرجى التحقق من الشبكة لإتمام الطلب أو تحديث المخزون.',
  },
  orderStatuses: {
    pending: 'قيد المراجعة',
    confirmed: 'مؤكد',
    processing: 'قيد التجهيز',
    shipped: 'خرج للتوصيل',
    delivered: 'تم التسليم',
    cancelled: 'ملغي',
    returned: 'مرتجع',
  },
};

const EN_DICT: StoreTranslations = {
  brandName: 'Eileen Store',
  pageTitle: 'Eileen Store | متجر إيلين',
  countryBoxLabel: 'Your Country',
  countryDetecting: 'Detecting location...',
  countryUnknown: 'Global',
  languageLabel: 'Language',
  manualMode: 'Manual',
  resetAutoLang: 'Auto',
  nav: {
    home: 'Home',
    products: 'Products',
    categories: 'Categories',
    trackOrder: 'Track Order',
    contact: 'Contact',
    wishlist: 'Wishlist',
    account: 'Account',
    login: 'Sign In',
    admin: 'Admin',
    cart: 'Cart',
    menu: 'Menu',
  },
  search: {
    placeholder: 'Search products...',
    ariaLabel: 'Search products',
    clear: 'Clear search',
    noResultsPrefix: 'No products found for',
    noResultsHint: 'Try searching for hoodie, sneaker, bag, fragrance, headphones, or watch.',
    browseAll: 'Browse All Products',
    suggested: 'Suggested Results',
    viewAllResultsPrefix: 'View all results for',
  },
  home: {
    heroKicker: 'Express Global Shipping · Worldwide Delivery 🌍',
    heroTitle: 'Eileen Seasonal Curations for Refined Taste',
    heroSubtitle:
      'Shop curated fashion, fragrances, audio gear, and home essentials with transparent USD pricing and fast, reliable delivery worldwide.',
    browseProducts: 'Browse Products',
    trackYourOrder: 'Track Order',
    trustDeliveryTitle: 'Worldwide Delivery',
    trustDeliveryDesc: 'Fast & reliable shipping to all countries',
    trustCodTitle: 'Crypto & Bank Payments',
    trustCodDesc: 'Pay securely via Crypto (BTC · USDT · BNB) or bank transfer',
    trustSafeTitle: 'Guest or Account Checkout',
    trustSafeDesc: 'Fast sign-in via Google or email',
    trustReturnsTitle: 'Clear Return Policy',
    trustReturnsDesc: 'Within 7 days of delivery',
    featuredTitle: 'Featured Collection',
    featuredPriceNote: 'Prices in USD',
    allTab: 'All',
    emptyAdminTitle: 'Catalog not yet activated',
    emptyUserTitle: 'Curating our collection',
    emptyAdminDesc: 'Initialize your live catalog and worldwide shipping zones from the Admin Dashboard.',
    emptyUserDesc: 'Products are being prepared. Sign in to manage your account.',
    emptyAdminCta: 'Configure Catalog in Admin',
    emptyUserCta: 'Sign In',
    emptyCatTitle: 'No products in this category yet',
    emptyCatDesc: 'Browse all products or select another category.',
    viewAllProducts: 'View All Products',
    promiseTitle: 'Clear & Reliable Global Shopping Experience',
    promiseDesc:
      'We capture a complete snapshot of your order items and prices at checkout, with worldwide shipping and real-time order tracking for guests and members.',
    contactUs: 'Contact Us',
    promoBanner: 'Shipping & delivery worldwide 🌍',
  },
  product: {
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    addedToast: 'Added to your cart.',
    unavailableToast: 'Currently out of stock.',
    wishlistAdded: 'Added to wishlist.',
    wishlistRemoved: 'Removed from wishlist.',
    breadcrumbProducts: 'Products',
    notFoundTitle: 'Product Not Found',
    notFoundDesc: 'This product may have been archived or moved.',
    backToProducts: 'Back to Products',
    deliveryTitle: 'Worldwide Delivery Estimator',
    deliverySelectLabel: 'Select your destination for shipping cost & timing:',
    deliveryCostLabel: 'Shipping fee for this order:',
    freeShipping: 'Free Shipping',
    deliveryPolicyLabel: 'Free shipping & payment:',
    freeAbove: 'Free above',
    codOrBank: 'Crypto Payment (BTC / USDT / BNB) or Bank Transfer',
    shippingNotice:
      'We provide fast delivery worldwide, with shipping details and costs clearly displayed before order confirmation.',
    colorsAvailable: 'Available Colors',
    sizesAvailable: 'Sizes / Options',
    quantity: 'Quantity:',
    inStockCount: 'In Stock',
    couponSectionTitle: 'Coupon Code & Price Calculator',
    removeCode: 'Remove Code',
    couponPlaceholder: 'Enter code e.g. EILEEN10',
    apply: 'Apply',
    availableCodes: 'Available codes:',
    itemsSubtotal: 'Items Subtotal',
    codeDiscount: 'Promo Discount',
    shippingLabel: 'Shipping',
    estimatedTotal: 'Estimated Total with Shipping',
    reviewsTitle: 'Customer Reviews',
    noReviews: 'No reviews yet. Be the first to share your experience.',
    addReviewTitle: 'Write a Review',
    ratingLabel: 'Rating (out of 5)',
    commentLabel: 'Your Comment',
    commentPlaceholder: 'Share your thoughts on quality & packaging...',
    publishReview: 'Submit Review',
    publishing: 'Submitting...',
    reviewsRatingWord: 'reviews',
  },
  productsPage: {
    title: 'All Products',
    showingCount: 'Showing',
    searchPlaceholder: 'Search by name or keyword...',
    allCategories: 'All Categories',
    allBrands: 'All Brands',
    sortFeatured: 'Featured',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortRating: 'Highest Rated',
    inStockOnly: 'In Stock Only',
    filtersApplied: 'Filters applied',
    clearAll: 'Clear All',
    noMatchTitle: 'No matching products found',
    noMatchDesc: 'Try adjusting your search keywords or clearing filters.',
    resetFilters: 'Reset Search & Filters',
  },
  categoriesPage: {
    title: 'Store Categories',
    subtitle: 'Choose a category to explore available items.',
    emptyTitle: 'No categories available yet',
    emptyDesc: 'Categories will appear once products are published.',
    backHome: 'Back Home',
    productUnit: 'items',
  },
  cart: {
    title: 'Shopping Cart',
    emptyTitle: 'Your cart is empty',
    emptyDesc: 'Add your favorite items to start checking out.',
    browseProducts: 'Browse Products',
    subtotal: 'Subtotal',
    ilsEstimate: 'Estimated in local currency',
    viewCart: 'View Cart',
    checkout: 'Checkout',
    orderSummary: 'Order Summary',
    zonePreviewLabel: 'Estimate shipping fee (Worldwide)',
    estimatedShipping: 'Estimated Shipping',
    estimatedTotal: 'Estimated Total',
    continueCheckout: 'Proceed to Checkout',
    remove: 'Remove',
  },
  checkout: {
    title: 'Checkout',
    loggedInAs: 'Signed in as',
    guestSubtitle: 'Continue as guest — or sign in to save your orders',
    quickGoogle: 'Quick Sign-In with Google',
    loginOrRegister: 'Sign In / Create Account',
    savedAddresses: 'Saved Addresses',
    recipientSection: 'Recipient & Worldwide Delivery Address',
    fullName: 'Full Name *',
    phone: 'Phone / WhatsApp *',
    dialCodeLabel: 'Code',
    phoneHint: 'Enter international format with country dial code (e.g. +966501234567 or +447911123456).',
    email: 'Email (Order updates)',
    countryLabel: 'Destination Country *',
    countrySearchPlaceholder: 'Search country name or dial code...',
    arabGulfGroup: 'Arab & Gulf Countries',
    restWorldGroup: 'Rest of the World',
    zone: 'Destination Country / Shipping Zone *',
    shippingSpeedLabel: 'Shipping Option & Speed *',
    standardShipping: 'Standard International Shipping',
    expressShipping: 'Express Priority Shipping',
    city: 'City / State *',
    cityOtherOption: 'Other city (enter manually)',
    cityCustomPlaceholder: 'Type your city or state name...',
    area: 'Street / Neighborhood / Postal Code *',
    landmark: 'Nearest Landmark *',
    paymentTitle: 'Payment Method',
    cryptoPay: 'Cryptocurrency Payment (Crypto)',
    cryptoDesc: 'Direct transfer to store wallet (BTC · USDT TRC20 · BNB BEP20)',
    cryptoSelectWallet: 'Choose network & wallet address:',
    copyAddress: 'Copy Address',
    copiedAddress: 'Copied ✓',
    scanQrHint: 'Scan QR code from your crypto wallet',
    txHashLabel: 'Transaction Hash (TxID) *',
    txHashPlaceholder: 'Paste your Transaction Hash after completing the transfer...',
    proofUploadLabel: 'Attach Transfer Proof (Screenshot / Receipt — Optional)',
    proofUploadBtn: 'Upload Transfer Proof',
    proofAttached: 'Proof attached',
    proofRemove: 'Remove',
    verificationNotice: 'Important: Payment is not confirmed automatically; orders remain pending until the incoming transfer is verified.',
    bankTransfer: 'International Bank Transfer',
    bankDesc: 'Verified once incoming wire transfer arrives',
    bankRefLabel: 'Transfer reference number or sender name *',
    couponCode: 'Coupon Code',
    subtotal: 'Subtotal',
    discount: 'Discount',
    shipping: 'Shipping Fee',
    grandTotal: 'Grand Total',
    ilsGuide: 'Estimated ILS equivalent',
    localGuide: 'Destination currency estimate',
    confirmOrder: 'Submit Order for Verification',
    submittingOrder: 'Submitting order...',
    atomicNotice: 'Prices & stock are verified atomically; payment is confirmed after transfer verification',
    emptyCartTitle: 'Your cart is empty',
    emptyCartDesc: 'Add items to your cart before checking out.',
  },
  track: {
    title: 'Track Order Status',
    subtitle: 'Enter your tracking code and the last 4 digits of your phone number.',
    codeLabel: 'Tracking Code *',
    phoneLast4Label: 'Last 4 Phone Digits *',
    submit: 'Check Status',
    checking: 'Checking...',
    notFound: 'No matching order found for that tracking code and phone digits.',
    orderNumber: 'Order Number',
    currentStatus: 'Current Status',
    deliveryZone: 'Delivery Zone',
    itemCount: 'Items',
    total: 'Total',
    confirmedTitle: 'Order Confirmed Successfully',
    trackingCodeLabel: 'Secure Tracking Code (save this):',
    continueShopping: 'Continue Shopping',
    noSummary: 'No recent order confirmation available.',
    goTrack: 'Go to Order Tracking',
  },
  auth: {
    loginTitle: 'Sign In',
    loginSubtitle: 'Sign in with Google or email to track your orders and addresses',
    googleBtn: 'Continue with Google',
    googleBusy: 'Signing in with Google...',
    orEmail: 'or with email',
    email: 'Email Address',
    password: 'Password',
    forgotPassword: 'Forgot password?',
    loginBtn: 'Sign In',
    loggingIn: 'Signing in...',
    noAccount: "Don't have an account?",
    createAccount: 'Create Account',
    guestCheckout: 'Or checkout as a guest',
    alreadySignedIn: 'You are signed in',
    welcomeWord: 'Welcome,',
    openAdmin: 'Open Admin Dashboard',
    goAccount: 'Go to My Account',
    switchGoogle: 'Switch Google Account',
    registerTitle: 'Create Customer Account',
    registerSubtitle: 'Save your delivery addresses and track orders easily',
    registerGoogle: 'Quick Sign-Up with Google',
    orCreateEmail: 'or register with email',
    fullName: 'Full Name',
    minPassHint: 'Password (6+ characters)',
    registerBtn: 'Create Account',
    creatingAccount: 'Creating...',
    haveAccount: 'Already have an account?',
    forgotTitle: 'Reset Password',
    forgotSubtitle: 'Enter your email address and we will send you a reset link.',
    sendReset: 'Send Reset Link',
    sending: 'Sending...',
    backToLogin: 'Back to Sign In',
  },
  account: {
    signInTitle: 'Please sign in to access your account',
    signInDesc: 'Track your orders and manage saved addresses after signing in.',
    logout: 'Sign Out',
    verifiedEmail: 'Verified email',
    sendVerification: 'Send verification link',
    ordersTab: 'My Orders',
    addressesTab: 'Addresses',
    profileTab: 'Profile',
    loadingOrders: 'Loading orders...',
    noOrdersTitle: 'No orders yet',
    noOrdersDesc: 'Explore our catalog and place your first order.',
    browseStore: 'Browse Store',
    cancelOrder: 'Cancel Order',
    total: 'Total',
    noAddresses: 'No saved addresses yet. Add one for faster checkout.',
    addAddressTitle: 'Add New Address',
    saveAddress: 'Save Address',
    editProfileTitle: 'Edit Profile',
    saveChanges: 'Save Changes',
    saving: 'Saving...',
  },
  wishlist: {
    title: 'My Wishlist',
    emptyTitle: 'Your wishlist is empty',
    emptyDesc: 'Tap the heart icon on any product to save it here.',
    explore: 'Explore Products',
  },
  info: {
    contactTitle: 'Contact',
    contactSubtitle: 'Our customer support team is happy to assist with orders and worldwide shipping inquiries.',
    phoneTitle: 'Phone & WhatsApp',
    whatsappAction: 'Message on WhatsApp',
    emailTitle: 'Official Email',
    emailAction: 'Send an Email',
    aboutTitle: 'About Us',
    privacyTitle: 'Privacy Policy',
    termsTitle: 'Terms & Conditions',
    returnsTitle: 'Return & Exchange Policy',
    shippingTitle: 'Shipping Policy & FAQ',
    shippingFaqTitle: 'Shipping & Delivery — FAQ',
    shippingFaqParagraph:
      'Shipping is available to all countries worldwide. Delivery duration and shipping cost are determined based on your selected destination and are clearly displayed on the product page, cart, and before order confirmation.',
    aboutFallback:
      'Eileen Store is a curated multi-category e-commerce platform offering authentic products with transparent USD pricing and fast worldwide delivery.',
    privacyFallback:
      'We respect our customers privacy and only use order information to fulfill and deliver purchases.',
    termsFallback:
      'All base catalog pricing is denominated in USD ($) with shipping costs calculated clearly by destination before order confirmation.',
    returnsFallback:
      'Exchanges and returns are accepted within 7 days of delivery for unused items in original packaging.',
  },
  footer: {
    tagline: 'Curated authentic products with transparent USD pricing, worldwide delivery, and flexible payment options.',
    worldwideBadge: 'Worldwide Delivery 🌍',
    shopCol: 'Shop',
    policiesCol: 'Information & Policies',
    contactCol: 'Contact & Support',
    allProducts: 'All Products',
    categories: 'Categories',
    trackOrder: 'Track Order',
    wishlist: 'Wishlist',
    about: 'About Us',
    shipping: 'Shipping Policy & FAQ',
    returns: 'Returns & Exchanges',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    rights: 'All rights reserved.',
    currencyNote: 'Base Currency: USD ($) · Worldwide Delivery',
  },
  offline: {
    banner: 'You are currently offline. Check your connection to place orders.',
  },
  orderStatuses: {
    pending: 'Pending Review',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
  },
};

const FR_DICT: StoreTranslations = {
  ...EN_DICT,
  brandName: 'Boutique Eileen',
  pageTitle: 'Boutique Eileen | Eileen Store',
  countryBoxLabel: 'Votre pays',
  countryDetecting: 'Détection du pays...',
  countryUnknown: 'International',
  languageLabel: 'Langue',
  manualMode: 'Manuel',
  resetAutoLang: 'Auto',
  nav: {
    home: 'Accueil',
    products: 'Produits',
    categories: 'Catégories',
    trackOrder: 'Suivi',
    contact: 'Contact',
    wishlist: 'Favoris',
    account: 'Compte',
    login: 'Connexion',
    admin: 'Admin',
    cart: 'Panier',
    menu: 'Menu',
  },
  search: {
    ...EN_DICT.search,
    placeholder: 'Rechercher un produit...',
    ariaLabel: 'Rechercher un produit',
    browseAll: 'Voir tous les produits',
    suggested: 'Résultats suggérés',
    viewAllResultsPrefix: 'Voir tous les résultats pour',
  },
  home: {
    ...EN_DICT.home,
    heroKicker: 'Livraison Express Internationale · Partout dans le monde 🌍',
    heroTitle: 'Sélection saisonnière Eileen au goût raffiné',
    heroSubtitle:
      'Découvrez notre collection de mode, parfums, audio et maison avec tarification transparente en USD et livraison rapide partout dans le monde.',
    browseProducts: 'Parcourir les produits',
    trackYourOrder: 'Suivre ma commande',
    trustDeliveryTitle: 'Livraison mondiale',
    trustDeliveryDesc: 'Expédition rapide et fiable vers tous les pays',
    trustCodTitle: 'Paiement Crypto & Bancaire',
    trustCodDesc: 'Paiement sécurisé par Crypto (BTC · USDT · BNB) ou virement bancaire',
    trustSafeTitle: 'Achat sécurisé',
    trustReturnsTitle: 'Échange sous 7 jours',
    featuredTitle: 'Collection sélectionnée',
    featuredPriceNote: 'Prix en USD',
    allTab: 'Tout',
    viewAllProducts: 'Voir tous les produits',
    contactUs: 'Contactez-nous',
    promoBanner: 'Expédition et livraison partout dans le monde 🌍',
  },
  product: {
    ...EN_DICT.product,
    inStock: 'En stock',
    outOfStock: 'Rupture',
    addToCart: 'Ajouter au panier',
    buyNow: 'Acheter maintenant',
    deliveryTitle: 'Livraison dans le monde entier',
    deliverySelectLabel: 'Choisissez votre destination pour estimer les frais et délais :',
    deliveryCostLabel: 'Frais de livraison :',
    codOrBank: 'Cryptomonnaie (BTC / USDT / BNB) ou Virement Bancaire',
    shippingNotice:
      'Nous assurons une livraison rapide partout dans le monde, avec les détails et le coût d’expédition clairement affichés avant la confirmation de la commande.',
    colorsAvailable: 'Couleurs disponibles',
    sizesAvailable: 'Tailles / Options',
    quantity: 'Quantité :',
    inStockCount: 'En stock',
    couponSectionTitle: 'Code promo & total estimé',
    apply: 'Appliquer',
    availableCodes: 'Codes disponibles :',
    itemsSubtotal: 'Sous-total',
    shippingLabel: 'Livraison',
    estimatedTotal: 'Total estimé',
    freeShipping: 'Livraison gratuite',
  },
  productsPage: {
    ...EN_DICT.productsPage,
    title: 'Tous les produits',
    showingCount: 'Affichage de',
    allCategories: 'Toutes les catégories',
    allBrands: 'Toutes les marques',
    inStockOnly: 'En stock uniquement',
    clearAll: 'Réinitialiser',
  },
  categoriesPage: {
    ...EN_DICT.categoriesPage,
    title: 'Catégories',
    subtitle: 'Choisissez une catégorie pour explorer les articles disponibles.',
    productUnit: 'articles',
  },
  cart: {
    ...EN_DICT.cart,
    title: 'Votre panier',
    emptyTitle: 'Votre panier est vide',
    browseProducts: 'Voir les produits',
    subtotal: 'Sous-total',
    viewCart: 'Voir le panier',
    checkout: 'Commander',
    orderSummary: 'Résumé de commande',
    zonePreviewLabel: 'Estimer les frais de livraison (Monde entier)',
    continueCheckout: 'Passer à la caisse',
  },
  checkout: {
    ...EN_DICT.checkout,
    title: 'Finaliser la commande',
    quickGoogle: 'Connexion rapide Google',
    confirmOrder: 'Envoyer la commande pour vérification',
  },
  auth: {
    ...EN_DICT.auth,
    loginTitle: 'Connexion',
    googleBtn: 'Continuer avec Google',
    loginBtn: 'Se connecter',
    registerBtn: 'Créer un compte',
  },
  wishlist: {
    ...EN_DICT.wishlist,
    title: 'Mes favoris',
  },
  info: {
    ...EN_DICT.info,
    shippingTitle: 'Politique de livraison & FAQ',
    shippingFaqTitle: 'Livraison & Expédition — FAQ',
    shippingFaqParagraph:
      'La livraison est disponible vers tous les pays du monde. Les délais et frais d’expédition dépendent de la destination sélectionnée et sont clairement affichés avant la confirmation.',
  },
  footer: {
    ...EN_DICT.footer,
    tagline: 'Produits authentiques sélectionnés avec tarification transparente en USD, livraison dans le monde entier et options de paiement flexibles.',
    worldwideBadge: 'Livraison mondiale 🌍',
    shopCol: 'Boutique',
    policiesCol: 'Informations',
    contactCol: 'Contact',
    shipping: 'Politique de livraison & FAQ',
    rights: 'Tous droits réservés.',
    currencyNote: 'Devise de base : USD ($) · Livraison mondiale',
  },
  orderStatuses: {
    pending: 'En attente',
    confirmed: 'Confirmée',
    processing: 'En préparation',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
    returned: 'Retournée',
  },
};

const TR_DICT: StoreTranslations = {
  ...EN_DICT,
  brandName: 'Eileen Mağazası',
  pageTitle: 'Eileen Mağazası | Eileen Store',
  countryBoxLabel: 'Ülkeniz',
  countryDetecting: 'Konum algılanıyor...',
  countryUnknown: 'Küresel',
  languageLabel: 'Dil',
  manualMode: 'Manuel',
  resetAutoLang: 'Otomatik',
  nav: {
    home: 'Ana Sayfa',
    products: 'Ürünler',
    categories: 'Kategoriler',
    trackOrder: 'Sipariş Takip',
    contact: 'İletişim',
    wishlist: 'Favoriler',
    account: 'Hesabım',
    login: 'Giriş Yap',
    admin: 'Yönetim',
    cart: 'Sepet',
    menu: 'Menü',
  },
  search: {
    ...EN_DICT.search,
    placeholder: 'Ürün ara...',
    ariaLabel: 'Ürün ara',
    browseAll: 'Tüm Ürünleri Gör',
    suggested: 'Önerilen Sonuçlar',
  },
  home: {
    ...EN_DICT.home,
    heroKicker: 'Hızlı Küresel Kargo · Dünya Çapında Teslimat 🌍',
    heroTitle: 'Seçkin Zevkler İçin Eileen Sezon Koleksiyonu',
    heroSubtitle:
      'Moda, parfüm, ses sistemleri ve ev ürünlerini şeffaf USD fiyatlarıyla ve dünyanın her yerine hızlı teslimatla keşfedin.',
    browseProducts: 'Ürünleri Keşfet',
    trackYourOrder: 'Siparişi Takip Et',
    trustDeliveryTitle: 'Dünya Çapında Teslimat',
    trustDeliveryDesc: 'Tüm ülkelere hızlı ve güvenilir kargo',
    trustCodTitle: 'Kripto ve Banka Ödemesi',
    trustCodDesc: 'Kripto (BTC · USDT · BNB) veya banka havalesi ile güvenli ödeme',
    featuredTitle: 'Öne Çıkan Koleksiyon',
    allTab: 'Tümü',
    viewAllProducts: 'Tüm Ürünleri Gör',
    contactUs: 'Bize Ulaşın',
    promoBanner: 'Dünyanın her yerine kargo ve teslimat 🌍',
  },
  product: {
    ...EN_DICT.product,
    inStock: 'Stokta',
    outOfStock: 'Tükendi',
    addToCart: 'Sepete Ekle',
    buyNow: 'Hemen Al',
    deliveryTitle: 'Dünya Çapında Teslimat Hesaplayıcı',
    deliverySelectLabel: 'Kargo ücreti ve süresi için bölgenizi seçin:',
    codOrBank: 'Kripto Para (BTC / USDT / BNB) veya Banka Havalesi',
    shippingNotice:
      'Sipariş onayından önce kargo detayları ve maliyetleri açıkça gösterilerek dünyanın her yerine hızlı teslimat sağlıyoruz.',
    colorsAvailable: 'Mevcut Renkler',
    sizesAvailable: 'Bedenler / Seçenekler',
    quantity: 'Adet:',
    apply: 'Uygula',
    freeShipping: 'Ücretsiz Kargo',
    estimatedTotal: 'Tahmini Toplam',
  },
  cart: {
    ...EN_DICT.cart,
    title: 'Alışveriş Sepeti',
    emptyTitle: 'Sepetiniz boş',
    subtotal: 'Ara Toplam',
    zonePreviewLabel: 'Kargo ücreti tahmini (Dünya Çapında)',
    checkout: 'Ödemeye Geç',
    continueCheckout: 'Siparişi Tamamla',
  },
  auth: {
    ...EN_DICT.auth,
    loginTitle: 'Giriş Yap',
    googleBtn: 'Google ile Devam Et',
    loginBtn: 'Giriş',
  },
  wishlist: {
    ...EN_DICT.wishlist,
    title: 'Favorilerim',
  },
  info: {
    ...EN_DICT.info,
    shippingTitle: 'Kargo Politikası & SSS',
    shippingFaqTitle: 'Kargo ve Teslimat — SSS',
    shippingFaqParagraph:
      'Kargo hizmetimiz dünyanın tüm ülkeleri için geçerlidir. Teslimat süresi ve kargo ücreti seçilen varış noktasına göre belirlenir ve sipariş onayından önce açıkça gösterilir.',
  },
  footer: {
    ...EN_DICT.footer,
    tagline: 'Şeffaf USD fiyatlandırma, dünya çapında teslimat ve esnek ödeme seçenekleriyle seçkin orijinal ürünler.',
    worldwideBadge: 'Dünya Çapında Teslimat 🌍',
    shopCol: 'Alışveriş',
    policiesCol: 'Bilgi ve Politikalar',
    contactCol: 'İletişim',
    shipping: 'Kargo Politikası & SSS',
    rights: 'Tüm hakları saklıdır.',
    currencyNote: 'Ana Para Birimi: USD ($) · Dünya Çapında Teslimat',
  },
  orderStatuses: {
    pending: 'İnceleniyor',
    confirmed: 'Onaylandı',
    processing: 'Hazırlanıyor',
    shipped: 'Kargoda',
    delivered: 'Teslim Edildi',
    cancelled: 'İptal Edildi',
    returned: 'İade Edildi',
  },
};

const ES_DICT: StoreTranslations = {
  ...EN_DICT,
  brandName: 'Tienda Eileen',
  pageTitle: 'Tienda Eileen | Eileen Store',
  countryBoxLabel: 'Tu país',
  countryDetecting: 'Detectando país...',
  countryUnknown: 'Global',
  languageLabel: 'Idioma',
  manualMode: 'Manual',
  resetAutoLang: 'Auto',
  nav: {
    home: 'Inicio',
    products: 'Productos',
    categories: 'Categorías',
    trackOrder: 'Rastrear Pedido',
    contact: 'Contacto',
    wishlist: 'Favoritos',
    account: 'Mi Cuenta',
    login: 'Entrar',
    admin: 'Admin',
    cart: 'Carrito',
    menu: 'Menú',
  },
  search: {
    ...EN_DICT.search,
    placeholder: 'Buscar productos...',
    ariaLabel: 'Buscar productos',
    browseAll: 'Ver todos los productos',
    suggested: 'Sugerencias',
  },
  home: {
    ...EN_DICT.home,
    heroKicker: 'Envío Internacional Exprés · Entrega Mundial 🌍',
    heroTitle: 'Selección de Temporada Eileen para Gustos Exigentes',
    heroSubtitle:
      'Compra moda, fragancias, audio y artículos para el hogar con precios transparentes en USD y entrega rápida a todo el mundo.',
    browseProducts: 'Explorar Productos',
    trackYourOrder: 'Rastrear Pedido',
    trustDeliveryTitle: 'Envíos a todo el mundo',
    trustDeliveryDesc: 'Entrega rápida y segura a todos los países',
    trustCodTitle: 'Pago Cripto y Bancario',
    trustCodDesc: 'Pago seguro con Cripto (BTC · USDT · BNB) o transferencia bancaria',
    featuredTitle: 'Colección Destacada',
    allTab: 'Todos',
    viewAllProducts: 'Ver todos los productos',
    contactUs: 'Contáctanos',
    promoBanner: 'Envíos y entregas a todo el mundo 🌍',
  },
  product: {
    ...EN_DICT.product,
    inStock: 'Disponible',
    outOfStock: 'Agotado',
    addToCart: 'Añadir al Carrito',
    buyNow: 'Comprar Ahora',
    deliveryTitle: 'Envíos a todo el mundo',
    deliverySelectLabel: 'Selecciona tu destino para calcular el costo y tiempo de envío:',
    codOrBank: 'Criptomonedas (BTC / USDT / BNB) o Transferencia Bancaria',
    shippingNotice:
      'Ofrecemos entrega rápida a todo el mundo, mostrando claramente los detalles y el costo del envío antes de confirmar el pedido.',
    colorsAvailable: 'Colores Disponibles',
    sizesAvailable: 'Tallas / Opciones',
    quantity: 'Cantidad:',
    apply: 'Aplicar',
    freeShipping: 'Envío Gratis',
    estimatedTotal: 'Total Estimado',
  },
  cart: {
    ...EN_DICT.cart,
    title: 'Carrito de Compras',
    emptyTitle: 'Tu carrito está vacío',
    subtotal: 'Subtotal',
    zonePreviewLabel: 'Estimar costo de envío (Todo el mundo)',
    checkout: 'Finalizar Compra',
    continueCheckout: 'Proceder al Pago',
  },
  auth: {
    ...EN_DICT.auth,
    loginTitle: 'Iniciar Sesión',
    googleBtn: 'Continuar con Google',
    loginBtn: 'Entrar',
  },
  wishlist: {
    ...EN_DICT.wishlist,
    title: 'Lista de Deseos',
  },
  info: {
    ...EN_DICT.info,
    shippingTitle: 'Política de Envíos y Preguntas Frecuentes',
    shippingFaqTitle: 'Envíos y Entregas — Preguntas Frecuentes',
    shippingFaqParagraph:
      'El envío está disponible para todos los países del mundo. El plazo de entrega y el costo del envío dependen del destino elegido y se muestran claramente antes de confirmar el pedido.',
  },
  footer: {
    ...EN_DICT.footer,
    tagline: 'Productos auténticos seleccionados con precios transparentes en USD, entrega mundial y opciones de pago flexibles.',
    worldwideBadge: 'Envíos a todo el mundo 🌍',
    shopCol: 'Tienda',
    policiesCol: 'Información',
    contactCol: 'Contacto',
    shipping: 'Política de Envíos y FAQ',
    rights: 'Todos los derechos reservados.',
    currencyNote: 'Moneda base: USD ($) · Envío mundial',
  },
  orderStatuses: {
    pending: 'Pendiente',
    confirmed: 'Confirmado',
    processing: 'En preparación',
    shipped: 'Enviado',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
    returned: 'Devuelto',
  },
};

const DE_DICT: StoreTranslations = {
  ...EN_DICT,
  brandName: 'Eileen Store',
  pageTitle: 'Eileen Store · Online-Shop',
  countryBoxLabel: 'Ihr Land',
  countryDetecting: 'Standort wird ermittelt...',
  countryUnknown: 'Weltweit',
  languageLabel: 'Sprache',
  manualMode: 'Manuell',
  resetAutoLang: 'Auto',
  nav: {
    home: 'Startseite',
    products: 'Produkte',
    categories: 'Kategorien',
    trackOrder: 'Bestellstatus',
    contact: 'Kontakt',
    wishlist: 'Merkliste',
    account: 'Konto',
    login: 'Anmelden',
    admin: 'Admin',
    cart: 'Warenkorb',
    menu: 'Menü',
  },
  search: {
    ...EN_DICT.search,
    placeholder: 'Produkte suchen...',
    ariaLabel: 'Produkte suchen',
    browseAll: 'Alle Produkte ansehen',
    suggested: 'Vorschläge',
  },
  home: {
    ...EN_DICT.home,
    heroKicker: 'Internationaler Expressversand · Weltweite Lieferung 🌍',
    heroTitle: 'Eileen Saison-Auswahl für Anspruchsvolle',
    heroSubtitle:
      'Entdecken Sie Mode, Düfte, Audio und Wohnaccessoires mit transparenten USD-Preisen und schneller weltweiter Lieferung.',
    browseProducts: 'Produkte entdecken',
    trackYourOrder: 'Bestellung verfolgen',
    trustDeliveryTitle: 'Weltweiter Versand',
    trustDeliveryDesc: 'Schnelle und zuverlässige Lieferung in alle Länder',
    trustCodTitle: 'Krypto- & Bankzahlung',
    trustCodDesc: 'Sichere Zahlung per Krypto (BTC · USDT · BNB) oder Banküberweisung',
    featuredTitle: 'Ausgewählte Kollektion',
    allTab: 'Alle',
    viewAllProducts: 'Alle Produkte anzeigen',
    contactUs: 'Kontakt aufnehmen',
    promoBanner: 'Weltweiter Versand und Lieferung 🌍',
  },
  product: {
    ...EN_DICT.product,
    inStock: 'Auf Lager',
    outOfStock: 'Ausverkauft',
    addToCart: 'In den Warenkorb',
    buyNow: 'Jetzt kaufen',
    deliveryTitle: 'Weltweiter Versandkostenrechner',
    deliverySelectLabel: 'Wählen Sie Ihr Ziel für Versandkosten und Lieferzeit:',
    codOrBank: 'Kryptowährung (BTC / USDT / BNB) oder Banküberweisung',
    shippingNotice:
      'Wir bieten weltweiten Expressversand und zeigen Versanddetails sowie -kosten vor der Bestellbestätigung transparent an.',
    colorsAvailable: 'Verfügbare Farben',
    sizesAvailable: 'Größen / Optionen',
    quantity: 'Menge:',
    apply: 'Anwenden',
    freeShipping: 'Kostenloser Versand',
    estimatedTotal: 'Geschätzter Gesamtbetrag',
  },
  cart: {
    ...EN_DICT.cart,
    title: 'Warenkorb',
    emptyTitle: 'Ihr Warenkorb ist leer',
    subtotal: 'Zwischensumme',
    zonePreviewLabel: 'Versandkosten schätzen (Weltweit)',
    checkout: 'Zur Kasse',
    continueCheckout: 'Weiter zur Kasse',
  },
  auth: {
    ...EN_DICT.auth,
    loginTitle: 'Anmelden',
    googleBtn: 'Mit Google fortfahren',
    loginBtn: 'Anmelden',
  },
  wishlist: {
    ...EN_DICT.wishlist,
    title: 'Meine Merkliste',
  },
  info: {
    ...EN_DICT.info,
    shippingTitle: 'Versandrichtlinie & FAQ',
    shippingFaqTitle: 'Versand & Lieferung — Häufige Fragen',
    shippingFaqParagraph:
      'Der Versand ist in alle Länder weltweit verfügbar. Lieferzeit und Versandkosten richten sich nach dem gewählten Zielort und werden vor der Bestellbestätigung klar angezeigt.',
  },
  footer: {
    ...EN_DICT.footer,
    tagline: 'Ausgewählte Originalprodukte mit transparenten USD-Preisen, weltweiter Lieferung und flexiblen Zahlungsoptionen.',
    worldwideBadge: 'Weltweiter Versand 🌍',
    shopCol: 'Shop',
    policiesCol: 'Informationen',
    contactCol: 'Kontakt',
    shipping: 'Versandrichtlinie & FAQ',
    rights: 'Alle Rechte vorbehalten.',
    currencyNote: 'Basiswährung: USD ($) · Weltweiter Versand',
  },
  orderStatuses: {
    pending: 'In Prüfung',
    confirmed: 'Bestätigt',
    processing: 'In Bearbeitung',
    shipped: 'Versandt',
    delivered: 'Zugestellt',
    cancelled: 'Storniert',
    returned: 'Zurückgesendet',
  },
};

export const TRANSLATIONS: Record<SupportedLang, StoreTranslations> = {
  ar: AR_DICT,
  en: EN_DICT,
  fr: FR_DICT,
  tr: TR_DICT,
  es: ES_DICT,
  de: DE_DICT,
};

export function getProductTitle(product: Product, lang: SupportedLang): string {
  return lang === 'ar' ? product.titleAr : product.titleEn || product.titleAr;
}

export function getCategoryName(cat: Category | undefined, lang: SupportedLang, fallback = ''): string {
  if (!cat) return fallback;
  return lang === 'ar' ? cat.nameAr : cat.nameEn || cat.nameAr;
}

export function getBrandName(brand: Brand | undefined, lang: SupportedLang, fallback = ''): string {
  if (!brand) return fallback;
  return lang === 'ar' ? brand.nameAr : brand.nameEn || brand.nameAr;
}

export function getZoneName(zone: ShippingZone | undefined, lang: SupportedLang, fallback = ''): string {
  if (!zone) return fallback;
  return lang === 'ar' ? zone.nameAr : zone.nameEn || zone.nameAr;
}

export function getZoneEstimatedDays(zone: ShippingZone | undefined, lang: SupportedLang): string {
  if (!zone) return '';
  if (lang === 'ar') return zone.estimatedDaysTextAr;
  if (zone.estimatedDaysTextEn) return zone.estimatedDaysTextEn;
  const converted = zone.estimatedDaysTextAr
    .replace(/أيام عمل|يوم عمل/g, lang === 'fr' ? 'jours ouvrés' : lang === 'tr' ? 'iş günü' : lang === 'es' ? 'días hábiles' : lang === 'de' ? 'Werktage' : 'business days')
    .trim();
  return converted;
}

const LEVANT_CODES = new Set(['JO', 'LB', 'SY', 'IQ']);
const GULF_CODES = new Set(['SA', 'AE', 'KW', 'QA', 'BH', 'OM']);
const EUROPE_CODES = new Set([
  'GB', 'FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI',
  'PT', 'IE', 'PL', 'GR', 'TR', 'CZ', 'RO', 'HU',
]);
const AMERICAS_CODES = new Set(['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE']);

export function pickDefaultZoneForCountry(
  zones: ShippingZone[],
  countryCode?: string | null
): ShippingZone | null {
  if (!zones.length) return null;
  const cc = (countryCode || '').trim().toUpperCase();
  if (!cc) return zones[0];
  if (cc === 'PS') {
    return (
      zones.find((z) => z.id === 'zone_palestine_local' || z.regionGroup === 'west_bank_cities') ||
      zones[0]
    );
  }
  if (LEVANT_CODES.has(cc)) {
    return zones.find((z) => z.id === 'zone_jordan_levant') || zones[0];
  }
  if (GULF_CODES.has(cc)) {
    return zones.find((z) => z.id === 'zone_gulf') || zones[0];
  }
  if (EUROPE_CODES.has(cc)) {
    return zones.find((z) => z.id === 'zone_europe' || z.regionGroup === 'europe') || zones[0];
  }
  if (AMERICAS_CODES.has(cc)) {
    return (
      zones.find((z) => z.id === 'zone_north_america' || z.regionGroup === 'americas') ||
      zones[0]
    );
  }
  return (
    zones.find((z) => z.id === 'zone_worldwide' || z.regionGroup === 'international') ||
    zones[zones.length - 1] ||
    zones[0]
  );
}

export function getVariantLabel(variant: ProductVariant | undefined, lang: SupportedLang): string {
  if (!variant) return '';
  if (lang === 'ar') return variant.titleAr;
  const parts = [variant.sizeLabel, variant.sku].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : variant.titleAr;
}
