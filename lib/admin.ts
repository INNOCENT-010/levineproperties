import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const cookieName = 'levine_admin_session';

export type AdminSession = { access_token: string; refresh_token: string; expires_at: number };

export function supabaseConfig() {
  if (!url || !key) throw new Error('Supabase environment variables are missing.');
  return { url, key };
}

export async function readSession(): Promise<AdminSession | null> {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as AdminSession;
    if (typeof parsed.access_token !== 'string' || typeof parsed.refresh_token !== 'string' || typeof parsed.expires_at !== 'number') return null;
    return parsed;
  } catch { return null; }
}

export async function writeSession(session: AdminSession | null) {
  const store = await cookies();
  if (!session) { store.delete(cookieName); return; }
  store.set(cookieName, JSON.stringify(session), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
    path: '/', maxAge: 60 * 60 * 24 * 7,
  });
}

export async function refreshSession(session: AdminSession): Promise<AdminSession | null> {
  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: session.refresh_token }), cache: 'no-store',
  });
  if (!response.ok) return null;
  const result = await response.json() as { access_token: string; refresh_token: string; expires_in: number };
  return { access_token: result.access_token, refresh_token: result.refresh_token, expires_at: Date.now() + result.expires_in * 1000 };
}

export async function isAdmin(session: AdminSession): Promise<boolean> {
  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/rest/v1/rpc/is_property_admin`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
    body: '{}', cache: 'no-store',
  });
  return response.ok && (await response.json()) === true;
}

export async function adminRequest(session: AdminSession, path: string, init: RequestInit = {}) {
  const { url, key } = supabaseConfig();
  return fetch(`${url}${path}`, {
    ...init, headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, ...init.headers },
    cache: 'no-store',
  });
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await readSession();
  if (!session) redirect('/admin/login');
  if (session.expires_at < Date.now() + 30_000) redirect('/admin/refresh');
  if (!(await isAdmin(session))) redirect('/admin/login?error=access');
  return session;
}
