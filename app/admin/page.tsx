import Link from 'next/link';
import { adminRequest, requireAdmin } from '@/lib/admin';
import { getHero, type HeroSlot } from '@/lib/site-media';
import { SiteMediaView } from '@/components/site-media-view';
import { saveHeroImage, setPropertyVisibility, signOut } from './actions';
import { MediaUpload } from '@/components/media-upload';

type Row = { id: string; reference: string; kind: 'stay' | 'sale'; title: string; location: string; publication_status: string; status: string; price_ngn: number };
type Query = { image_saved?: string; image_error?: string; visibility_saved?: string; visibility_error?: string };
const slots: Array<{ slot: HeroSlot; label: string }> = [
  { slot: 'home_hero', label: 'Homepage hero' },
  { slot: 'home_statement', label: 'Homepage / Levine experience' },
  { slot: 'stays_banner', label: 'Stays / page header' },
  { slot: 'buy_banner', label: 'Buy / page header' },
  { slot: 'sell_hero', label: 'Sell / main hero' },
  { slot: 'sell_editorial_left', label: 'Sell / editorial left' },
  { slot: 'sell_editorial_right', label: 'Sell / editorial right' },
  { slot: 'sell_feature', label: 'Sell / feature banner' },
];

export default async function Admin({ searchParams }: { searchParams: Promise<Query> }) {
  const session = await requireAdmin();
  const [images, query, response] = await Promise.all([
    Promise.all(slots.map(({ slot }) => getHero(slot))),
    searchParams,
    adminRequest(session, '/rest/v1/properties?select=id,reference,kind,title,location,publication_status,status,price_ngn&order=updated_at.desc'),
  ]);
  const properties = response.ok ? await response.json() as Row[] : [];
  const since = encodeURIComponent(new Date(Date.now() - 7 * 86400000).toISOString());
  const count = async (event: string) => {
    try {
      const result = await adminRequest(session, `/rest/v1/site_events?select=id&event_type=eq.${event}&created_at=gte.${since}&limit=1`, { headers: { Prefer: 'count=exact' } });
      return result.ok ? Number(result.headers.get('content-range')?.split('/')[1] || 0) : null;
    } catch { return null; }
  };
  const [views, enquiries] = await Promise.all([count('page_view'), count('enquiry_click')]);
  const publishedStays = properties.filter((p) => p.publication_status === 'published' && p.kind === 'stay').length;
  const publishedHomes = properties.filter((p) => p.publication_status === 'published' && p.kind === 'sale').length;

  return <main className="admin-shell">
    <div className="admin-top"><div><p className="eyebrow">Levine Properties / Overview</p><h1>Dashboard</h1></div><form action={signOut}><button className="admin-text-button">Sign out</button></form></div>
    <p>Site activity and your published collection at a glance.</p>
    <div className="admin-overview">
      <div className="admin-metric"><span>Page views</span><strong>{views ?? '—'}</strong><small>Last 7 days</small></div>
      <div className="admin-metric"><span>Enquiry clicks</span><strong>{enquiries ?? '—'}</strong><small>WhatsApp opens, last 7 days</small></div>
      <div className="admin-metric"><span>Live stays</span><strong>{publishedStays}</strong><small>Published short lets</small></div>
      <div className="admin-metric"><span>Homes for sale</span><strong>{publishedHomes}</strong><small>Published listings</small></div>
    </div>
    {views === null && <p className="admin-alert">Activity counts will start after the site events migration is applied.</p>}
    <h2>Properties</h2><p>Create a listing as a draft, add its photos, then publish it when it is ready.</p>
    <Link className="admin-button" href="/admin/new">+ Add a property</Link>
    {query.visibility_saved && <p className="admin-success" role="status">Property visibility updated.</p>}
    {query.visibility_error && <p className="admin-alert" role="alert">Could not update visibility. Please try again.</p>}
    {(['stay', 'sale'] as const).map((kind) => <section className="admin-property-section" key={kind}>
      <div className="admin-property-section-title"><h3>{kind === 'stay' ? 'Stays' : 'Properties for sale'}</h3><span>{properties.filter((item) => item.kind === kind).length} listings</span></div>
      <div className="admin-list">
        {properties.filter((item) => item.kind === kind).map((item) => <div className="admin-list-item" key={item.id}>
          <Link href={`/admin/properties/${item.id}`} className="admin-list-link"><strong>{item.title}</strong><small>{item.reference} · {item.location}</small></Link>
          <span className="admin-badge">{item.publication_status} · {item.status}</span>
          <form action={setPropertyVisibility}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="visibility" value={item.publication_status === 'published' ? 'draft' : 'published'} /><button type="submit" className="admin-quick-action">{item.publication_status === 'published' ? 'Hide' : 'Publish'}</button></form>
        </div>)}
        {response.ok && !properties.some((item) => item.kind === kind) && <p className="admin-empty-list">No {kind === 'stay' ? 'stays' : 'properties for sale'} yet.</p>}
      </div>
    </section>)}
    {!response.ok && <p className="admin-alert">Could not load inventory. Check the Supabase migration and admin access.</p>}
    <section className="admin-site-images" aria-labelledby="site-images-title">
      <div className="admin-section-heading"><span className="eyebrow dark">SITE PRESENTATION</span><h2 id="site-images-title">Page images and videos</h2><p>Two homepage positions, a header each for Stays and Buy, and four Sell page positions. Each upload replaces only its named position.</p></div>
      {query.image_saved && <p className="admin-success" role="status">Page media updated.</p>}
      {query.image_error && <p className="admin-alert" role="alert">{query.image_error === 'file' ? 'Choose an image under 8 MB or MP4 video under 25 MB.' : 'Could not update media. Apply the site media migrations and try again.'}</p>}
      <h3 className="admin-media-group-title">Homepage</h3>
      <div className="admin-hero-grid">{slots.slice(0, 2).map(({ slot, label }, index) => <form key={slot} action={saveHeroImage} className="admin-hero-card">
        <SiteMediaView media={images[index]} />
        <div className="admin-hero-card-content"><h3>{label}</h3><p>{slot === 'home_hero' ? 'The first image at the top of the homepage.' : 'The Space to pause section. Videos play silently on load.'}</p><input type="hidden" name="slot" value={slot} /><MediaUpload name="image" /><button className="admin-button" type="submit">Update this position</button></div>
      </form>)}</div>
      <h3 className="admin-media-group-title">Stays and Buy page headers</h3>
      <div className="admin-hero-grid">{slots.slice(2, 4).map(({ slot, label }, index) => <form key={slot} action={saveHeroImage} className="admin-hero-card">
        <SiteMediaView media={images[index + 2]} />
        <div className="admin-hero-card-content"><h3>{label}</h3><p>A wide image or MP4 behind the page title. The text stays readable over it.</p><input type="hidden" name="slot" value={slot} /><MediaUpload name="image" /><button className="admin-button" type="submit">Update this position</button></div>
      </form>)}</div>
      <h3 className="admin-media-group-title">Sell page — four positions</h3>
      <div className="admin-hero-grid">{slots.slice(4).map(({ slot, label }, index) => <form key={slot} action={saveHeroImage} className="admin-hero-card">
        <SiteMediaView media={images[index + 4]} />
        <div className="admin-hero-card-content"><h3>{label}</h3><p>Upload an image or MP4 video. This changes only this position.</p><input type="hidden" name="slot" value={slot} /><MediaUpload name="image" /><button className="admin-button" type="submit">Update this position</button></div>
      </form>)}</div>
    </section>
  </main>;
}
