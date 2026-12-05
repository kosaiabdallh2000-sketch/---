import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import {
  ensureUserProfile,
  fetchUserCart,
  fetchUserWishlistIds,
  syncCartToUser,
  toggleWishlistInFirestore,
} from '../services/storefrontService';
import {
  fetchEmployeeSession,
  seedInitialStoreCatalog,
  syncDemoCatalogProducts,
} from '../services/adminService';
import { useStore } from '../store/useStore';
import type { EmployeeRecord, UserProfile } from '../types/store';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  employee: EmployeeRecord | null;
  authReady: boolean;
  firebaseConnected: boolean;
  loginWithGoogle: () => Promise<{ isAdmin: boolean }>;
  loginWithEmail: (email: string, password: string) => Promise<{ isAdmin: boolean }>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [employee, setEmployee] = useState<EmployeeRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseConnected, setFirebaseConnected] = useState(true);
  const hydrationRunIdRef = useRef(0);
  const { cart, setCartItems, wishlistIds, setWishlistIds, setOnline, pushToast } = useStore();

  useEffect(() => {
    testConnection().then(setFirebaseConnected);

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      const runId = ++hydrationRunIdRef.current;
      const isStale = () =>
        hydrationRunIdRef.current !== runId ||
        !currentUser ||
        auth.currentUser?.uid !== currentUser.uid;

      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setEmployee(null);
        setAuthReady(true);
        return;
      }

      try {
        await currentUser.getIdToken();
        if (isStale()) return;

        const providerId = currentUser.providerData.some((p) => p.providerId === 'google.com')
          ? 'google'
          : 'password';
        const prof = await ensureUserProfile(currentUser, providerId);
        if (isStale()) return;
        setProfile(prof);

        // Check staff / bootstrap admin access
        const emp = await fetchEmployeeSession(currentUser);
        if (isStale()) return;
        if (emp?.roleId === 'super_admin') {
          await seedInitialStoreCatalog(emp).catch(() => {});
          await syncDemoCatalogProducts(emp).catch(() => {});
        }
        if (isStale()) return;
        setEmployee(emp);

        // Merge local guest cart with Firestore cart
        const remoteCart = await fetchUserCart(currentUser.uid);
        if (isStale()) return;
        const mergedCartMap = new Map(remoteCart.map((item) => [item.variantId, item]));
        for (const localItem of useStore.getState().cart) {
          const existing = mergedCartMap.get(localItem.variantId);
          if (existing) {
            mergedCartMap.set(localItem.variantId, {
              ...existing,
              quantity: Math.min(50, Math.max(existing.quantity, localItem.quantity)),
            });
          } else {
            mergedCartMap.set(localItem.variantId, localItem);
          }
        }
        const mergedCart = Array.from(mergedCartMap.values());
        setCartItems(mergedCart);
        if (mergedCart.length > 0 && !isStale()) {
          await syncCartToUser(currentUser.uid, mergedCart);
        }

        // Merge wishlist
        const remoteWishlist = await fetchUserWishlistIds(currentUser.uid);
        if (isStale()) return;
        const localWishlist = useStore.getState().wishlistIds;
        for (const pid of localWishlist) {
          if (!remoteWishlist.includes(pid) && !isStale()) {
            await toggleWishlistInFirestore(currentUser.uid, pid, true).catch(() => {});
          }
        }
        if (!isStale()) {
          setWishlistIds(Array.from(new Set([...remoteWishlist, ...localWishlist])));
        }
      } catch (err) {
        const sessionEnded = err instanceof Error && err.message === 'AUTH_SESSION_ENDED';
        if (!isStale() && !sessionEnded) {
          console.error('Auth hydration error:', err);
        }
      } finally {
        if (hydrationRunIdRef.current === runId) {
          setAuthReady(true);
        }
      }
    });
    return () => unsub();
  }, [setCartItems, setWishlistIds]);

  // Sync cart mutations to Firestore when signed in
  useEffect(() => {
    if (authReady && user && auth.currentUser?.uid === user.uid) {
      syncCartToUser(user.uid, cart).catch(() => {});
    }
  }, [cart, authReady, user]);

  const loginWithGoogle = async (): Promise<{ isAdmin: boolean }> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const prof = await ensureUserProfile(res.user, 'google');
      setProfile(prof);
      const emp = await fetchEmployeeSession(res.user);
      if (emp?.roleId === 'super_admin') {
        await seedInitialStoreCatalog(emp).catch(() => {});
        await syncDemoCatalogProducts(emp).catch(() => {});
      }
      setEmployee(emp);
      pushToast('success', `أهلاً بك، ${res.user.displayName || prof.fullName || 'عميلنا العزيز'}`);
      return { isAdmin: Boolean(emp) };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        throw new Error('المتصفح حظر نافذة Google. يرجى السماح بالنوافذ المنبثقة ثم المحاولة مجدداً.');
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        throw new Error('تم إغلاق نافذة تسجيل الدخول عبر Google قبل إتمام العملية.');
      }
      if (code === 'auth/unauthorized-domain') {
        throw new Error(
          'هذا النطاق غير مصرح به في Firebase Authentication. يرجى إضافة النطاق إلى Authorized domains من Firebase Console.'
        );
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'مزود تسجيل الدخول عبر Google غير مفعل في Firebase Console (Authentication -> Sign-in method -> Google).'
        );
      }
      if (code === 'auth/network-request-failed') {
        throw new Error('تعذر الاتصال بخوادم Google. يرجى التحقق من اتصال الإنترنت.');
      }
      throw err;
    }
  };

  const loginWithEmail = async (email: string, password: string): Promise<{ isAdmin: boolean }> => {
    try {
      const res = await signInWithEmailAndPassword(auth, email.trim(), password);
      const prof = await ensureUserProfile(res.user, 'password');
      setProfile(prof);
      const emp = await fetchEmployeeSession(res.user);
      if (emp?.roleId === 'super_admin') {
        await seedInitialStoreCatalog(emp).catch(() => {});
        await syncDemoCatalogProducts(emp).catch(() => {});
      }
      setEmployee(emp);
      pushToast('success', 'تم تسجيل الدخول بنجاح.');
      return { isAdmin: Boolean(emp) };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'مزود البريد الإلكتروني وكلمة المرور غير مفعل بعد في Firebase Console. يرجى تفعيله أو استخدام تسجيل الدخول عبر Google.'
        );
      }
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      }
      throw err;
    }
  };

  const registerWithEmail = async (fullName: string, email: string, password: string) => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(res.user, { displayName: fullName.trim() });
      await ensureUserProfile(res.user, 'password', fullName.trim());
      await sendEmailVerification(res.user).catch(() => {});
      pushToast('success', 'تم إنشاء حسابك وإرسال رابط تفعيل إلى بريدك الإلكتروني.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'يرجى من مالك المشروع تفعيل مزود Email/Password من Firebase Console (Authentication -> Sign-in method)، أو التسجيل عبر Google.'
        );
      }
      if (code === 'auth/email-already-in-use') {
        throw new Error('هذا البريد الإلكتروني مسجل مسبقاً.');
      }
      if (code === 'auth/weak-password') {
        throw new Error('كلمة المرور ضعيفة؛ استخدم 6 أحرف على الأقل.');
      }
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
    pushToast('info', 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.');
  };

  const logout = async () => {
    hydrationRunIdRef.current += 1;
    await signOut(auth);
    setEmployee(null);
    setProfile(null);
    pushToast('info', 'تم تسجيل الخروج بنجاح.');
  };

  const refreshProfile = async () => {
    if (!user) return;
    const providerId = user.providerData.some((p) => p.providerId === 'google.com')
      ? 'google'
      : 'password';
    const prof = await ensureUserProfile(user, providerId);
    setProfile(prof);
    const emp = await fetchEmployeeSession(user);
    setEmployee(emp);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        employee,
        authReady,
        firebaseConnected,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
