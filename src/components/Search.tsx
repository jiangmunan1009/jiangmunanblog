'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    PagefindUI?: new (options: Record<string, unknown>) => void;
  }
}

export function Search({ placeholder }: { placeholder: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let script: HTMLScriptElement | null = null;
    let stylesheet: HTMLLinkElement | null = null;
    let cancelled = false;

    function init() {
      if (cancelled || !container || !window.PagefindUI) return;
      container.innerHTML = '';
      new window.PagefindUI({
        element: container,
        showSubResults: true,
        showImages: false,
        translations: {
          placeholder,
        },
      });
    }

    if (window.PagefindUI) {
      init();
    } else {
      stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = '/pagefind/pagefind-ui.css';
      document.head.appendChild(stylesheet);

      script = document.createElement('script');
      script.src = '/pagefind/pagefind-ui.js';
      script.async = true;
      script.onload = init;
      script.onerror = () => {
        if (container) {
          container.innerHTML =
            '<p class="empty-state">Search index unavailable. Run a production build first.</p>';
        }
      };
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      script?.remove();
      stylesheet?.remove();
    };
  }, [placeholder]);

  return <div ref={containerRef} data-pagefind-ignore />;
}
