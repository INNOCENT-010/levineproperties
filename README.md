# Levine Properties

Next.js App Router + TypeScript property website and admin dashboard, backed by Supabase Postgres, Auth and Storage.

## Run locally

1. Install dependencies: `npm install`
2. Start the site: `npm run dev`
3. Open `http://localhost:3000`

Without Supabase environment variables, **development only** uses the nine illustrative properties in `prototype/data/listings.json`. The old local prototype is preserved in `prototype/` for reference. The production build does not silently use those sample listings.

## Connect Supabase

1. Apply `supabase/migrations/20261211000000_properties.sql`, then `supabase/migrations/20261212000000_site_media.sql`, then `supabase/migrations/20261212010000_site_media_video_analytics.sql` in your project's SQL Editor or migrations workflow. The last migration enables four independent Sell page positions, MP4 media and activity counts.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_WHATSAPP_NUMBER` in international digits without `+`. This workspace has a private `.env.local` with the supplied project and phone settings; it is excluded from the shared ZIP and source control.
3. In Supabase Authentication, create or invite the firm's email user and set a password through Supabase's own secure flow. Do not share the password here. After the user exists, grant admin access in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
   ```

   Confirm the SQL editor reports one inserted row. Only an account in `admin_users` can edit listings. Do not put a secret or service role key in a public environment variable.
4. Open `/admin/login`, sign in, and use **Add a property**. Save as draft, upload photos, then change visibility to Published. Public pages read only published properties. Up to four JPG/PNG/WebP/MP4 files (15 MB each) can be added per save. The first image is used as the cover. Under **Page media** in `/admin`, replace the homepage hero and four Sell page positions separately. Images must be under 8 MB and MP4 videos under 25 MB. Videos play muted and loop inline. The packaged images remain as defaults until an admin uploads replacements.

The dashboard counts page views and clicks to open WhatsApp during the last seven days, along with published stays and homes. An enquiry click is not a confirmed message or booking. Counts begin when the site events migration is applied; historical visits cannot be recovered.

### Move existing images into Storage

In `/admin`, select **Move existing images** after applying the migrations above. This uploads the packaged homepage and Sell hero images into `site-assets` and changes `site_media` to their public Storage URLs. It also moves up to six existing listing photos per click into `property-media` and updates their `property_media.url` rows. Repeat until no supported records remain. The older nine sample JPGs are included under `public/media` temporarily so legacy `/media/sample-*.jpg` records can be recovered. Existing Unsplash images can also be imported. Other external hosts and missing local files require reupload through the property editor. Newly uploaded property photos and hero replacements already use Supabase Storage.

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
