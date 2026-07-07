'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { pageview, generateEventId } from '@/lib/gtm';

export default function GtmPageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Exclude Admin Routes
    if (pathname && pathname.startsWith('/admin')) {
      return;
    }

    if (pathname) {
      let url = pathname;
      if (searchParams && searchParams.toString().length > 0) {
        url += `?${searchParams.toString()}`;
      }
      pageview(url, generateEventId());
    }
  }, [pathname, searchParams]);

  return null;
}
