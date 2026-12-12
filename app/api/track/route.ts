export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return new Response(null, { status: 403 });
  let body: { event?: string; path?: string };
  try { body = await request.json(); } catch { return new Response(null, { status: 400 }); }
  const event = body.event;
  const path = body.path;
  if (!['page_view', 'enquiry_click'].includes(event || '') || typeof path !== 'string' ||
      !/^\/(?:$|stays(?:\/[^/]+)?$|buy(?:\/[^/]+)?$|sell$)/.test(path) || path.length > 200)
    return new Response(null, { status: 400 });
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return new Response(null, { status: 204 });
  try {
    const saved = await fetch(`${base}/rest/v1/site_events`, {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: event, page_path: path }), cache: 'no-store',
    });
    return new Response(null, { status: saved.ok ? 204 : 503 });
  } catch { return new Response(null, { status: 503 }); }
}
