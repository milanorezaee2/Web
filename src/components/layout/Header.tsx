"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth, useLocale } from "@/components/providers/AppProviders";
import SiteImage from "@/components/ui/SiteImage";
import { SignOutButton } from "@/components/profile/SignOutButton";
import { cn, href } from "@/lib/utils";
import { Logo } from "./Logo";
import { DEFAULT_HEADER_CONTENT, resolveHeaderContent, type HeaderContent } from "@/lib/site-chrome-content";
import { portfolioContentHref } from "@/lib/portfolio-page-content";

/** The announcement strip publishes its height; the header docks under it. */
function announceHeight(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--announce-h");
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Site header.
 *
 * After the storefront was retired the public site is the academy and the
 * studio portfolio, so the navigation is exactly those two destinations.
 */
export function Header({ settings }: { settings?: HeaderContent }) {
  const { locale } = useLocale();
  const headerCopy = resolveHeaderContent(settings ?? DEFAULT_HEADER_CONTENT);
  const pathname = usePathname();
  const { user } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [accountMenu, setAccountMenu] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  /*
   * Two tones, and the switch is the hero itself — not a scroll threshold.
   *
   * While the hero still fills the strip the bar floats over the photograph
   * and writes in white: through the whole height of the cover, however far
   * the visitor has scrolled into it. Only when the hero's bottom edge passes
   * under the bar does it come back to its solid jade-on-ivory self: same
   * glass, same ink, same hairlines.
   *
   * The measurement is taken from the page, so it follows whatever height the
   * hero is given in the panel: every element that opens a page with a cover
   * is marked `data-hero`.
   *
   * Routes without a cover are solid from the first pixel — there is nothing
   * but paper under them, so white type would vanish.
   */
  const headerRef = useRef<HTMLElement | null>(null);
  /*
   * The first paint already knows which routes open on a cover, so the white
   * tone is never a beat late on a hero. The measurement then takes over and
   * holds it for the hero's whole height.
   */
  const [heroBelow, setHeroBelow] = useState(() => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return true;
    return (
      (parts[0] === "portfolio" || parts[0] === "academy") &&
      parts[1] !== "category" &&
      parts[2] !== "live" &&
      parts[2] !== "broadcast"
    );
  });
  const overPhoto = heroBelow && !mobile;

  useEffect(() => {
    let ticking = false;
    const measure = () => {
      const scrolledNow = window.scrollY > 24;
      setScrolled(scrolledNow);

      /*
       * The bar is drawn over the hero while any part of the hero is still
       * behind it. The header's own height plus the space it floats below the
       * announcement strip is the threshold: the moment the cover's bottom edge
       * rises above that line, the bar is standing on paper and turns solid.
       */
      const hero = document.querySelector("[data-hero]");
      if (!hero) {
        setHeroBelow(false);
        return;
      }
      const barHeight = headerRef.current?.offsetHeight ?? 64;
      const strip = scrolledNow ? 0 : announceHeight();
      const threshold = window.scrollY + barHeight + strip;
      const heroBottom = hero.getBoundingClientRect().bottom + window.scrollY;
      setHeroBelow(heroBottom > threshold + 1);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        measure();
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    setMobile(false);
    setAccountMenu(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountMenu) return;
    const onDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountMenu(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountMenu(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountMenu]);

  const links = headerCopy.links.map((link) => ({
    key: link.id,
    label: link.label[locale],
    href: portfolioContentHref(locale, link.href, "/portfolio"),
  })).filter((link) => link.label.trim());

  return (
    <>
      <header
        ref={headerRef}
        /*
         * The bar lives in the flow above the header, so while the page is at
         * the top the header waits below it. Once the visitor scrolls past the
         * bar the header docks to the very top instead of leaving a gap.
         */
        style={{ top: scrolled || mobile ? 0 : "var(--announce-h, 0px)" }}
        data-header-tone={overPhoto ? "photo" : "solid"}
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "site-header fixed inset-x-0 z-[70] transition-[top,background-color,border-color,box-shadow,backdrop-filter] duration-300",
          overPhoto ? "border-b border-transparent bg-transparent" : "glass border-b border-border/70 shadow-[0_1px_0_0_var(--border)]",
        )}
      >
        {/* Over a photograph: a whisper of shade, so white type always reads. */}
        {overPhoto && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%+2.5rem)] bg-gradient-to-b from-[#0a0d13]/45 via-[#0a0d13]/18 to-transparent"
          />
        )}
        <div
          className={cn(
            "site-header__inner container-x flex items-center justify-between gap-4 sm:gap-6",
            "h-14 sm:h-[var(--header-h)]",
          )}
        >
          <Link
            href={portfolioContentHref(locale, headerCopy.brandHref, "/portfolio")}
            className={cn(
              "header-logo-frame group inline-flex shrink-0 items-center gap-2.5 rounded-full px-4 py-1.5 transition-transform duration-300",
              "hover:-translate-y-px",
            )}
            aria-label={`${headerCopy.brandName}${headerCopy.brandStudio}`}
          >
            <div className="header-logo-pill" />
            <span
              aria-hidden
              className={cn(
                "header-logo-diamond hidden h-2 w-2 shrink-0 rotate-45 rounded-[2px] transition-transform duration-300 group-hover:scale-125 sm:inline-block",
                "bg-[#b68d54] shadow-[0_0_8px_rgba(182,141,84,0.5)]",
              )}
            />
            {overPhoto && headerCopy.photoLogoSrc !== DEFAULT_HEADER_CONTENT.photoLogoSrc ? (
              headerCopy.photoLogoSrc ? <SiteImage src={headerCopy.photoLogoSrc} alt="" width={137} height={35} className="site-header__hero-logo transition-transform duration-300 group-hover:scale-[1.02]" /> : null
            ) : (
              <Logo
                motion
                tone={overPhoto ? "photo" : "paper"}
                name={headerCopy.brandName}
                studio={headerCopy.brandStudio}
                ariaLabel={`${headerCopy.brandName}${headerCopy.brandStudio}`}
                className="text-[18px] font-medium transition-transform duration-300 text-foreground group-hover:scale-[1.02]"
              />
            )}
          </Link>

          <nav
            aria-label={headerCopy.navigationLabel[locale]}
            className={cn(
              "hidden lg:flex items-center gap-1.5 rounded-full border p-1.5 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300",
              overPhoto
                ? "border-white/30 bg-white/40 backdrop-blur-xl shadow-[0_14px_32px_-14px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.9)]"
                : "border-white/30 bg-white/40 backdrop-blur-xl shadow-[0_12px_28px_-16px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.9)]",
            )}
          >
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.key}
                  href={l.href}
                  className={cn(
                    "header-nav-btn group/nav inline-flex items-center gap-2 rounded-full border font-semibold tracking-tight transition-all duration-300 hover:-translate-y-px",
                    active
                      ? "border-[#e4cba4]/55 bg-gradient-to-b from-[#128275] to-[#0f6d61] text-white shadow-[0_10px_22px_-10px_rgba(15,109,97,0.78),inset_0_1px_0_rgba(255,255,255,0.2)] hover:from-[#159384] hover:to-[#0f6d61]"
                      : "border-border/75 bg-background/60 text-foreground hover:border-[#c9a25e]/60 hover:bg-[#e4cba4]/20 hover:text-accent hover:shadow-[0_8px_18px_-12px_rgba(182,141,84,0.45)]",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] transition-all duration-300 group-hover/nav:scale-125",
                      active
                        ? "bg-[#e4cba4] shadow-[0_0_8px_rgba(228,203,164,0.95)]"
                        : "bg-accent/45 group-hover/nav:bg-[#b68d54]",
                    )}
                  />
                  <span>{l.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenu((open) => !open)}
                  aria-label={headerCopy.accountLabel[locale]}
                  aria-haspopup="menu"
                  aria-expanded={accountMenu}
                  className={cn(
                    "flex h-10 items-center gap-1.5 rounded-full border ps-1.5 pe-2.5 backdrop-blur-xl transition-all duration-300",
                    "border-white/30 bg-white/40 backdrop-blur-xl text-foreground-secondary hover:border-white/50 hover:bg-white/50 hover:text-foreground",
                  )}
                >
                  <span className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold uppercase select-none",
                    "bg-accent text-white ring-1 ring-[#e4cba4]/50",
                  )}>
                    {user.name.trim().charAt(0)}
                  </span>
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", accountMenu && "rotate-180")} />
                </button>

                {accountMenu && (
                  <div
                    role="menu"
                    className="absolute end-0 top-[calc(100%+0.5rem)] w-60 origin-top overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-medium anim-scale-fade"
                  >
                    <div className="border-b border-border px-3 pb-2.5 pt-1">
                      <p className="truncate text-sm font-medium">{user.name}</p>
                      <p className="truncate text-caption text-foreground-secondary" dir="ltr">{user.email}</p>
                    </div>
                    {/* The panel is intentionally not linked from the public UI; reach it by URL only. */}
                    <div className="border-t border-border pt-1.5">
                      <SignOutButton variant="menu" label={headerCopy.signOutLabel[locale]} />
                    </div>
                  </div>
                )}
              </div>
            ) : headerCopy.showLogin ? (
              <Link
                href={href(locale, "/login")}
                aria-label={headerCopy.loginLabel[locale]}
                title={headerCopy.loginLabel[locale]}
                className={cn(
                  "hidden sm:inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium backdrop-blur-xl transition-all duration-300",
                  "border-white/30 bg-white/40 backdrop-blur-xl text-foreground hover:border-white/50 hover:bg-white/50",
                )}
              >
                <User className="h-[16px] w-[16px]" />
                <span className="hidden md:inline">{headerCopy.loginLabel[locale]}</span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setMobile((m) => !m)}
              aria-label={mobile ? headerCopy.closeMenuLabel[locale] : headerCopy.menuLabel[locale]}
              aria-expanded={mobile}
              className={cn(
                "lg:hidden flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-300",
                "border-white/30 bg-white/40 backdrop-blur-xl text-foreground hover:border-white/50 hover:bg-white/50",
              )}
            >
              {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} links={links} settings={headerCopy} />
    </>
  );
}

function MobileMenu({ open, onClose, links, settings }: {
  open: boolean;
  onClose: () => void;
  links: { key: string; label: string; href: string }[];
  settings: HeaderContent;
}) {
  const { locale } = useLocale();
  const { user } = useAuth();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div
      /* Below the announcement bar, so the strip stays readable and clickable. */
      style={{ top: "var(--announce-h, 0px)" }}
      className={cn("fixed inset-x-0 bottom-0 z-[65] lg:hidden transition-opacity duration-300", open ? "opacity-100" : "pointer-events-none opacity-0")}
      aria-hidden={!open}
    >
      <div className="absolute inset-0 bg-background pt-[var(--header-h)] overflow-y-auto">
        <div className="container-x pb-[max(3rem,env(safe-area-inset-bottom))] pt-4">
          <nav className="flex flex-col">
            {links.map((l, i) => (
              <Link
                key={l.key}
                href={l.href}
                onClick={onClose}
                className="flex items-center justify-between border-b border-border py-4 font-display text-h2 text-foreground anim-fade-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {l.label}
                <span className="text-muted text-caption tabular">0{i + 1}</span>
              </Link>
            ))}
            {user ? (
              <Link onClick={onClose} href={portfolioContentHref(locale, settings.accountHref, "/academy")} className="flex items-center justify-between border-b border-border py-4 font-display text-h2 text-foreground">
                {settings.accountLabel[locale]}
              </Link>
            ) : settings.showLogin ? (
              <Link
                onClick={onClose}
                href={href(locale, "/login")}
                className="flex items-center justify-between border-b border-border py-4 font-display text-h2 text-foreground"
              >
                {settings.loginLabel[locale]}
              </Link>
            ) : null}
          </nav>

          {user && (
            <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-border p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-caption text-foreground-secondary" dir="ltr">{user.email}</p>
              </div>
              <SignOutButton size="sm" label={settings.signOutLabel[locale]} />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
