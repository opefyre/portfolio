'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Load the 3D bundle near its view, and retain it across playback changes. */
export function DeferredScene({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      // Older browsers still get the complete tool.
      const frame = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setReady(true);
      observer.disconnect();
    }, { rootMargin: '200px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={host} className="bf-scene">{ready ? children : null}</div>;
}
