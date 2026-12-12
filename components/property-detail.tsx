'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Property } from '@/lib/types';
import { formatNaira } from '@/lib/types';
import { trackEnquiry } from '@/components/site-tracker';

export function PropertyDetail({ property }: { property: Property }) {
  const images = property.media.filter((item) => item.kind === 'image');
  const video = property.media.find((item) => item.kind === 'video');
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(Math.min(2, Math.max(property.maxGuests, 1)));
  const [feedback, setFeedback] = useState('');
  const stay = property.kind === 'stay';
  const contact = (property.whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '');
  const today = new Date().toISOString().slice(0, 10);

  async function enquire() {
    if (property.status !== 'available') { setFeedback('Please ask our team about this property’s current status.'); return; }
    if (stay && checkIn && checkOut && checkOut <= checkIn) { setFeedback('Check-out must be after check-in.'); return; }
    const message = [
      `Hello Levine Properties, I’m interested in ${stay ? 'booking' : 'viewing'} ${property.title}.`,
      `Reference: ${property.reference}`,
      ...(stay ? [`Check-in: ${checkIn || 'Please advise'}`, `Check-out: ${checkOut || 'Please advise'}`, `Guests: ${guests}`] : []),
      `Property: ${window.location.href}`,
      `Please confirm ${stay ? 'availability and booking details' : 'viewing details'}.`,
    ].join('\n');
    if (!contact) {
      try { await navigator.clipboard.writeText(message); setFeedback('Enquiry copied. Add the business WhatsApp number to enable direct chat.'); }
      catch { setFeedback('The business WhatsApp number has not been configured.'); }
      return;
    }
    trackEnquiry();
    window.open(`https://wa.me/${contact}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  return <main className="detail-page">
    <div className="detail-top"><Link href={stay ? '/stays' : '/buy'} className="back-link">← Back to {stay ? 'stays' : 'homes'}</Link><div className="detail-title"><div><span className="eyebrow dark">{property.reference} / {stay ? 'SHORT LET' : 'HOME FOR SALE'}</span><h1>{property.title}</h1><span>{property.location}</span></div></div></div>
    <div className="detail-gallery">{images.length ? <><button className="gallery-main" onClick={() => setLightbox(true)} aria-label="Open full gallery"><img src={images[index].url} alt={images[index].alt || property.title} /><span>{index + 1} / {images.length}</span></button><div className="gallery-side">{images.slice(1, 3).map((media, imageIndex) => <button key={media.id} onClick={() => { setIndex(imageIndex + 1); setLightbox(true); }} aria-label={`View photograph ${imageIndex + 2}`}><img src={media.url} alt={media.alt || property.title} /></button>)}{images.length === 1 && <div className="gallery-empty">LEVINE<br />PROPERTIES</div>}</div></> : <div className="gallery-empty">PROPERTY PHOTOGRAPHY COMING SOON</div>}</div>
    {video && <div className="property-video-preview"><video src={video.url} autoPlay muted loop playsInline preload="metadata" /><button className="video-tour" onClick={() => setVideoOpen(true)}>Watch the video tour <span>↗</span></button></div>}
    <div className="detail-columns"><div className="detail-copy"><div className="fact-row"><span>{property.bedrooms} bedrooms</span><span>{property.bathrooms} bathrooms</span><span>{stay ? `Up to ${property.maxGuests} guests` : 'For sale'}</span></div><h2>A closer look</h2><p>{property.description || 'Contact our team for more about this property.'}</p><hr /><h2>What this space offers</h2><div className="amenities">{property.amenities.length ? property.amenities.map((amenity) => <span key={amenity}>✓ &nbsp;{amenity}</span>) : <span>More details available on enquiry</span>}</div><hr /><h2>Location</h2><p>{property.location}</p><div className="location-panel">{property.area}<small>Lagos, Nigeria</small></div></div>
      <aside className="booking-card"><span className="eyebrow dark">{stay ? 'YOUR STAY' : 'YOUR NEXT HOME'}</span><div className="booking-price">{formatNaira(property.priceNgn)}{stay && <small> / night</small>}</div><div className="availability"><i /> {property.status}</div>{stay && <div className="booking-fields"><label>CHECK-IN<input aria-label="Check-in" type="date" min={today} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label><label>CHECK-OUT<input aria-label="Check-out" type="date" min={checkIn || today} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} /></label><label className="guest-field">GUESTS<select aria-label="Guests" value={guests} onChange={(event) => setGuests(Number(event.target.value))}>{Array.from({ length: Math.max(property.maxGuests, 1) }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i === 0 ? 'guest' : 'guests'}</option>)}</select></label></div>}<button className="button button-dark full" onClick={enquire}>{stay ? 'Enquire on WhatsApp' : 'Request a viewing'} <span>↗</span></button><p className="booking-note">{feedback || (stay ? 'Confirm availability directly with our team.' : 'Speak directly with our team about this home.')}</p></aside>
    </div>
    {stay && <div className="mobile-booking"><strong>{formatNaira(property.priceNgn)} <small>/ night</small></strong><button onClick={enquire}>Enquire ↗</button></div>}
    {lightbox && images.length > 0 && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Property gallery"><button className="close-lightbox" onClick={() => setLightbox(false)} aria-label="Close gallery">×</button><button className="previous" onClick={() => setIndex((index - 1 + images.length) % images.length)} aria-label="Previous photograph">‹</button><img src={images[index].url} alt={images[index].alt || property.title} /><button className="next" onClick={() => setIndex((index + 1) % images.length)} aria-label="Next photograph">›</button><span>{index + 1} / {images.length}</span></div>}
    {videoOpen && video && <div className="lightbox video-lightbox" role="dialog" aria-modal="true" aria-label="Video tour"><button className="close-lightbox" onClick={() => setVideoOpen(false)} aria-label="Close video">×</button><video src={video.url} controls autoPlay playsInline /></div>}
  </main>;
}
