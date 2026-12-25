"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/components/providers/AppProviders";
import { cn } from "@/lib/utils";

/**
 * Hero preview player.
 *
 * Plays a real video file — the one the admin uploaded for the featured course
 * (`videoFiles`), or the academy's own preview film when none has been uploaded
 * yet. The poster stays visible until the first frame arrives, and the play/pause
 * control is always available for people whose browser blocks autoplay.
 */
export function AcademyHeroPreview({
  src,
  poster,
  children,
  className,
  previewOnly = false,
}: {
  src: string;
  poster: string;
  children: ReactNode;
  className?: string;
  /** Keep the Vite snapshot from requesting media APIs or external stream URLs. */
  previewOnly?: boolean;
}) {
  const { locale } = useLocale();
  const fa = locale === "fa";
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    /*
     * `muted` is a property, not a server-rendered attribute, so passing it as a
     * JSX prop makes the hydrated markup differ from the server's and React
     * reports a mismatch. Setting it here keeps the markup identical.
     */
    video.muted = true;
    /* Browsers only autoplay muted video; if that is blocked we simply keep the poster. */
    video.play().catch(() => setPlaying(false));
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = useCallback(() => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      video.muted = false;
      setMuted(false);
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }, []);

  return (
    <div className={cn("group/preview relative flex min-h-[340px] flex-col overflow-hidden rounded-[22px] border border-[#e4cba4]/35 bg-gradient-to-br from-[#e4cba4]/[0.12] via-white/[0.04] to-[#8fd0c4]/[0.07] shadow-[0_38px_90px_-42px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.16),0_0_0_1px_rgba(228,203,164,0.18)] backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-[#e4cba4]/55 hover:shadow-[0_44px_100px_-40px_rgba(0,0,0,0.96),0_0_40px_-24px_rgba(228,203,164,0.32),inset_0_1px_0_rgba(255,255,255,0.22),0_0_0_1px_rgba(228,203,164,0.28)] sm:min-h-[420px] sm:rounded-[26px]", className)}>
      {previewOnly && poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover brightness-75 ring-1 ring-inset ring-white/12" />
      ) : failed && poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover brightness-75 ring-1 ring-inset ring-white/12" />
      ) : src ? (
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover brightness-[0.78] ring-1 ring-inset ring-white/12"
          src={src}
          poster={poster || undefined}
          loop
          playsInline
          autoPlay
          preload="metadata"
          onError={() => setFailed(true)}
        />
      ) : poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover brightness-75 ring-1 ring-inset ring-white/12" />
      ) : null}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1018]/95 via-[#0c1018]/30 to-transparent" />

      {!previewOnly && <>
      {/* Play / pause */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? (fa ? "توقف پیش‌نمایش" : "Pause preview") : fa ? "پخش پیش‌نمایش" : "Play preview"}
        className="absolute inset-0 z-10 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      >
        <span
          className={cn(
            "flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/15 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/25",
            playing && "opacity-0 group-hover/preview:opacity-100",
          )}
        >
          {playing ? <Pause className="h-6 w-6 fill-white text-white" /> : <Play className="ms-1 h-7 w-7 fill-white text-white" />}
        </span>
      </button>

      {/* Mute */}
      {!failed && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? (fa ? "پخش صدا" : "Unmute") : fa ? "بی‌صدا" : "Mute"}
          className="absolute end-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      )}
      </>}

      <div className="relative z-20 mt-auto p-7">{children}</div>
    </div>
  );
}
