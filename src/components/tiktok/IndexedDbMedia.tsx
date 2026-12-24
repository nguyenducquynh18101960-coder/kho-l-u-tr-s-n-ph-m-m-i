import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { acquireMediaBlobUrl, releaseMediaBlobUrl } from '../../utils/mediaIndexedDb';

interface IndexedDbImageProps {
  mediaId?: string;
  fallbackUrl?: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
}

export const IndexedDbImage: React.FC<IndexedDbImageProps> = ({
  mediaId,
  fallbackUrl,
  alt,
  className = '',
  style,
  referrerPolicy = 'no-referrer',
}) => {
  const [src, setSrc] = useState<string>(mediaId ? '' : fallbackUrl || '');
  const [loading, setLoading] = useState<boolean>(Boolean(mediaId));

  useEffect(() => {
    if (!mediaId) {
      setSrc(fallbackUrl || '');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    acquireMediaBlobUrl(mediaId).then((url) => {
      if (cancelled) {
        releaseMediaBlobUrl(mediaId);
        return;
      }
      setSrc(url || fallbackUrl || '');
      setLoading(false);
    });

    return () => {
      cancelled = true;
      releaseMediaBlobUrl(mediaId);
    };
  }, [mediaId, fallbackUrl]);

  if (loading && !src) {
    return (
      <div className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}>
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  if (!src) return null;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy={referrerPolicy}
      style={style}
      className={className}
    />
  );
};

interface IndexedDbVideoProps {
  mediaId?: string;
  fallbackUrl?: string;
  className?: string;
  style?: React.CSSProperties;
  controls?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  autoPauseOffscreen?: boolean;
}

export const IndexedDbVideo: React.FC<IndexedDbVideoProps> = ({
  mediaId,
  fallbackUrl,
  className = '',
  style,
  controls = true,
  loop = true,
  muted = false,
  playsInline = true,
  preload = 'metadata',
  autoPauseOffscreen = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inRange, setInRange] = useState<boolean>(!mediaId);
  const [src, setSrc] = useState<string>(mediaId ? '' : fallbackUrl || '');
  const [loading, setLoading] = useState<boolean>(Boolean(mediaId));

  // Lazy-acquire Blob URL only when card is near viewport to keep RAM minimal
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInRange(true);
      return;
    }

    const rangeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        setInRange(visible);
      },
      { rootMargin: '600px 0px' }
    );
    rangeObserver.observe(el);

    let pauseObserver: IntersectionObserver | null = null;
    if (autoPauseOffscreen) {
      pauseObserver = new IntersectionObserver(
        (entries) => {
          const isVisible = entries[0]?.isIntersecting ?? false;
          if (!isVisible && videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
          }
        },
        { threshold: 0.15 }
      );
      pauseObserver.observe(el);
    }

    return () => {
      rangeObserver.disconnect();
      pauseObserver?.disconnect();
    };
  }, [autoPauseOffscreen]);

  useEffect(() => {
    if (!mediaId) {
      setSrc(fallbackUrl || '');
      setLoading(false);
      return;
    }
    if (!inRange) {
      setSrc('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    acquireMediaBlobUrl(mediaId).then((url) => {
      if (cancelled) {
        releaseMediaBlobUrl(mediaId);
        return;
      }
      setSrc(url || fallbackUrl || '');
      setLoading(false);
    });

    return () => {
      cancelled = true;
      releaseMediaBlobUrl(mediaId);
    };
  }, [mediaId, fallbackUrl, inRange]);

  return (
    <div ref={containerRef} className={`relative w-full h-full bg-black ${className}`}>
      {src ? (
        <video
          ref={videoRef}
          src={src}
          controls={controls}
          loop={loop}
          muted={muted}
          playsInline={playsInline}
          preload={preload}
          style={style}
          className="w-full h-full object-cover bg-black"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-300">
          {loading ? <Loader2 className="w-6 h-6 animate-spin text-sky-400" /> : null}
        </div>
      )}
    </div>
  );
};
