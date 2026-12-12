'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export function trackEnquiry() {
  void fetch('/api/track', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'enquiry_click', path: window.location.pathname }), keepalive: true,
  }).catch(() => {});
}

export function SiteTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    void fetch('/api/track', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'page_view', path: pathname }), keepalive: true,
    }).catch(() => {});
  }, [pathname]);
  return null;
}
