"use client";

import { useEffect, useRef, useState } from "react";

export function VideoPlayer({
  src,
  alt = "",
  muted = true,
  loop = true,
  className = "",
}: {
  src: string;
  alt?: string;
  muted?: boolean;
  loop?: boolean;
  className?: string;
}) {
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [mediaState, setMediaState] = useState<"checking" | "ready" | "unavailable">("checking");
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  function playVideo(video: HTMLVideoElement) {
    void video.play().then(
      () => {
        setMediaState("ready");
        setAutoplayBlocked(false);
      },
      (error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setAutoplayBlocked(true);
          return;
        }
        if (video.error) {
          setMediaState("unavailable");
          return;
        }
        setAutoplayBlocked(true);
      }
    );
  }

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const mediaCheck = window.setTimeout(() => {
      if (video.error) setMediaState("unavailable");
    }, 0);

    if (typeof IntersectionObserver === "undefined") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => window.clearTimeout(mediaCheck);
      }
      playVideo(video);
      return () => window.clearTimeout(mediaCheck);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
          }
          playVideo(video);
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(container);

    return () => {
      window.clearTimeout(mediaCheck);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative aspect-video w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`}
    >
      {mediaState === "unavailable" && (
        <div
          role="status"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-6 text-center text-white"
        >
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
            Vidéo indisponible
          </span>
          <p className="mt-3 max-w-xs text-sm text-slate-200">
            Cette démonstration n’a pas pu être chargée. Réessayez ou vérifiez votre connexion.
          </p>
        </div>
      )}
      <video
        ref={videoRef}
        src={src}
        aria-label={alt || "Démonstration vidéo du projet"}
        muted={muted}
        loop={loop}
        playsInline
        controls
        preload="metadata"
        onLoadedMetadata={() => setMediaState("ready")}
        onLoadedData={() => setMediaState("ready")}
        onPlay={() => setAutoplayBlocked(false)}
        onError={() => {
          setMediaState("unavailable");
          setAutoplayBlocked(false);
        }}
        className="h-full w-full object-cover"
      />
      {autoplayBlocked && mediaState !== "unavailable" && (
        <p role="status" className="absolute inset-x-2 bottom-2 rounded bg-black/80 px-3 py-2 text-xs text-white">
          La lecture automatique est bloquée par le navigateur. Appuyez sur lecture.
        </p>
      )}
    </div>
  );
}