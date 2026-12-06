import React, { useEffect, useRef, useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { formatUsd } from '../lib/commerce';
import { useStore } from '../store/useStore';
import { HeaderSearch } from './HeaderSearch';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { user, employee } = useAuth();
  const { promotions } = useCatalog();
  const { lang, t } = useLocale();
  const { cart, wishlistIds, setCartOpen } = useStore();
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);

  const topPromo = promotions.find((p) => p.placement === 'top_bar');
  const hasLegacyWestBankPromo = Boolean(
    topPromo?.titleAr && /الضفة|West Bank/i.test(topPromo.titleAr)
  );
  const promoText =
    lang === 'ar' && topPromo?.titleAr && !hasLegacyWestBankPromo
      ? topPromo.titleAr
      : t.home.promoBanner;
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotalUsd = cart.reduce((sum, i) => sum + i.priceUsd * i.quantity, 0);
  const prevCartCountRef = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 320);
      prevCartCountRef.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  const navItems = [
    { label: t.nav.home, path: '/' },
    { label: t.nav.products, path: '/products' },
    { label: t.nav.categories, path: '/categories' },
    { label: t.nav.trackOrder, path: '/track-order' },
    { label: t.nav.contact, path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    onNavigate(path);
  };

  return (
    <div className="sticky top-0 z-40">
      {!promoDismissed && (
        <div className="bg-[#5B148C] text-white text-xs py-2 px-4 flex items-center justify-center relative">
          <button
            type="button"
            onClick={() => handleNav(topPromo?.targetUrl || '/products')}
            className="truncate max-w-[85vw] hover:underline font-medium"
          >
            {promoText}
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setPromoDismissed(true)}
            className="absolute end-3 text-white/80 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white/95 backdrop-blur border-b border-[#E6E4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-4 xl:gap-6">
          {/* Zone 1: Single Brand Wordmark + Mark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-start"
          >
            <img
              src="/assets/aistudio/image_55be1e10.png"
              alt={t.brandName}
              className="h-9 w-auto object-contain"
            />
            <span className="font-display text-lg font-bold text-[#15111E] whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label={t.nav.menu}
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-[#5A546B]"
          >
            {navItems.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#5B148C] border-[#5B148C] font-semibold'
                      : 'border-transparent hover:text-[#15111E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search + Action Cluster (Utility icons + Primary Cart CTA) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden md:block">
              <HeaderSearch
                currentPath={currentPath}
                onNavigate={handleNav}
                className="w-48 lg:w-48 xl:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileSearchOpen((v) => !v);
              }}
              aria-label={t.search.ariaLabel}
              aria-expanded={mobileSearchOpen}
              className={`md:hidden w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                mobileSearchOpen
                  ? 'bg-[#5B148C]/10 text-[#5B148C]'
                  : 'text-[#5A546B] hover:text-[#15111E] hover:bg-[#F3F2F7]'
              }`}
            >
              {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav('/wishlist')}
              aria-label={t.nav.wishlist}
              className="hidden sm:flex w-10 h-10 rounded-lg items-center justify-center text-[#5A546B] hover:text-[#15111E] hover:bg-[#F3F2F7] transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1.5 end-1.5 text-[10px] font-mono font-bold text-[#EA580C]">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav(user ? '/account' : '/login')}
              aria-label={user ? t.nav.account : t.nav.login}
              className="hidden sm:flex items-center gap-1.5 px-3 h-10 rounded-lg text-sm font-medium text-[#15111E] hover:bg-[#F3F2F7] transition-colors whitespace-nowrap shrink-0"
            >
              <UserIcon className="w-4 h-4 text-[#5B148C]" />
              <span>{user ? t.nav.account : t.nav.login}</span>
            </button>

            {employee && (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="hidden xl:inline-flex items-center px-3 h-10 rounded-lg border border-[#E6E4EE] text-xs font-semibold text-[#5B148C] hover:bg-[#F3F2F7] transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.admin}
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.nav.cart}
              className={`relative inline-flex items-center gap-2 px-3.5 sm:px-4 h-10 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] active:scale-[0.98] text-white text-sm font-semibold shadow-sm transition-all duration-200 whitespace-nowrap shrink-0 ${
                cartBump ? 'scale-105 ring-2 ring-[#EA580C]/40' : ''
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{t.nav.cart}</span>
              {cartCount > 0 && (
                <>
                  <span className="hidden sm:inline-block h-4 w-px bg-white/25" aria-hidden="true" />
                  <span dir="ltr" className="hidden sm:inline font-mono tabular-nums text-xs text-white/95">
                    {formatUsd(cartSubtotalUsd)}
                  </span>
                  <span className="absolute -top-1.5 -start-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#EA580C] text-white font-mono tabular-nums text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
                    {cartCount}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={t.nav.menu}
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileMenuOpen((v) => !v);
              }}
              className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#15111E] hover:bg-[#F3F2F7]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Real-Time Search Bar + Suggestion Dropdown */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-[#E6E4EE] bg-white px-4 py-3">
            <HeaderSearch
              currentPath={currentPath}
              onNavigate={handleNav}
              autoFocus
              onAfterNavigate={() => setMobileSearchOpen(false)}
              className="w-full"
            />
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E6E4EE] bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#15111E] hover:bg-[#F3F2F7]"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#E6E4EE] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleNav('/wishlist')}
                className="flex-1 px-3 py-2.5 rounded-lg bg-[#F3F2F7] text-sm font-medium text-[#15111E]"
              >
                {t.nav.wishlist} ({wishlistIds.length})
              </button>
              <button
                type="button"
                onClick={() => handleNav(user ? '/account' : '/login')}
                className="flex-1 px-3 py-2.5 rounded-lg bg-[#F3F2F7] text-sm font-medium text-[#15111E]"
              >
                {user ? t.nav.account : t.nav.login}
              </button>
              {employee && (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#5B148C]/10 text-sm font-semibold text-[#5B148C]"
                >
                  {t.nav.admin}
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
