import { ArrowDown, ArrowUpRight } from "lucide-react";
import { type CSSProperties } from "react";
import { CinematicBackdrop, type CinematicSlide } from "@/components/ui/CinematicBackdrop";
import { PortfolioHeroVideo } from "./PortfolioHeroVideo";
import type { Locale } from "@/lib/i18n/types";
import type { PortfolioHeroSettings } from "@/lib/types";
import { heroHeightStyle, heroTextEffect, PORTFOLIO_HERO_BUILTIN_COPY, resolvePortfolioHero, type HeroTextEffect, type PageHeroSettings } from "@/lib/page-settings";

interface Props {
  locale: Locale;
  background: string;
  /** The photographic sequence behind the headline (3–4 related frames). */
  slides?: CinematicSlide[];
  /** Auto-advance in ms (0 = still). */
  intervalMs?: number;
  /** Legibility scrim strength, 0–100. */
  scrim?: number;
  heroControls: PageHeroSettings;
  /**
   * Copy overrides from the page manager; empty values keep the CMS defaults.
   * The headline is edited as two lines — the second one is the gold line, so
   * saving only the first never silently removes it.
   */
  copy?: {
    eyebrow?: string;
    /** برچسب کوچک بالای تیتر — empty keeps the CMS default. */
    kicker?: string;
    titleLine1Fa?: string;
    titleLine1En?: string;
    titleLine2Fa?: string;
    titleLine2En?: string;
    subtitle?: string;
    /** Rail badge + index chip; empty keeps the shipped labels. */
    badge?: string;
    index?: string;
    /** هالهٔ نور پشت تیتر — the panel can switch it off. */
    glow?: boolean;
    /** Button labels + targets; empty strings keep the shipped ones. */
    primary?: { label?: string; href?: string };
    secondary?: { label?: string; href?: string };
    /** نمایش متن — the headline's entrance; absent keeps the shipped one. */
    effect?: HeroTextEffect;
  };
  video: { src: string; poster: string; caption?: string };
  /** تنظیمات ظاهری از CMS — اگر ارسال نشود مقادیر پیش‌فرض استفاده می‌شود */
  settings?: PortfolioHeroSettings;
  /** Extra flow clearance for the isolated migration preview only. */
  previewOnly?: boolean;
}

/**
 * The studio's cover. Exclusive to /portfolio; never used for an artist's page.
 *
 * Composition: a cinematic split — one editorial column (headline, copy, actions)
 * beside a full-height film panel that bleeds to the plate's inline-end edge.
 * The photograph stays a dimmed backdrop so the typography — not the photo —
 * carries the page.
 */
export function PortfolioHero({ locale, background, slides, intervalMs, scrim, heroControls, copy, video, settings, previewOnly = false }: Props) {
  const fa = locale === "fa";
  const videoOffsetLeft = resolvePortfolioHero(settings).videoOffsetLeft;

  /* Page-manager copy wins; otherwise the shipped built-in text. */
  const builtin = PORTFOLIO_HERO_BUILTIN_COPY;
  const eyebrow = copy?.eyebrow || (fa ? builtin.eyebrowFa : builtin.eyebrowEn);
  const kicker = copy?.kicker || (fa ? builtin.kickerFa : builtin.kickerEn);
  const titleLine1 = (fa ? copy?.titleLine1Fa : copy?.titleLine1En) || (fa ? builtin.titleLine1Fa : builtin.titleLine1En);
  const titleLine2 = (fa ? copy?.titleLine2Fa : copy?.titleLine2En) || (fa ? builtin.titleLine2Fa : builtin.titleLine2En);
  const desc = copy?.subtitle || (fa ? builtin.descFa : builtin.descEn);

  const effect = heroTextEffect(copy?.effect);

  /*
   * Cinematic stagger: every text beat rises in sequence after the headline
   * effect fires. «بدون افکت» in the panel keeps the whole column still.
   */
  const cinematic = copy?.effect !== "none";
  const stag = (delay: number) => ({
    className: cinematic ? "anim-fade-up" : "",
    style: (cinematic ? { animationDelay: `${delay}ms` } : undefined) as CSSProperties | undefined,
  });

  /* The panel's saved min-height wins; with none set, the cover fills the viewport. */
  const heightStyle: CSSProperties | undefined =
    heroHeightStyle(heroControls) ??
    ({
      "--hero-min-height-mobile": "100svh",
      "--hero-min-height-desktop": "100svh",
    } as CSSProperties);

  return (
    <section
      data-portfolio-hero
      data-hero
      className="hero-managed-height relative isolate flex flex-col px-3 pb-3 pt-[calc(var(--header-h-mobile)+0.75rem)] sm:px-4 sm:pb-4 md:px-5 md:pt-[calc(var(--header-h)+1.25rem)] lg:px-6 lg:pb-6"
      style={{ ...heightStyle, ...(previewOnly ? { marginBlockEnd: "2rem" } : {}) }}
    >
      {/* ── The plate: the photograph sequence hangs inside a gilt gallery frame ── */}
      <div className="portfolio-hero-plate relative isolate flex min-h-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-[#e4cba4]/45 bg-[#0d1512] text-white shadow-[0_36px_80px_-44px_rgba(13,21,18,0.65),inset_0_0_0_1px_rgba(255,255,255,0.08)] sm:rounded-[28px] lg:rounded-[34px]">
        {/* ── Backdrop: a short sequence of related photographs ── */}
        <CinematicBackdrop
          slides={slides?.length ? slides : [{ src: background }]}
          scrim="light"
          tint={scrim}
          focusX={heroControls.focusX}
          focusY={heroControls.focusY}
          priority
          interval={intervalMs ?? 7000}
        />
        {/* هاله — a soft halo behind the headline; off means no halo at all. */}
        {copy?.glow !== false && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-0 w-[70%] bg-[radial-gradient(60%_55%_at_25%_45%,rgba(143,208,196,0.16)_0%,rgba(13,21,18,0)_70%)]"
          />
        )}

        {/* ── Top editorial rail: matches SectionEditorialRail width & alignment ── */}
        <div className="container-x relative px-5 pt-6 sm:px-8 md:px-10 md:pt-8">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#e4cba4]/40 bg-[#0d1512]/65 px-4 py-1.5 shadow-[0_12px_28px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden>
                <span className="absolute h-2.5 w-2.5 rotate-45 rounded-[2px] border border-[#e4cba4]/80 bg-[#e4cba4]/25" />
                <span className="h-1 w-1 rotate-45 bg-[#e4cba4] shadow-[0_0_8px_rgba(228,203,164,0.95)]" />
              </span>
              <span className="h-px w-6 shrink-0 bg-gradient-to-l from-[#8fd0c4]/85 to-[#e4cba4]/80" aria-hidden />
              <p className={`text-[15px] font-semibold text-[#8fd0c4] ${fa ? "tracking-normal" : "uppercase tracking-[0.14em]"}`}>
                {eyebrow}
              </p>
              <span className="hidden h-1 w-1 shrink-0 rounded-full bg-[#8fd0c4]/75 sm:inline-block" aria-hidden />
            </div>

            <div className="hidden items-center gap-3 sm:flex" aria-hidden>
              <span className="h-px w-10 bg-gradient-to-l from-white/20 to-[#e4cba4]/60" />
              <span className={`rounded-full bg-[#0d1512]/45 px-2.5 py-0.5 text-[11px] font-medium text-[#f5efe1]/85 backdrop-blur-sm ${fa ? "tracking-normal" : "uppercase tracking-[0.2em]"}`}>
                {copy?.badge || (fa ? "آتلیه رزی · آثار منتخب" : "Rosie Atelier · Selected Works")}
              </span>
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#e4cba4]/40 bg-[#0d1512]/60 px-3 text-[11px] font-semibold tabular-nums text-[#e4cba4] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rotate-45 bg-[#e4cba4]" />
                {copy?.index || (fa ? "۰۱" : "01")}
              </span>
            </div>

            {/* Delicate gradient bottom rule */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#e4cba4]/45 to-transparent"
            />
          </div>
        </div>

        <div className="container-x relative flex flex-1 flex-col justify-center px-5 pb-9 pt-6 sm:px-8 md:px-10 md:pb-12 md:pt-8 lg:pb-10">
          <div className="portfolio-hero-grid">
            {/* ── Editorial column: kicker, headline, copy and actions as one voice ── */}
            <div className={`portfolio-hero-copy min-w-0 ${effect.wrapper}`}>
              {/* Kicker: the discipline trio the whole page is about. */}
              <p
                className={`portfolio-hero-kicker ${stag(0).className} ${fa ? "" : "uppercase tracking-[0.14em]"}`}
                style={stag(0).style}
              >
                <span className="inline-flex items-center gap-2.5 rounded-full border border-[#e4cba4]/45 bg-[#0d1512]/60 py-1.5 ps-3 pe-4 shadow-[0_12px_28px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md">
                  <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden>
                    <span className="absolute h-2.5 w-2.5 rotate-45 rounded-[2px] border border-[#e4cba4]/80 bg-[#e4cba4]/25" />
                    <span className="h-1 w-1 rotate-45 bg-[#e4cba4] shadow-[0_0_8px_rgba(228,203,164,0.95)]" />
                  </span>
                  <span className="h-px w-6 shrink-0 bg-gradient-to-l from-[#8fd0c4]/85 to-[#e4cba4]/80" aria-hidden />
                  <span className="text-sm font-semibold text-[#e4cba4] sm:text-base">{kicker}</span>
                </span>
              </p>

              <h1
                className={`public-hero-title mt-4 whitespace-nowrap text-balance font-display text-[clamp(2.15rem,6.4vw,5rem)] leading-[1.1] tracking-tight text-white [text-shadow:0_10px_44px_rgba(0,0,0,0.55)] ${stag(120).className}`}
                style={stag(120).style}
              >
                {titleLine1}
                {titleLine2 && (
                  <span className="text-[#e4cba4]"> {titleLine2}</span>
                )}
              </h1>

              {/* Rhythm rule: a fine gilt hairline separates the headline from the prose. */}
              <span
                aria-hidden
                className={`mt-7 block h-px w-16 bg-gradient-to-l from-[#e4cba4]/80 via-[#e4cba4]/35 to-transparent sm:w-20 md:mt-8 ${stag(240).className}`}
                style={stag(240).style}
              />
              <p
                className={`public-hero-copy mt-6 max-w-[46ch] text-[17px] leading-9 text-white/70 md:text-lg ${stag(360).className}`}
                style={stag(360).style}
              >
                {desc}
              </p>

              <div
                className={`public-hero-actions mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5 ${stag(480).className}`}
                style={stag(480).style}
              >
                <a
                  href={copy?.primary?.href || "#works"}
                  className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#0f6d61] px-7 text-sm font-semibold text-white shadow-[0_14px_34px_-18px_rgba(15,109,97,0.85)] transition-colors hover:bg-[#128275] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {copy?.primary?.label || (fa ? "کشف آثار و پروژه‌ها" : "Explore the work")}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 rtl-flip" aria-hidden />
                </a>
                <a
                  href={copy?.secondary?.href || "#about"}
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/20 px-6 text-sm text-white/85 transition-colors hover:border-white/40 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {copy?.secondary?.label || (fa ? "آشنایی با مدرس" : "Meet the instructor")}
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </div>

            {/* ── The film: the opposite column, the left in Persian ── */}
            <div className="portfolio-hero-video-column">
              <PortfolioHeroVideo
                src={video.src}
                poster={video.poster}
                caption={video.caption}
                locale={locale}
                offsetLeft={videoOffsetLeft}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
