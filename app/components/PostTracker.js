'use client';

import { useEffect, useRef } from 'react';

const METRICS_API = (
  process.env.NEXT_PUBLIC_METRICS_API_URL ||
  'https://18.204.112.209.sslip.io/cms-metrics'
).replace(/\/+$/, '');

export default function PostTracker({ slug }) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!slug || trackedRef.current) return;
    trackedRef.current = true;

    const startTime = Date.now();
    const safeSlug = encodeURIComponent(slug);
    const trackUrl = `${METRICS_API}/api/v1/metrics/track/${safeSlug}`;
    const completeUrl = `${METRICS_API}/api/v1/metrics/track/${safeSlug}/complete`;

    fetch(trackUrl, { method: 'POST', keepalive: true }).catch(() => {});

    let completed = false;
    const sendComplete = () => {
      if (completed) return;
      completed = true;
      const seconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const payload = JSON.stringify({
        read_time_seconds: seconds,
        referrer: typeof document !== 'undefined' ? document.referrer : '',
      });
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon(
          completeUrl,
          new Blob([payload], { type: 'application/json' })
        );
      } else {
        fetch(completeUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    };

    window.addEventListener('pagehide', sendComplete);
    window.addEventListener('beforeunload', sendComplete);
    return () => {
      window.removeEventListener('pagehide', sendComplete);
      window.removeEventListener('beforeunload', sendComplete);
      sendComplete();
    };
  }, [slug]);

  return null;
}
