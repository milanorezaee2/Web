"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { Locale } from "@/lib/i18n/types";

/** Click-to-play: no autoplay, modal, sound surprises or continuous background download. */
export function PortfolioHeroVideo({
  src,
  poster,
  locale,
  caption,
  offsetLeft = 0,
}: {
  src: string;
  poster: string;
  locale: Locale;
  /** Short editorial label shown before playback. */
  caption?: string;
  /** Expands the preview toward the left on desktop, without shifting the copy. */
  offsetLeft?: number;
}) {
  const fa = locale === "fa";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [duration, setDuration] = useState("");
  const label = caption?.trim() || (fa ? "فیلم آتلیه" : "Studio film");

  /* Metadata can arrive before hydration reads the element; catch it either way. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const apply = () => {
      const seconds = video.duration;
      if (seconds && Number.isFinite(seconds))
        setDuration(
          `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`,
        );
    };
    if (video.readyState >= 1) apply();
    else video.addEventListener("loadedmetadata", apply, { once: true });
    return () => video.removeEventListener("loadedmetadata", apply);
  }, []);

  async function play() {
    const video = videoRef.current;
    if (!video || loading) return;
    setLoading(true);
    try {
      if (failed) video.load();
      setFailed(false);
      await video.play();
      setStarted(true);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      data-video-offset={Math.max(0, offsetLeft)}
      style={{ "--portfolio-video-offset": `${Math.max(0, offsetLeft)}px` } as CSSProperties}
      className="portfolio-hero-video-frame group/film relative rounded-[22px] border border-[#e4cba4]/35 bg-gradient-to-br from-[#e4cba4]/[0.12] via-white/[0.04] to-[#8fd0c4]/[0.07] p-2 shadow-[0_38px_90px_-42px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md hover:border-[#e4cba4]/55 hover:shadow-[0_44px_100px_-40px_rgba(0,0,0,0.96),0_0_40px_-24px_rgba(228,203,164,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] sm:rounded-[26px] sm:p-2.5"
    >
      {/* Delicate outer gallery hairline echoing the gilt hero plate */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-1 -z-10 rounded-[26px] border border-[#e4cba4]/15 transition-colors duration-500 group-hover/film:border-[#e4cba4]/30 sm:rounded-[30px]"
      />

      <div className="relative aspect-video overflow-hidden rounded-[15px] bg-[#060908] ring-1 ring-inset ring-white/12 sm:rounded-[18px]">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls={started && !failed}
          playsInline
          preload="metadata"
          /*
           * Browser extensions tag media elements (e.g. `jm_neat`) before React
           * hydrates; without this, React 19 reports a permanent hydration
           * mismatch against attributes the app never rendered.
           */
          suppressHydrationWarning
          aria-label={
            fa ? "ویدئوی پیش‌نمایش آتلیه رزی" : "Rosie Atelier preview video"
          }
          className={`h-full w-full ${started ? "object-contain" : "object-cover transition-transform duration-700 ease-out group-hover/film:scale-[1.02]"}`}
          onError={() => {
            setFailed(true);
            setLoading(false);
          }}
          onEnded={() => setStarted(false)}
        />

        {/* برچسب ظریف پیش‌نمایش — تنها پیش از پخش نمایش داده می‌شود تا کنترل‌ها خلوت بمانند */}
        {(!started || failed) && (
          <span className="pointer-events-none absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a100e]/60 px-2.5 py-1 text-[11px] font-medium text-[#f5efe1]/95 backdrop-blur-md">
            <span
              aria-hidden
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e4cba4] shadow-[0_0_8px_rgba(228,203,164,0.85)]"
            />
            {label}
          </span>
        )}

        {/* مدت زمان — a small chip over the plate, before and during playback. */}
        {duration && (
          <span
            className="pointer-events-none absolute top-3 end-3 rounded-full border border-white/15 bg-[#0a100e]/65 px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#f5efe1] backdrop-blur-md"
            dir="ltr"
          >
            {duration}
          </span>
        )}

        {(!started || failed) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#060908]/50 via-black/15 to-[#060908]/15 px-5">
            <button
              type="button"
              onClick={play}
              disabled={loading}
              aria-label={
                failed
                  ? fa
                    ? "تلاش دوباره برای پخش"
                    : "Retry video"
                  : fa
                    ? "پخش پیش‌نمایش ویدئو"
                    : "Play video preview"
              }
              className="group flex h-[68px] w-[68px] items-center justify-center rounded-full border border-[#e4cba4]/80 bg-[#0d1512]/45 text-[#f5efe1] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#e4cba4] hover:bg-[#e4cba4] hover:text-[#0d1512] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e4cba4] disabled:cursor-wait sm:h-[74px] sm:w-[74px]"
            >
              {failed ? (
                <RotateCcw className="h-6 w-6" aria-hidden />
              ) : (
                <Play className="ms-1 h-7 w-7 fill-current transition-transform duration-300 group-hover:scale-105" aria-hidden />
              )}
            </button>
            {loading && (
              <p role="status" className="mt-3 text-xs text-[#f5efe1]">
                {fa ? "در حال بارگذاری…" : "Loading…"}
              </p>
            )}
            {failed && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-white/10 bg-[#16212b]/85 px-3 py-2 text-center text-xs text-white backdrop-blur-sm"
              >
                {fa
                  ? "ویدئو بارگذاری نشد؛ دوباره تلاش کنید."
                  : "The video could not load. Please try again."}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
