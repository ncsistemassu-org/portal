import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { prefersLightMedia } from "@/lib/media";

interface AmbientVideoProps {
  src: string;
  poster: string;
  /**
   * Gate for loading the video. Parents decide based on viewport, visibility
   * and connection; the poster is always shown, so nothing waits for this.
   */
  active?: boolean;
  className?: string;
}

const FILL = "absolute inset-0 h-full w-full object-cover";

/**
 * Decorative background video with a poster fallback.
 *
 * The poster paints immediately. The <video> is mounted only once the parent
 * says it is worth it (large screen, section in view) and the visitor has not
 * asked for reduced motion or data saving. The video carries the same poster,
 * so the browser shows the still frame until real frames are decoded — there
 * is never an empty or black box.
 */
export function AmbientVideo({ src, poster, active = true, className }: AmbientVideoProps) {
  const reduce = useReducedMotion();
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!active || reduce || prefersLightMedia()) {
      setVideoSrc(null);
      return;
    }

    const start = () => setVideoSrc(src);
    const usesIdleCallback = typeof window.requestIdleCallback === "function";
    const handle = usesIdleCallback
      ? window.requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 300);

    return () => {
      if (usesIdleCallback) window.cancelIdleCallback(handle as number);
      else window.clearTimeout(handle as number);
    };
  }, [active, reduce, src]);

  return (
    <>
      <img src={poster} alt="" aria-hidden="true" className={cn(FILL, className)} decoding="async" />

      {videoSrc && (
        <video
          className={cn(FILL, className)}
          src={videoSrc}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden="true"
          onError={() => setVideoSrc(null)}
        />
      )}
    </>
  );
}
