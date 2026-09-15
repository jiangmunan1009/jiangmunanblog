'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/toc';

export function TableOfContents({ items, label }: { items: TocItem[]; label: string }) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (items.length === 0) return;

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    if (headings.length === 0) return;

    function updateActive() {
      const threshold = window.scrollY + 120;
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top + window.scrollY <= threshold) {
          current = heading.id;
        }
      }
      setActiveId(current);
    }

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label={label}
      className="card bg-surface/60 p-4 dark:bg-surface-dark/40"
    >
      <p className="mb-3 text-xs font-medium tracking-widest text-neutral-400 uppercase dark:text-neutral-500">
        {label}
      </p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`block rounded-md py-1.5 pr-2 text-sm leading-snug transition-colors ${
                  item.depth === 3 ? 'pl-6' : 'pl-3'
                } ${
                  isActive
                    ? 'bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-200'
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
