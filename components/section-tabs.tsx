'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sectionOf } from '@/lib/nav';
import { cn } from '@/lib/utils';

/** Scrolls the row, not the page, so that the chosen tab is in sight on phones. */
const showTab = (tab: HTMLElement | null) => {
  const row = tab?.closest('nav');
  if (tab && row) row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
};

/** The main pages of this part of the site, above the title of each of them. Deeper pages have a way back instead. */
export function SectionTabs() {
  const path = usePathname();
  const section = sectionOf(path);
  if (!section || section.pages.length < 2 || !section.pages.some(([, href]) => href === path)) return null;
  return (
    // the row scrolls sideways on phones, up to the edge of the screen
    <nav aria-label={section.text} className="-mx-4 mb-6 [scrollbar-width:none] overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="flex w-max gap-1 rounded-lg bg-secondary p-1">
        {section.pages.map(([text, href]) => (
          <Link
            key={href}
            href={href}
            aria-current={href === path ? 'page' : undefined}
            className={cn(
              'flex min-h-10 items-center rounded-md px-3 font-medium whitespace-nowrap text-muted-foreground hover:text-foreground sm:px-4',
              href === path && 'bg-card text-foreground',
            )}
            ref={href === path ? showTab : undefined}
          >
            {text}
          </Link>
        ))}
      </div>
    </nav>
  );
}
