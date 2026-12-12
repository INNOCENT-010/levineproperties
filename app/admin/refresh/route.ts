import { NextResponse } from 'next/server';
import { isAdmin, readSession, refreshSession, writeSession } from '@/lib/admin';

export async function GET(request: Request) {
  const session = await readSession();
  if (session) {
    try {
      const renewed = await refreshSession(session);
      if (renewed && await isAdmin(renewed)) {
        await writeSession(renewed);
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    } catch { /* sign in again */ }
  }
  await writeSession(null);
  return NextResponse.redirect(new URL('/admin/login', request.url));
}
