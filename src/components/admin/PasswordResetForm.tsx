"use client";

import { useState } from "react";
import { Frame, Lock, AlertCircle } from "lucide-react";
import { updatePassword } from "@/lib/supabase/auth";

/** فرم «تنظیم رمز جدید» بعد از کلیک روی لینک بازیابی ایمیل. */
export function PasswordResetForm({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("رمز باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (password !== confirm) {
      setError("دو رمز یکسان نیستند.");
      return;
    }
    setLoading(true);
    const result = await updatePassword(password);
    setLoading(false);
    if (!result.ok) {
      setError("ذخیره‌ی رمز انجام نشد. دوباره تلاش کنید یا لینک بازیابی را دوباره بگیرید.");
      return;
    }
    onDone();
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background py-2.5 pr-10 pl-3 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1e2230] text-white shadow-medium">
            <Frame className="h-7 w-7" />
          </div>
          <div className="text-center">
            <h1 className="text-lg font-bold text-foreground">تنظیم رمز جدید</h1>
            <p className="text-sm text-muted">رمز جدید پنل مدیریت را وارد کنید</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-medium">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="new-password" className="block text-sm font-medium text-foreground">
                رمز جدید
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirm-password" className="block text-sm font-medium text-foreground">
                تکرار رمز جدید
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-error/10 px-3 py-2.5 text-sm text-error">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password || !confirm}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1e2230] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a3045] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "در حال ذخیره…" : "ذخیره رمز و ورود به پنل"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
