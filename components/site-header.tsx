'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [{ href: '/stays', label: 'Stays' }, { href: '/buy', label: 'Buy' }, { href: '/sell', label: 'Sell' }];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const overHero = pathname === '/';
  return <header className={`site-header ${overHero ? 'over-hero' : ''}`}>
    <Link href="/" className="brand" aria-label="Levine Properties home" onClick={() => setOpen(false)}>
      <span className="monogram"><span>L</span><span>P</span></span>
      <span className="wordmark">LEVINE<small>PROPERTIES</small></span>
    </Link>
    <nav className="nav-links" aria-label="Main navigation">
      {links.map((link) => <Link key={link.href} href={link.href} className={pathname.startsWith(link.href) ? 'active' : ''}>{link.label}</Link>)}
    </nav>
    <Link className="header-cta" href="/sell">List your property <span>↗</span></Link>
    <button className="menu-button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>
    {open && <nav className="mobile-nav" aria-label="Mobile navigation">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}</nav>}
  </header>;
}
