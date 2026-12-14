import Link from 'next/link';
import { saveProperty } from '@/app/admin/actions';
import { MediaUpload } from '@/components/media-upload';

export type EditableProperty = {
  id: string; kind: string; title: string; reference: string; location: string; area: string;
  price_ngn: number; bedrooms: number; bathrooms: number; max_guests: number; description: string;
  amenities: string[]; status: string; publication_status: string; featured: boolean;
  whatsapp_number: string | null;
  property_media: Array<{ id: string; url: string; kind: string; sort_order: number }>;
};

export function AdminPropertyForm({ property, error, saved }: { property?: EditableProperty; error?: string; saved?: boolean }) {
  return <main className="admin-shell">
    <Link href="/admin" className="admin-back"> All properties</Link>
    <h1>{property ? 'Edit property' : 'Add property'}</h1>
    <p>Fields marked * are required. Save as a draft while you prepare the listing.</p>
    {saved && <p className="admin-success" role="status">Property saved.</p>}
    {error && <p className="admin-alert" role="alert">{error.slice(0, 180)}</p>}
    <form action={saveProperty} className="admin-form" encType="multipart/form-data">
      {property && <input type="hidden" name="id" value={property.id} />}
      <div className="admin-form-grid">
        <label>Listing type *<select name="kind" defaultValue={property?.kind ?? 'stay'}><option value="stay">Short let / Airbnb</option><option value="sale">Property for sale</option></select></label>
        <div className="admin-reference"><span>Property reference</span><strong>{property?.reference || 'Assigned automatically after saving'}</strong></div>
        <label className="admin-wide">Property title *<input name="title" defaultValue={property?.title} placeholder="Modern 2-bedroom apartment in Lekki" maxLength={120} required /></label>
        <label>Location *<input name="location" defaultValue={property?.location} placeholder="Lekki Phase 1, Lagos" required /></label>
        <label>Area / neighbourhood *<input name="area" defaultValue={property?.area} placeholder="Lekki" required /></label>
        <label>Price in ₦ *<input name="price_ngn" type="number" min="1" step="1" defaultValue={property?.price_ngn} placeholder="150000" required /><small>For short lets, enter the nightly rate.</small></label>
        <label>Bedrooms<input name="bedrooms" type="number" min="0" defaultValue={property?.bedrooms ?? 1} /></label>
        <label>Bathrooms<input name="bathrooms" type="number" min="0" defaultValue={property?.bathrooms ?? 1} /></label>
        <label>Maximum guests<input name="max_guests" type="number" min="0" defaultValue={property?.max_guests ?? 2} /></label>
        <label className="admin-wide">Description<textarea name="description" rows={6} defaultValue={property?.description} placeholder="What makes this property special? Include key features and nearby landmarks." /></label>
        <label className="admin-wide">Amenities, separated by commas<input name="amenities" defaultValue={property?.amenities?.join(', ')} placeholder="Wi-Fi, Parking, Pool, 24-hour power" /></label>
        <label>Availability<select name="status" defaultValue={property?.status ?? 'available'}><option value="available">Available</option><option value="reserved">Reserved</option><option value="booked">Booked</option><option value="sold">Sold</option></select></label>
        <label>Visibility<select name="publication_status" defaultValue={property?.publication_status ?? 'draft'}><option value="draft">Draft — admin only</option><option value="published">Published — visible on site</option><option value="archived">Archived — hidden</option></select></label>
        <label>WhatsApp number<input name="whatsapp_number" type="tel" defaultValue={property?.whatsapp_number ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER} placeholder="2349050744628" /><small>International digits, without +. Leave blank to use the site number.</small></label>
        <label className="admin-check"><input type="checkbox" name="featured" defaultChecked={property?.featured} /> Feature on the home page</label>
      </div>
      {property?.property_media?.length ? <div className="admin-media"><h2>Current media</h2><p>Tick any photo or video you want to remove when saving.</p><div className="admin-media-grid">{property.property_media.map((media) => <label key={media.id}>{media.kind === 'image' ? <img src={media.url} alt="Property media" /> : <video src={media.url} autoPlay muted loop playsInline controls preload="metadata" />}<span><input type="checkbox" name="remove_media" value={media.id} /> Remove</span></label>)}</div></div> : null}
      <div className="admin-upload"><strong>Add photos or videos</strong><MediaUpload name="photos" multiple maxFiles={4} maxImageMB={15} maxVideoMB={15} /><small>JPG, PNG, WebP or MP4. Up to 4 files per save, 15 MB each. First photo is the cover.</small></div>
      <div className="admin-actions"><button type="submit" className="admin-button">Save property</button><Link href="/admin">Cancel</Link></div>
    </form>
  </main>;
}
