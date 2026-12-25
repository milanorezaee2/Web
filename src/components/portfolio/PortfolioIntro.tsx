import Image from "@/components/ui/SiteImage";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { StatCounter } from "@/components/ui/StatCounter";
import { DEFAULT_PORTFOLIO_PROFILE, portfolioContentHref, type PortfolioProfileContent } from "@/lib/portfolio-page-content";
import type { Locale } from "@/lib/i18n/types";
import { cn, t } from "@/lib/utils";
import { localizedCopy, type PageSectionCopy } from "@/lib/page-settings";
import { Quote } from "lucide-react";

/**
 * The founder's introduction — an editorial dossier:
 *
 *   rail       a sticky identity plate: the eyebrow rail, the circular
 *              portrait, the name and byline, the counters and the academy
 *              bridge — everything that says *who* she is, always in view
 *   plate      the manifesto set inside the column as an ink panel over the
 *              lattice motif the studio works in
 *   ۰۱ درباره  the biography as a reading column — drop-capped lead, method
 *             paragraph, the founder's own voice, then the field notes as
 *             ruled rows beneath the actions
 *   ۰۲ مسیر   the professional path: outlined periods on a rail, two across
 *   ۰۳ نگاه   the facts as editorial rows
 *
 * Server-rendered (the copy is plain data in `@/lib/razieh-profile`), so every
 * line of the introduction is present in the first HTML response.
 */

/**
 * Shared light-surface editorial rail mirroring the portfolio hero's top rail:
 * frosted capsule, double gold diamond, gradient hairline, enlarged label,
 * optional opposite-side secondary label / numbered gold badge, and bottom rule.
 */
export function SectionEditorialRail({
  label,
  secondary,
  secondaryDir,
  index,
  fa,
  asHeading = false,
  className,
}: {
  label: string;
  secondary?: string;
  secondaryDir?: "ltr" | "rtl";
  index?: string;
  fa: boolean;
  asHeading?: boolean;
  className?: string;
}) {
  const LabelTag = asHeading ? "h3" : "p";
  return (
    <div className={cn("relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4", className)}>
      <div className="inline-flex items-center gap-3 rounded-full border border-[#c9a25e]/40 bg-surface/95 px-4 py-1.5 shadow-[0_12px_28px_-18px_rgba(13,21,18,0.28),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-md">
        <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden>
          <span className="absolute h-2.5 w-2.5 rotate-45 rounded-[2px] border border-[#b68d54]/80 bg-[#e4cba4]/35" />
          <span className="h-1 w-1 rotate-45 bg-[#b68d54] shadow-[0_0_8px_rgba(201,162,94,0.75)]" />
        </span>
        <span className="h-px w-6 shrink-0 bg-gradient-to-l from-accent/80 to-[#c9a25e]/80" aria-hidden />
        <LabelTag
          className={cn(
            "text-[15px] font-semibold text-accent",
            fa ? "tracking-normal" : "uppercase tracking-[0.14em]",
          )}
        >
          {label}
        </LabelTag>
        <span className="hidden h-1 w-1 shrink-0 rounded-full bg-accent/70 sm:inline-block" aria-hidden />
      </div>

      {(secondary || index) && (
        <div className="hidden items-center gap-3 sm:flex">
          <span aria-hidden className="h-px w-10 bg-gradient-to-l from-border to-[#c9a25e]/55" />
          {secondary && (
            <span
              dir={secondaryDir}
              className={cn(
                "text-[11px] font-medium text-muted",
                secondaryDir === "ltr" ? "uppercase tracking-[0.2em]" : "tracking-normal",
              )}
            >
              {secondary}
            </span>
          )}
          {index && (
            <span
              aria-hidden
              className="inline-flex h-7 items-center gap-2 rounded-full border border-[#c9a25e]/45 bg-[#e4cba4]/25 px-3 text-[12px] font-semibold leading-none tabular-nums text-[#8f6a32]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#b68d54]" />
              {index}
            </span>
          )}
        </div>
      )}

      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c9a25e]/45 to-transparent"
      />
    </div>
  );
}

/** A numbered chapter rail using the exact same hero-inspired ornaments. */
function Chapter({
  index,
  title,
  secondary,
  secondaryDir,
  fa,
  className,
}: {
  index: string;
  title: string;
  secondary?: string;
  secondaryDir?: "ltr" | "rtl";
  fa: boolean;
  className?: string;
}) {
  return (
    <SectionEditorialRail
      label={title}
      secondary={secondary}
      secondaryDir={secondaryDir}
      index={index}
      fa={fa}
      asHeading
      className={className}
    />
  );
}

/** The faint lattice the studio repeats — inline so no extra request is made. */
const LATTICE =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72'%3E%3Cpath d='M36 6 66 36 36 66 6 36Z' fill='none' stroke='%238fd0c4' stroke-opacity='0.18'/%3E%3Ccircle cx='36' cy='36' r='3.5' fill='%238fd0c4' fill-opacity='0.18'/%3E%3Cpath d='M0 0 10 10M72 0 62 10M0 72 10 62M72 72 62 62' stroke='%238fd0c4' stroke-opacity='0.13'/%3E%3C/svg%3E")`;

/** Deep teal wash behind the manifesto: gradient, glow, lattice — layered. */
const MANIFESTO_BG = `${LATTICE}, radial-gradient(55% 75% at 78% 25%, rgba(143,208,196,0.18), rgba(143,208,196,0) 70%), linear-gradient(135deg, #0e5b52 0%, #0a423c 55%, #062b28 100%)`;

/** Outlined display numeral living in the margin of a chapter. */
function GhostNumeral({ children }: { children: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -top-2 start-[-1.5rem] hidden select-none text-[15rem] leading-none text-transparent lg:block"
      style={{ fontFamily: "var(--font-serif)", WebkitTextStroke: "1.5px rgba(15,109,97,0.22)" }}
    >
      {children}
    </span>
  );
}

export function PortfolioIntro({ locale, copy = {}, profile }: { locale: Locale; copy?: PageSectionCopy; profile?: PortfolioProfileContent }) {
  const p = profile ?? DEFAULT_PORTFOLIO_PROFILE;
  const bio = p.bio.length ? p.bio : DEFAULT_PORTFOLIO_PROFILE.bio;
  const fa = locale === "fa";
  const other = fa ? "en" : "fa";
  /* The panel can override the founder's headline and one-line role. */
  const name = localizedCopy(copy, "title", locale, t(p.name, locale));
  const role = localizedCopy(copy, "description", locale, t(p.role, locale));
  /* The name breaks after its first word — the editorial stagger of the dossier. */
  const nameCut = name.indexOf(" ");
  const nameLine1 = nameCut > 0 ? name.slice(0, nameCut) : name;
  const nameLine2 = nameCut > 0 ? name.slice(nameCut + 1) : "";
  /* The lead's opening word floats, set large in jade. */
  const lead = t(bio[0], locale);
  const leadCut = lead.indexOf(" ");
  const leadOpening = leadCut > 0 ? lead.slice(0, leadCut) : lead;
  const leadRest = leadCut > 0 ? lead.slice(leadCut) : "";
  const academyHref = portfolioContentHref(locale, p.academyBridge.href, "/academy");

  return (
    <div
      id="about"
      className="portfolio-dossier container-x relative scroll-mt-[calc(var(--header-h)+1rem)] px-5 pb-20 pt-14 sm:px-8 md:px-10 md:pt-20"
    >
      <div className="portfolio-dossier-grid">
        {/* ================= the sticky identity rail ================= */}
        <aside className="portfolio-dossier-rail min-w-0">
          <Reveal>
            <SectionEditorialRail
              label={t(p.eyebrow, locale)}
              secondary={t(p.eyebrow, other)}
              secondaryDir={fa ? "ltr" : "rtl"}
              fa={fa}
            />
          </Reveal>

          <div className="portfolio-dossier-id mt-8 grid items-start gap-8 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:mt-10 lg:block lg:space-y-8">
            {/* the circular portrait */}
            <Reveal delay={60} className="min-w-0">
              <figure>
                <div className="portfolio-founder-portrait">
                  <Image
                    src={p.portraitSrc}
                    alt={t(p.portraitAlt, locale)}
                    fill
                    priority
                    quality={100}
                    sizes="(min-width: 1024px) 300px, (min-width: 640px) 224px, 90vw"
                    className="object-cover"
                  />
                  <span className="portfolio-founder-since">{t(p.since, locale)}</span>
                </div>
                <figcaption className="mt-3 flex items-center gap-3 text-caption text-muted">
                  <span aria-hidden className="h-px w-5 shrink-0 bg-border" />
                  {t(p.portraitCaption, locale)}
                </figcaption>
              </figure>
            </Reveal>

            {/* name, byline, counters, academy bridge */}
            <Reveal delay={120} className="min-w-0">
              <h2
                className={`font-display text-balance ${fa ? "text-[clamp(2.1rem,3.4vw,3.4rem)]" : "text-[clamp(1.9rem,2.8vw,2.9rem)]"}`}
              >
                <span className="block">{nameLine1}</span>
                {nameLine2 && <span className="block lg:ms-[12%]">{nameLine2}</span>}
              </h2>
              <p
                dir="ltr"
                className="mt-3 text-[12px] uppercase tracking-[0.22em] text-muted"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {p.latin}
              </p>
              <p className="mt-2 text-body-sm text-foreground-secondary">{role}</p>
              <p
                dir="ltr"
                className="mt-1.5 text-[11.5px] tracking-[0.14em] text-muted"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {p.latin} — {t(p.latinRole, locale)}
              </p>

              {/* the counters, one ruled row each */}
              <div className="mt-7 border-t border-foreground/80">
                {p.stats.map((stat) => (
                  <div
                    key={stat.label.en}
                    className="flex items-baseline justify-between gap-5 border-b border-border py-3"
                  >
                    <StatCounter
                      raw={t(stat.value, locale)}
                      fa={fa}
                      className="font-display block text-[clamp(1.5rem,2vw,1.9rem)] tabular text-accent"
                    />
                    <p className="text-end text-[11.5px] leading-snug text-muted">{t(stat.label, locale)}</p>
                  </div>
                ))}
              </div>

              {/* the academy bridge, pinned with the identity */}
              <div className="mt-7 rounded-2xl bg-accent px-5 py-4 text-accent-foreground">
                <p className="text-label text-white/75">{t(p.academyBridge.label, locale)}</p>
                <p className="mt-2 text-[13px] leading-7 text-white/85">{t(p.academyBridge.note, locale)}</p>
                <a
                  href={academyHref}
                  className="mt-3.5 inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-[12.5px] font-semibold text-accent transition-colors hover:bg-white/90"
                >
                  {t(p.academyBridge.cta, locale)}
                </a>
              </div>
            </Reveal>
          </div>
        </aside>

        {/* ================= the scrolling dossier body ================= */}
        <div className="portfolio-dossier-main min-w-0">
          {/* the manifesto, set as an ink plate inside the column */}
          <Reveal>
            <figure
              className="relative isolate overflow-hidden rounded-[1.75rem] text-center text-white"
              style={{
                backgroundImage: MANIFESTO_BG,
                backgroundSize: "72px 72px, cover, cover",
              }}
            >
              <div className="relative mx-auto max-w-3xl px-6 py-14 sm:px-10 md:py-16">
                <span
                  aria-hidden
                  className="block text-[4rem] leading-[0.5] text-[#8fd0c4]"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  ”
                </span>
                <blockquote
                  className="public-quote mt-7 text-balance text-[clamp(1.4rem,2.6vw,1.95rem)] leading-[1.9]"
                  style={{ fontFamily: fa ? "var(--font-fa-display)" : "var(--font-serif)" }}
                >
                  «{t(p.pullQuote, locale)}»
                </blockquote>
                <figcaption className="mt-6 flex items-center justify-center gap-3 text-caption text-white/50">
                  <span aria-hidden className="h-px w-6 bg-white/35" />
                  {name}
                </figcaption>
              </div>
            </figure>
          </Reveal>

          {/* ================= ۰۱ — the reading column ================= */}
          <section data-plate className="relative mt-14 md:mt-20">
            <GhostNumeral>{fa ? "۰۱" : "01"}</GhostNumeral>
            <Chapter
              index={fa ? "۰۱" : "01"}
              title={t(p.aboutTitle, locale)}
              secondary={t(p.aboutTitle, other)}
              secondaryDir={fa ? "ltr" : "rtl"}
              fa={fa}
              className="relative z-10"
            />

            <div className="relative z-10 mt-8">
              {/* lead — the opening word floats, set large in jade */}
              <Reveal>
                <p className="public-reading-lead text-justify text-[clamp(1.125rem,1.5vw,1.3rem)] leading-[1.95] text-foreground">
                  <span
                    className="float-start me-3 mt-1 text-[clamp(2.1rem,3vw,2.75rem)] leading-[1.05] text-accent"
                    style={{ fontFamily: fa ? "var(--font-fa-display)" : "var(--font-serif)" }}
                  >
                    {leadOpening}
                  </span>
                  {leadRest}
                </p>
              </Reveal>

              {/* the method — later paragraphs remain editable as a list in the panel */}
              {bio[1] && (
                <Reveal delay={80}>
                  <p className="public-reading-body mt-6 text-justify text-[1.0625rem] leading-[2.05] text-foreground-secondary">
                    {t(bio[1], locale)}
                  </p>
                </Reveal>
              )}

              {/* the founder's own voice */}
              <Reveal delay={80}>
                <figure className="mt-7 border-s-2 border-accent ps-5 sm:ps-6">
                  <Quote className="h-5 w-5 text-accent" aria-hidden strokeWidth={1.75} />
                  <blockquote className="public-reading-quote mt-3 text-justify text-[clamp(1.0625rem,1.4vw,1.2rem)] leading-[1.95] text-foreground">
                    {t(p.firstPerson, locale)}
                  </blockquote>
                  <figcaption className="mt-3 flex items-center gap-3 text-caption text-muted">
                    <span aria-hidden className="h-px w-5 bg-accent/50" />
                    {t(p.firstPersonSig, locale)}
                  </figcaption>
                </figure>
              </Reveal>

              {/* additional biography paragraphs */}
              {bio.slice(2).map((paragraph, index) => (
                <Reveal key={`bio-${index + 2}`} delay={80 + index * 40}>
                  <p className="public-reading-body mt-6 text-justify text-[1.0625rem] leading-[2.05] text-foreground-secondary">
                    {t(paragraph, locale)}
                  </p>
                </Reveal>
              ))}

              {/* the three actions */}
              <Reveal delay={120} className="mt-9 flex flex-wrap items-center gap-3">
                <Button href="#works" variant="accent">
                  {t(p.ctaWorks, locale)}
                </Button>
                <Button href={portfolioContentHref(locale, p.ctaStartHref, "/start")} variant="outline">
                  {t(p.ctaStart, locale)}
                </Button>
                <a
                  href={academyHref}
                  className="inline-flex h-10 items-center gap-2 px-2 text-sm font-semibold text-accent"
                >
                  {t(p.ctaAcademy, locale)}
                  <span aria-hidden>←</span>
                </a>
              </Reveal>

              {/* the marginal notes, closed into ruled rows under the column */}
              <Reveal delay={140} className="mt-9 border-t border-border">
                {p.sideNotes.map((note) => (
                  <div
                    key={note.k.en}
                    className="flex flex-col gap-1 border-b border-border py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                  >
                    <p
                      dir="ltr"
                      className="w-24 shrink-0 text-[11px] uppercase tracking-[0.2em] text-accent"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {t(note.k, locale)}
                    </p>
                    <p className="text-justify text-sm leading-[1.85] text-foreground-secondary">{t(note.v, locale)}</p>
                  </div>
                ))}
              </Reveal>
            </div>
          </section>

          {/* ================= ۰۲ — the path on its rail ================= */}
          <section className="relative mt-16 md:mt-24">
            <GhostNumeral>{fa ? "۰۲" : "02"}</GhostNumeral>
            <Chapter
              index={fa ? "۰۲" : "02"}
              title={t(p.timelineTitle, locale)}
              secondary={t(p.timelineTitle, other)}
              secondaryDir={fa ? "ltr" : "rtl"}
              fa={fa}
              className="relative z-10"
            />

            <ol className="portfolio-path-grid relative z-10 mt-9">
              {p.timeline.map((milestone, index) => (
                <li key={milestone.period.en} className="portfolio-path-item relative">
                  <span
                    aria-hidden
                    className="absolute start-0 top-[0.55rem] h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-background"
                  />
                  {/* the period, outlined — the year as a display numeral */}
                  <p
                    aria-hidden
                    className="whitespace-nowrap text-[1.55rem] leading-none text-transparent md:text-[1.75rem]"
                    style={{ fontFamily: "var(--font-serif)", WebkitTextStroke: "1px rgba(19,41,59,0.5)" }}
                  >
                    {t(milestone.period, locale)}
                  </p>
                  <p className="mt-3.5 text-label tabular text-accent">
                    {fa ? ["۰۱", "۰۲", "۰۳", "۰۴"][index] : `0${index + 1}`}
                  </p>
                  <h4 className="mt-2 font-display text-h4">{t(milestone.title, locale)}</h4>
                  <p className="mt-2 text-justify text-body-sm text-foreground-secondary">{t(milestone.text, locale)}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ================= ۰۳ — the facts ================= */}
          <section className="relative mt-16 md:mt-24">
            <GhostNumeral>{fa ? "۰۳" : "03"}</GhostNumeral>
            <Chapter
              index={fa ? "۰۳" : "03"}
              title={t(p.factsTitle, locale)}
              secondary={t(p.factsTitle, other)}
              secondaryDir={fa ? "ltr" : "rtl"}
              fa={fa}
              className="relative z-10"
            />

            {/* the facts as editorial rows: label, value, one hairline each */}
            <dl className="relative z-10 mt-8 grid gap-x-14 sm:grid-cols-2">
              {p.facts.map((fact) => (
                <div
                  key={fact.label.en}
                  className="flex items-baseline justify-between gap-6 border-b border-border py-4"
                >
                  <dt className="shrink-0 text-caption text-muted">{t(fact.label, locale)}</dt>
                  <dd className="text-end text-sm font-semibold text-foreground">{t(fact.value, locale)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Closing band: how to work with the atelier and its founder. */
export function PortfolioCollaboration({ locale, copy = {}, profile }: { locale: Locale; copy?: PageSectionCopy; profile?: PortfolioProfileContent }) {
  const fa = locale === "fa";
  const c = (profile ?? DEFAULT_PORTFOLIO_PROFILE).collaboration;
  const title = localizedCopy(copy, "title", locale, t(c.title, locale));
  const text = localizedCopy(copy, "description", locale, t(c.text, locale));
  const eyebrow = localizedCopy(copy, "eyebrow", locale, "");

  return (
    <section className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a25e]/45 to-transparent"
      />
      <div className="container-x section-y">
        {eyebrow ? (
          <SectionEditorialRail label={eyebrow} fa={fa} className="mb-8" />
        ) : (
          <div className="mb-8 flex items-center gap-3" aria-hidden>
            <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
              <span className="absolute h-2.5 w-2.5 rotate-45 rounded-[2px] border border-[#b68d54]/80 bg-[#e4cba4]/35" />
              <span className="h-1 w-1 rotate-45 bg-[#b68d54] shadow-[0_0_8px_rgba(201,162,94,0.75)]" />
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-accent/70 to-[#c9a25e]/75" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9a25e]/35" />
          </div>
        )}
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-h3 text-balance">{title}</h2>
          <p className="mt-3 text-body-sm text-foreground-secondary">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {c.links.map((link) =>
            link.path.startsWith("mailto:") ? (
              <a
                key={link.path}
                href={portfolioContentHref(locale, link.path, "/start", true)}
                className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-foreground"
              >
                {t(link.label, locale)}
              </a>
            ) : (
              <Button key={link.path} href={portfolioContentHref(locale, link.path, "/start", true)} variant="outline" size="sm">
                {t(link.label, locale)}
              </Button>
            ),
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
