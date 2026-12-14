# Levine Properties

Next.js App Router + TypeScript property website and admin dashboard, backed by Supabase Postgres, Auth and Storage.

## Run locally

1. Install dependencies: `npm install`
2. Start the site: `npm run dev`
3. Open `http://localhost:3000`

Without Supabase environment variables, **development only** uses the nine illustrative properties in `prototype/data/listings.json`. The old local prototype is preserved in `prototype/` for reference. The production build does not silently use those sample listings.

## Connect Supabase

1. Apply `supabase/migrations/20261211000000_properties.sql`, then `supabase/migrations/20261212000000_site_media.sql`, then `supabase/migrations/20261212010000_site_media_video_analytics.sql`, then `supabase/migrations/20261214000000_property_reference.sql`, then `supabase/migrations/20261214010000_home_statement_media.sql` in your project's SQL Editor or migrations workflow. The last migration adds the homepage statement media position.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_WHATSAPP_NUMBER` in international digits without `+`. This workspace has a private `.env.local` with the supplied project and phone settings; it is excluded from the shared ZIP and source control.
3. In Supabase Authentication, create or invite the firm's email user and set a password through Supabase's own secure flow. Do not share the password here. After the user exists, grant admin access in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
   ```

   Confirm the SQL editor reports one inserted row. Only an account in `admin_users` can edit listings. Do not put a secret or service role key in a public environment variable.
4. Open `/admin/login`, sign in, and use **Add a property**. The LP reference is assigned when the new property is saved. Save as draft, preview and upload photos or videos, then publish it. Public pages read only published properties. Up to four JPG/PNG/WebP/MP4 files (15 MB each) can be added per save. The first image is used as the cover. The dashboard separates Stays and Properties for sale, with quick Hide and Publish actions. Under **Page images and videos**, update the homepage hero, the Levine experience section, and four Sell page positions separately. Images must be under 8 MB and MP4 videos under 25 MB. Videos play muted and loop inline. Packaged images remain as defaults until an admin uploads replacements.

The dashboard counts page views and clicks to open WhatsApp during the last seven days, along with published stays and homes. An enquiry click is not a confirmed message or booking. Counts begin when the site events migration is applied; historical visits cannot be recovered.

Newly uploaded property photos and page media are stored in Supabase Storage. The nine legacy sample JPGs remain under `public/media` so older local references can still load.

The theme follows the visitor's device preference on first visit. The header switch stores a manual choice in that browser.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Featured stays and homes |
| `/stays` | Filterable short let inventory |
| `/stays/[id]` | Short let detail and WhatsApp booking enquiry |
| `/buy` | Filterable homes for sale |
| `/buy/[id]` | Sale detail and viewing enquiry |
| `/sell` | Owner consultation via WhatsApp |
| `/admin/login` | Staff sign in |
| `/admin` | Protected inventory and add button |
| `/admin/new` | New property form |
| `/admin/properties/[id]` | Edit, publish and add/remove media |

The `[id]` value is the Supabase UUID. Each detail page supplies property specific Open Graph metadata and a cover image. A public domain and publicly reachable cover image are needed for WhatsApp previews; click to chat does not attach an image directly.

## Current boundary

The app builds and type checks, but the supplied Supabase project could not be reached from this workspace, so the migrations, Auth user and live insert/upload flow have not yet been verified against that project. Run the SQL and grant the admin user before expecting the configured site to load inventory. The old prototype stays in `prototype/`. There is no payment or compulsory customer account. The admin form currently adds and removes media; drag ordering and automatic deletion of removed files from Storage are future enhancements.
