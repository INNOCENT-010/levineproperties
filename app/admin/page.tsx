import Link from 'next/link';
import { adminRequest, requireAdmin } from '@/lib/admin';
import { getHero } from '@/lib/site-media';
import { saveHeroImage, signOut } from './actions';
import { importSiteImages } from './import-media';

type Row = { id: string; reference: string; kind: 'stay' | 'sale'; title: string; location: string; publication_status: string; status: string; price_ngn: number };

export default async function Admin({ searchParams }: { searchParams: Promise<{ image_saved?: string; image_error?: string; imported?: string; remaining?: string; skipped?: string; import_error?: string }> }) {
  const session = await requireAdmin();
  const [homeHero, sellHero, query] = await Promise.all([getHero('home_hero'), getHero('sell_hero'), searchParams]);
  const response = await adminRequest(session, '/rest/v1/properties?select=id,reference,kind,title,location,publication_status,status,price_ngn&order=updated_at.desc');
  const properties = response.ok ? await response.json() as Row[] : [];
  return <main className="admin-shell">
    <div className="admin-top"><div><p className="eyebrow">Levine Properties</p><h1>Properties</h1></div><form action={signOut}><button className="admin-text-button">Sign out</button></form></div>
    <p>Create a listing as a draft, add its photos, then publish it when it is ready.</p>
    <Link className="admin-button" href="/admin/new">+ Add a property</Link>
    <section className="admin-import" aria-labelledby="import-title">
      <div><h2 id="import-title">Keep images in Supabase</h2><p>Move the packaged hero images and existing supported listing photos into Storage. New uploads already go there. Run again if more listing photos remain.</p></div>
      <form action={importSiteImages}><button className="admin-button" type="submit">Move existing images</button></form>
      {query.imported !== undefined && <p className="admin-success" role="status">Moved {query.imported} image(s). {query.remaining !== '0' && `${query.remaining} supported records may remain.`} {query.skipped !== '0' && `${query.skipped} image(s) could not be imported; reupload those in the property editor.`}</p>}
      {query.import_error && <p className="admin-alert" role="alert">Storage or database setup is missing. Apply both Supabase migrations and try again.</p>}
    </section>
    <section className="admin-site-images" aria-labelledby="site-images-title">
      <div className="admin-section-heading"><span className="eyebrow dark">SITE PRESENTATION</span><h2 id="site-images-title">Hero images</h2><p>Upload a new image to update the public page immediately. Wide landscape images work best.</p></div>
      {query.image_saved && <p className="admin-success" role="status">Hero image updated.</p>}
      {query.image_error && <p className="admin-alert" role="alert">{query.image_error === 'file' ? 'Choose a JPG, PNG or WebP image under 8 MB.' : 'Could not update the image. Apply the site media migration and try again.'}</p>}
      <div className="admin-hero-grid">
        {([
          { slot: 'home_hero' as const, label: 'Homepage', image: homeHero },
          { slot: 'sell_hero' as const, label: 'Sell page', image: sellHero },
        ]).map(({ slot, label, image }) => <form key={slot} action={saveHeroImage} className="admin-hero-card">
          <img src={image.url} alt={image.alt} />
          <div className="admin-hero-card-content"><h3>{label}</h3><p>Recommended: at least 1800 × 1000 px, with the subject toward the right for headline space.</p>
            <input type="hidden" name="slot" value={slot} />
            <label>Choose replacement image<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
            <button className="admin-button" type="submit">Update image</button>
          </div>
        </form>)}
      </div>
    </section>
    {!response.ok && <p className="admin-alert">Could not load the inventory. Apply the Supabase migration and confirm admin access.</p>}
    <div className="admin-list">
      {properties.map((item) => <Link href={`/admin/properties/${item.id}`} className="admin-list-item" key={item.id}>
        <span><strong>{item.title}</strong><small>{item.reference} · {item.kind === 'stay' ? 'Short let' : 'For sale'} · {item.location}</small></span>
        <span className="admin-badge">{item.publication_status} · {item.status}</span>
      </Link>)}
      {response.ok && properties.length === 0 && <p>No properties yet. Add the first listing above.</p>}
    </div>
  </main>;
}
