import Link from 'next/link';

export default function NotFound() {
  return <main className="not-found"><span className="eyebrow dark">404 / NOT FOUND</span><h1>This space isn’t here.</h1><p>The property may have been removed or its link may have changed.</p><Link href="/stays" className="button button-dark">Explore stays ↗</Link></main>;
}
