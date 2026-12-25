"use client";

import { Eye, Info, Video } from "lucide-react";
import type { PortfolioHeroSettings } from "@/lib/types";
import { PortfolioHeroVideo } from "@/components/portfolio/PortfolioHeroVideo";
import { useLocale } from "@/components/providers/AppProviders";

interface Props {
  settings: PortfolioHeroSettings;
  onChange: (s: PortfolioHeroSettings) => void;
  /** The film the hero plays right now — the same resolver the page uses. */
  film?: { src: string; poster: string; captionFa?: string; captionEn?: string };
}

/**
 * «ظاهر هیرو» — the only live layout control left on the portfolio hero is the
 * video frame's offset; the instructor card was replaced by the founder dossier
 * («بخش‌ها و محتوا → معرفی»), so this manager edits just the film frame.
 */
export function PortfolioHeroManager({ settings, onChange, film }: Props) {
  const { locale } = useLocale();
  const set = <K extends keyof PortfolioHeroSettings>(k: K, v: PortfolioHeroSettings[K]) =>
    onChange({ ...settings, [k]: v });

  const src = film?.src || "/videos/academy/preview.mp4";
  const poster = film?.poster || "/images/portfolios/pf-process.jpg";
  const caption = locale === "fa" ? film?.captionFa : film?.captionEn;

  return (
    <div className="space-y-6">
      {/* ── سرصفحه ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#e5e7eb] bg-white px-6 py-5">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">ظاهر هیرو صفحه پورتفولیو</h2>
          <p className="mt-0.5 text-sm text-[#6b7280]">
            جایگاه قاب فیلم در هیرو{" "}
            <code className="rounded bg-[#f3f4f6] px-1.5 py-0.5 text-xs">/portfolio</code>
          </p>
        </div>
        <a
          href="/portfolio"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] px-3 py-1.5 text-xs font-medium text-[#374151] transition hover:bg-[#f9fafb]"
        >
          <Eye className="h-3.5 w-3.5" />
          پیش‌نمایش صفحه
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* ── پنل چپ: فرم ── */}
        <div className="space-y-5">
          <div className="rounded-xl border border-[#e5e7eb] bg-white">
            <div className="flex items-center gap-2.5 border-b border-[#f3f4f6] px-5 py-3.5">
              <Video className="h-4 w-4 text-[#6366f1]" />
              <h3 className="text-sm font-semibold text-[#111827]">موقعیت قاب فیلم</h3>
            </div>
            <div className="space-y-4 p-5">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#374151]">
                  جابه‌جایی قاب فیلم (پیکسل)
                </label>
                <p className="text-[11px] text-[#6b7280]">
                  قاب فیلم را به سمت چپ می‌برد. صفر یعنی جای پیش‌فرض.
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={10}
                    value={settings.videoOffsetLeft}
                    onChange={(e) => set("videoOffsetLeft", Number(e.target.value))}
                    className="flex-1 accent-[#6366f1]"
                  />
                  <span className="w-14 rounded-lg border border-[#e5e7eb] bg-white px-2 py-1.5 text-center text-sm tabular-nums text-[#111827]">
                    {settings.videoOffsetLeft}px
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-[#eff6ff] px-3 py-2.5 text-xs text-[#1d4ed8]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                فقط در نمایشگرهای بزرگ اثر دارد؛ در موبایل قاب خودکار وسط می‌نشیند.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e5e7eb] bg-white p-5">
            <h3 className="text-sm font-semibold text-[#111827]">سایر تنظیمات هیرو</h3>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#6b7280]">
              متن، افکت، دکمه‌ها و فیلم هیرو در تب «هیرو سینمایی» ویرایش می‌شوند؛ محتوای معرفی
              بنیان‌گذار در تب «بخش‌ها و محتوا» مدیریت می‌شود.
            </p>
          </div>
        </div>

        {/* ── پنل راست: پیش‌نمایش قاب فیلم ── */}
        <div className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h,56px)+1rem)] space-y-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#9ca3af]">
              پیش‌نمایش قاب فیلم
            </p>
            <div className="overflow-hidden rounded-lg bg-[#1a2330] p-3">
              <PortfolioHeroVideo
                src={src}
                poster={poster}
                locale={locale}
                caption={caption}
                offsetLeft={settings.videoOffsetLeft}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-[#e5e7eb] bg-white p-3 text-[11px] text-[#374151]">
              <p className="font-medium text-[#111827]">خلاصه تنظیمات</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                <span className="text-[#9ca3af]">آفست ویدئو</span>
                <span>{settings.videoOffsetLeft}px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
