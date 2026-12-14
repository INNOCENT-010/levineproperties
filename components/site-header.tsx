'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [{ href: '/stays', label: 'Stays' }, { href: '/buy', label: 'Buy' }, { href: '/sell', label: 'Sell' }];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      const saved = localStorage.getItem('levine-theme');
      const next = saved === 'light' || saved === 'dark' ? saved : preference.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('levine-theme', next);
    document.documentElement.dataset.theme = next;
    setTheme(next);
  };
  const overHero = pathname === '/';
  return <header className={`site-header ${overHero ? 'over-hero' : ''}`}>
    <Link href="/" className="brand" aria-label="Levine Properties home" onClick={() => setOpen(false)}>
      <span className="monogram"><span>L</span><span>P</span></span>
      <span className="wordmark">LEVINE<small>PROPERTIES</small></span>
    </Link>
    <nav className="nav-links" aria-label="Main navigation">
      {links.map((link) => <Link key={link.href} href={link.href} className={pathname.startsWith(link.href) ? 'active' : ''}>{link.label}</Link>)}
    </nav>
    <div className="header-actions"><button className="theme-toggle" onClick={toggleTheme} type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button><Link className="header-cta" href="/sell">List your property</Link></div>
    <button className="menu-button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    {open && <nav className="mobile-nav" aria-label="Mobile navigation">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}</nav>}
  </header>;
}
