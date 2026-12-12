import Link from 'next/link';

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-main"><div><div className="footer-logo">LEVINE<small>PROPERTIES</small></div><p>Exceptional spaces.<br />Distinctive living.</p></div><nav aria-label="Footer navigation"><Link href="/stays">Stays</Link><Link href="/buy">Buy</Link><Link href="/sell">Sell your property</Link><Link href="/admin/login">Admin</Link></nav></div><div className="footer-base"><span>© {new Date().getFullYear()} Levine Properties</span><span>Lagos, Nigeria</span></div></footer>;
}
