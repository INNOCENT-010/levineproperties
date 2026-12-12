'use client';

import { useState } from 'react';
import { trackEnquiry } from '@/components/site-tracker';

export function SellForm() {
  const [feedback, setFeedback] = useState('');
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '');
    const message = `Hello Levine Properties, I would like a consultation.\nName: ${values.name}\nLocation: ${values.location}\nProperty type: ${values.type}\nInterest: ${values.intent}\nExpected price: ${values.price || 'To discuss'}`;
    if (!number) { navigator.clipboard.writeText(message).then(() => setFeedback('Message copied. Add the business WhatsApp number to enable direct chat.')).catch(() => setFeedback('The business WhatsApp number has not been configured.')); return; }
    trackEnquiry();
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }
  return <form className="sell-form" onSubmit={submit}><label>Your name<input name="name" required placeholder="Full name" /></label><label>Property location<input name="location" required placeholder="Area and city" /></label><div className="form-pair"><label>Property type<select name="type"><option>Apartment</option><option>Duplex</option><option>Detached house</option><option>Other</option></select></label><label>I’m interested in<select name="intent"><option>Selling my property</option><option>Listing a short let</option></select></label></div><label>Expected price (optional)<input name="price" placeholder="₦" /></label><button className="button button-dark full">Continue on WhatsApp ↗</button><small role="status">{feedback || 'Your details are added to a WhatsApp message. No form submission is stored.'}</small></form>;
}
