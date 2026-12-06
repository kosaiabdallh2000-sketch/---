import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '../types/store';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface StoreState {
  cart: CartItem[];
  wishlistIds: string[];
  appliedCouponCode: string | null;
  isCartOpen: boolean;
  isOnline: boolean;
  toasts: ToastMessage[];
  setOnline: (online: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setAppliedCouponCode: (code: string | null) => void;
  addToCart: (item: CartItem) => void;
  updateCartQty: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  setCartItems: (items: CartItem[]) => void;
  toggleWishlistLocal: (productId: string) => boolean;
  setWishlistIds: (ids: string[]) => void;
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlistIds: [],
      appliedCouponCode: null,
      isCartOpen: false,
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      toasts: [],
      setOnline: (isOnline) => set({ isOnline }),
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setAppliedCouponCode: (appliedCouponCode) => set({ appliedCouponCode }),
      addToCart: (item) => {
        const cleanQty = Math.min(50, Math.max(1, Math.round(item.quantity || 1)));
        const current = get().cart;
        const existing = current.find((c) => c.variantId === item.variantId);
        if (existing) {
          set({
            cart: current.map((c) =>
              c.variantId === item.variantId
                ? { ...c, quantity: Math.min(50, c.quantity + cleanQty) }
                : c
            ),
          });
        } else {
          set({ cart: [...current, { ...item, quantity: cleanQty }] });
        }
      },
      updateCartQty: (variantId, quantity) => {
        const cleanQty = Math.round(quantity);
        if (cleanQty <= 0) {
          set({ cart: get().cart.filter((c) => c.variantId !== variantId) });
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.variantId === variantId
              ? { ...c, quantity: Math.min(50, cleanQty) }
              : c
          ),
        });
      },
      removeFromCart: (variantId) =>
        set({ cart: get().cart.filter((c) => c.variantId !== variantId) }),
      clearCart: () => set({ cart: [], appliedCouponCode: null }),
      setCartItems: (cart) => set({ cart }),
      toggleWishlistLocal: (productId) => {
        const current = get().wishlistIds;
        const exists = current.includes(productId);
        set({
          wishlistIds: exists
            ? current.filter((id) => id !== productId)
            : [...current, productId],
        });
        return !exists;
      },
      setWishlistIds: (wishlistIds) => set({ wishlistIds }),
      pushToast: (type, text) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set({ toasts: [...get().toasts.slice(-3), { id, type, text }] });
        setTimeout(() => {
          set({ toasts: get().toasts.filter((t) => t.id !== id) });
        }, 4200);
      },
      dismissToast: (id) =>
        set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: 'eileen_store_state_v1',
      partialize: (state) => ({
        cart: state.cart,
        wishlistIds: state.wishlistIds,
        appliedCouponCode: state.appliedCouponCode,
      }),
    }
  )
);
