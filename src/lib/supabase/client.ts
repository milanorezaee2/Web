/**
 * ── Supabase client ──────────────────────────────────────────────────────────
 *
 * جایگزین بک‌اند PHP: مرورگر مستقیم با Supabase حرف می‌زند (همان معماری capital).
 * اگر متغیرهای محیطی تنظیم نشده باشند، `supabase` برابر null می‌ماند و برنامه
 * به همان مسیر قدیمی `/api/...` برمی‌گردد — یعنی هیچ‌چیز نمی‌شکند.
 *
 * متغیرهای لازم (در فایل `.env` هنگام build):
 *   VITE_SUPABASE_URL=https://xxxx.supabase.co
 *   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   (یا کلید قدیمی anon)
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function readEnv(name: string): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return (env[name] || "").trim();
}

export const SUPABASE_URL = readEnv("VITE_SUPABASE_URL");
export const SUPABASE_KEY =
  readEnv("VITE_SUPABASE_PUBLISHABLE_KEY") || readEnv("VITE_SUPABASE_ANON_KEY");

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
      global: { headers: { "x-application-name": "rosie-atelier" } },
    })
  : null;

/**
 * لینک «بازیابی رمز» از ایمیل، کاربر را به صفحهٔ اصلی سایت می‌آورد. هر جا که
 * Supabase نشست بازیابی را بپذیرد، کاربر را به فرم «رمز جدید» پنل مدیریت می‌فرستیم.
 */
if (supabase && typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((event) => {
    if (event !== "PASSWORD_RECOVERY") return;
    if (new URLSearchParams(window.location.search).get("reset") === "1") return;
    window.location.replace("/admin/fa?reset=1");
  });
}


/** نام جدول‌ها و باکت‌ها در یک جا — مطابق فایل migration */
export const TABLES = {
  content: "rosie_content",
  profiles: "rosie_profiles",
  reservations: "rosie_reservations",
  webinarRooms: "rosie_webinar_rooms",
} as const;

export const MEDIA_BUCKET = "rosie-media";
/** باکت خصوصی: کتاب‌های PDF و هر چیزی که نباید عمومی باشد */
export const PRIVATE_BUCKET = "rosie-private";
export const CONTENT_ROW_ID = "site";
export const CONTENT_COLUMN = "state_json";
