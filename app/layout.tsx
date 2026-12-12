import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SiteTracker } from '@/components/site-tracker';
import './globals.css';
import './hero-refresh.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Levine Properties', template: '%s | Levine Properties' },
  description: 'Exceptional stays and distinctive homes in Lagos.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><SiteTracker /><SiteHeader />{children}<SiteFooter /></body></html>;
}
