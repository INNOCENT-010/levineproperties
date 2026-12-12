# Levine Properties prototype

A runnable, image led website for short lets, homes for sale and property owner consultations.

## Run

Requires Node.js 20 or newer. No package installation is needed.

```sh
npm run dev
```

Open `http://localhost:4173`. Set `PORT` to use another port. The public pages are `/`, `/stays`, `/buy`, `/sell`, `/saved`, and `/property/:slug`. The management **demo** is `/admin`.

## What works

- Responsive listing pages with location, bedroom, price and availability filters.
- Individual property pages with gallery, optional video tour, amenities, booking dates and guest count.
- WhatsApp enquiries with a property reference, unique link and entered booking details. The consultation form composes a WhatsApp message.
- Saved and recently viewed properties in local storage.
- Local management editor at `/admin` to add and edit listings, upload multiple photos, preview and reorder them, set the cover photo, pricing, availability, amenities, video tour URL, featured placement and property specific WhatsApp number. Archive a listing to remove it from public pages.
- New and edited listings are written to `data/listings.json`; uploaded photos go to `data/media/`. They appear on public pages and survive browser reloads.
- Server rendered Open Graph tags for every saved property URL. A deployed public URL can show its cover image preview in WhatsApp when the link is included in the message. WhatsApp click to chat cannot attach an image directly.

## Before launch

All property names, prices and third party Unsplash photographs are illustrative. Replace them with the firm's licensed media and verified inventory. Set the real WhatsApp number in the management demo to try an enquiry. A local `localhost` link cannot create a public WhatsApp preview.

The management editor writes to local project files and is intentionally bound to `127.0.0.1`. It has **no login system** and must not be exposed publicly. For production, connect authenticated write endpoints, a database, durable media storage, availability management, a public domain, deployment and analytics. The outbound click count and default WhatsApp number are browser local demo settings, not a shared booking system.

The editor supports JPG, PNG and WebP photo uploads up to 8 MB each, plus hosted photo and video URLs. No online payment or customer registration is included.
