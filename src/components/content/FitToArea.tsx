'use client';

import React, { useEffect, useRef } from 'react';

interface Props {
  children: React.ReactNode;
  /** Largest enlargement allowed. */
  maxZoom?: number;
  /** Smallest size before the area scrolls instead. */
  minZoom?: number;
}

/**
 * Enlarges a simulation until it fills the slide area, so it stays readable from the
 * back of a classroom. A simulation taller than the area is shrunk, then scrolls.
 * Mark a simulation root with `data-fit="off"` to keep its natural size.
 */
export default function FitToArea({ children, maxZoom = 1.7, minZoom = 0.8 }: Props) {
  const areaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = areaRef.current;
    const content = contentRef.current;
    if (!area || !content) return;

    let zoom = 1;
    let areaKey = '';

    const overflows = (z: number) => {
      content.style.setProperty('zoom', String(z));
      if (content.getBoundingClientRect().height > area.clientHeight + 1) return true;
      // Do not enlarge past the point where a fixed-width drawing would be cut off at the side.
      return z > 1 && Array.from(content.querySelectorAll('div')).some((el) => el.scrollWidth > el.clientWidth + 2);
    };

    const fit = (startAt: number) => {
      const fixed = content.querySelector('[data-fit="off"]') !== null;
      let z = fixed ? 1 : startAt;
      const floor = fixed ? 1 : minZoom;
      while (z > floor && overflows(z)) z = Math.round((z - 0.05) * 100) / 100;
      zoom = Math.max(z, floor);
      content.style.setProperty('zoom', String(zoom));
    };

    const observer = new ResizeObserver(() => {
      const key = `${area.clientWidth}x${area.clientHeight}`;
      if (key !== areaKey) {
        areaKey = key;
        fit(maxZoom);
      } else if (content.getBoundingClientRect().height > area.clientHeight + 1) {
        // Content grew after a click: only shrink, so the view never jumps back and forth.
        fit(zoom);
      }
    });
    observer.observe(area);
    observer.observe(content);

    // Simulations load lazily, so fit again once the real content replaces the empty slot.
    const loaded = new MutationObserver(() => {
      if (content.childElementCount === 0) return;
      loaded.disconnect();
      fit(maxZoom);
    });
    if (content.childElementCount === 0) loaded.observe(content, { childList: true });

    return () => {
      observer.disconnect();
      loaded.disconnect();
    };
  }, [maxZoom, minZoom]);

  return (
    <div ref={areaRef} style={{ width: '100%', height: '100%', display: 'flex', overflowY: 'auto', overflowX: 'hidden' }}>
      <div ref={contentRef} style={{ width: '100%', margin: 'auto 0', flexShrink: 0 }}>
        {children}
      </div>
    </div>
  );
}
