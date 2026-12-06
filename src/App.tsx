import React, { Suspense, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CountryLanguageBar } from './components/CountryLanguageBar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { OfflineBanner, ToastStack } from './components/UiPrimitives';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage, TrackOrderPage } from './pages/TrackOrderPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { ContactPage, PolicyPage } from './pages/InfoPages';
import { AdminAcceptInvitePage, AdminLoginPage } from './pages/admin/AdminAuthPages';

// Code-split admin portal bundle so storefront visitors never download admin code
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));

interface OrderSummary {
  orderNumber: string;
  trackingCode: string;
  phoneLast4: string;
  grandTotalUsd: number;
  estimatedTotalIls: number;
  zoneNameAr: string;
}

function RouterShell() {
  const { dir } = useLocale();
  const [locationUrl, setLocationUrl] = useState<string>(
    () => `${window.location.pathname || '/'}${window.location.search || ''}`
  );
  const [lastOrderSummary, setLastOrderSummary] = useState<OrderSummary | null>(null);

  useEffect(() => {
    const handlePop = () =>
      setLocationUrl(`${window.location.pathname || '/'}${window.location.search || ''}`);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const [rawPathname, rawSearch = ''] = locationUrl.split('?');
  const path = rawPathname || '/';
  const urlSearchQuery = new URLSearchParams(rawSearch).get('q') || '';

  const navigate = (nextPath: string) => {
    if (nextPath !== locationUrl) {
      window.history.pushState({}, '', nextPath);
      setLocationUrl(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isAdminWorkspace = path === '/admin';

  if (isAdminWorkspace) {
    return (
      <>
        <OfflineBanner />
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center text-sm text-[#5A546B]">
              جاري تحميل بوابة الإدارة...
            </div>
          }
        >
          <AdminDashboard onNavigate={navigate} />
        </Suspense>
        <ToastStack />
      </>
    );
  }

  let pageView: React.ReactNode = <HomePage onNavigate={navigate} />;

  if (path === '/' || path === '') {
    pageView = <HomePage onNavigate={navigate} />;
  } else if (path === '/products') {
    pageView = <ProductsPage onNavigate={navigate} initialQuery={urlSearchQuery} />;
  } else if (path === '/search') {
    pageView = <ProductsPage onNavigate={navigate} initialQuery={urlSearchQuery} />;
  } else if (path === '/categories') {
    pageView = <CategoriesPage onNavigate={navigate} />;
  } else if (path.startsWith('/categories/')) {
    const slug = decodeURIComponent(path.replace('/categories/', ''));
    pageView = <ProductsPage onNavigate={navigate} initialCategorySlug={slug} />;
  } else if (path.startsWith('/product/')) {
    const slug = decodeURIComponent(path.replace('/product/', ''));
    pageView = <ProductDetailPage slug={slug} onNavigate={navigate} />;
  } else if (path === '/cart') {
    pageView = <CartPage onNavigate={navigate} />;
  } else if (path === '/checkout') {
    pageView = (
      <CheckoutPage
        onNavigate={navigate}
        onOrderCreated={(summary) => {
          setLastOrderSummary(summary);
          navigate(`/order-confirmation/${summary.orderNumber}`);
        }}
      />
    );
  } else if (path.startsWith('/order-confirmation/')) {
    pageView = <OrderConfirmationPage summary={lastOrderSummary} onNavigate={navigate} />;
  } else if (path === '/track-order') {
    pageView = <TrackOrderPage />;
  } else if (path === '/login') {
    pageView = <LoginPage onNavigate={navigate} />;
  } else if (path === '/register') {
    pageView = <RegisterPage onNavigate={navigate} />;
  } else if (path === '/forgot-password') {
    pageView = <ForgotPasswordPage onNavigate={navigate} />;
  } else if (path === '/account' || path.startsWith('/account/')) {
    pageView = <AccountPage onNavigate={navigate} />;
  } else if (path === '/wishlist') {
    pageView = <WishlistPage onNavigate={navigate} />;
  } else if (path === '/contact') {
    pageView = <ContactPage />;
  } else if (path === '/about') {
    pageView = <PolicyPage type="about" />;
  } else if (path === '/policies/shipping') {
    pageView = <PolicyPage type="shipping" />;
  } else if (path === '/policies/privacy') {
    pageView = <PolicyPage type="privacy" />;
  } else if (path === '/policies/terms') {
    pageView = <PolicyPage type="terms" />;
  } else if (path === '/policies/returns') {
    pageView = <PolicyPage type="returns" />;
  } else if (path === '/admin/login') {
    pageView = <AdminLoginPage onNavigate={navigate} />;
  } else if (path === '/admin/accept-invite') {
    pageView = <AdminAcceptInvitePage onNavigate={navigate} />;
  }

  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#FAFAFC] text-[#15111E]">
      <OfflineBanner />
      <CountryLanguageBar />
      <Header currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{pageView}</main>
      <Footer onNavigate={navigate} />
      <CartDrawer onNavigate={navigate} />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LocaleProvider>
        <AuthProvider>
          <CatalogProvider>
            <RouterShell />
          </CatalogProvider>
        </AuthProvider>
      </LocaleProvider>
    </ErrorBoundary>
  );
}
