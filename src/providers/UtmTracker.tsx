'use client';

import { useEffect } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';

const UTM_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
];

const STORAGE_KEY = 'contx_utms';

export default function UtmTracker() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    if (!searchParams) return;
    
    // Disable on Admin routes
    if (pathname?.startsWith('/admin')) return;

    const utms: Record<string, string> = {};
    let hasUtm = false;

    UTM_PARAMS.forEach((param) => {
      const value = searchParams.get(param);
      if (value) {
        utms[param] = value;
        hasUtm = true;
      }
    });

    if (hasUtm) {
      // Last Touch attribution: overwrite existing values
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utms));
      } catch (error) {
        console.error('Failed to save UTMs to sessionStorage:', error);
      }
    }
  }, [searchParams, pathname]);

  return null;
}
