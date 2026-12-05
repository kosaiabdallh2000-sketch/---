import React, { useState } from 'react';
import { KeyRound, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { acceptStaffInvitation } from '../../services/adminService';
import { useStore } from '../../store/useStore';
import { GoogleLogo } from '../AuthPages';

export function AdminLoginPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, employee, loginWithGoogle, loginWithEmail, refreshProfile } = useAuth();
  const { pushToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (user && employee) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 text-center space-y-4">
          <Shield className="w-10 h-10 text-[#5B148C] mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#15111E]">
            تم التحقق من صلاحيتك الإدارية
          </h1>
          <p className="text-sm text-[#5A546B]">
            مرحباً {employee.fullName} — جاهز للدخول إلى لوحة الإدارة.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="w-full h-11 rounded-lg bg-[#5B148C] text-white text-sm font-semibold"
          >
            فتح لوحة التحكم
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-1.5">
          <div className="w-11 h-11 rounded-xl bg-[#5B148C]/10 text-[#5B148C] mx-auto flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#15111E]">
            بوابة إدارة متجر إيلين
          </h1>
          <p className="text-xs text-[#5A546B]">
            دخول مغلق للمالك والموظفين المصرّح لهم فقط
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await loginWithGoogle();
              await refreshProfile();
              onNavigate('/admin');
            } catch (err) {
              pushToast('error', err instanceof Error ? err.message : 'تعذر تسجيل الدخول.');
            } finally {
              setBusy(false);
            }
          }}
          className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 disabled:opacity-50"
        >
          <GoogleLogo className="w-4 h-4 shrink-0 bg-white rounded-full p-0.5" />
          <span>دخول الإدارة عبر Google</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#5A546B]">
          <div className="h-px flex-1 bg-[#E6E4EE]" />
          <span>أو بالبريد الإداري</span>
          <div className="h-px flex-1 bg-[#E6E4EE]" />
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await loginWithEmail(email, password);
              await refreshProfile();
              onNavigate('/admin');
            } catch (err) {
              pushToast('error', err instanceof Error ? err.message : 'بيانات غير صحيحة.');
            } finally {
              setBusy(false);
            }
          }}
          className="space-y-3"
        >
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@eileen.store"
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-end"
          />
          <input
            type="password"
            required
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-end"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full h-10 rounded-lg border border-[#E6E4EE] hover:bg-[#F3F2F7] text-sm font-semibold"
          >
            دخول بالبريد وكلمة المرور
          </button>
        </form>

        <div className="pt-3 border-t border-[#E6E4EE] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => onNavigate('/admin/accept-invite')}
            className="text-[#5B148C] font-semibold hover:underline"
          >
            تفعيل دعوة موظف جديد
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-[#5A546B] hover:text-[#15111E]"
          >
            العودة للمتجر
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminAcceptInvitePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, loginWithGoogle, refreshProfile } = useAuth();
  const { pushToast } = useStore();
  const [inviteId, setInviteId] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      pushToast('error', 'سجل الدخول أولاً بنفس البريد الإلكتروني المدعو.');
      return;
    }
    setBusy(true);
    try {
      await acceptStaffInvitation({ user, inviteId: inviteId.trim(), inviteCode: inviteCode.trim() });
      await refreshProfile();
      pushToast('success', 'تم تفعيل حسابك الوظيفي بنجاح.');
      onNavigate('/admin');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'تعذر تفعيل الدعوة.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4">
        <div className="text-center space-y-1">
          <KeyRound className="w-8 h-8 text-[#5B148C] mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#15111E]">
            تفعيل دعوة موظف
          </h1>
          <p className="text-xs text-[#5A546B]">
            {user ? `مسجل حالياً: ${user.email}` : 'يرجى تسجيل الدخول بالبريد المدعو أولاً'}
          </p>
        </div>

        {!user && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await loginWithGoogle();
              } catch (err) {
                pushToast('error', err instanceof Error ? err.message : 'تعذر تسجيل الدخول عبر Google.');
              } finally {
                setBusy(false);
              }
            }}
            className="w-full h-10 rounded-lg border border-[#D4D0E2] bg-white hover:bg-[#FAFAFC] text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <GoogleLogo className="w-4 h-4 shrink-0" />
            <span>تسجيل الدخول عبر Google</span>
          </button>
        )}

        <form onSubmit={handleAccept} className="space-y-3">
          <input
            required
            dir="ltr"
            value={inviteId}
            onChange={(e) => setInviteId(e.target.value)}
            placeholder="معرف الدعوة (inv_...)"
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm font-mono text-end"
          />
          <input
            required
            dir="ltr"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="رمز الدعوة (EIL-...)"
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm font-mono uppercase text-end"
          />
          <button
            type="submit"
            disabled={busy || !user}
            className="w-full h-10 rounded-lg bg-[#5B148C] text-white text-sm font-semibold disabled:opacity-50"
          >
            {busy ? 'جاري التفعيل...' : 'تفعيل الانضمام للإدارة'}
          </button>
        </form>
      </div>
    </div>
  );
}
