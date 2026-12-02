import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

// Public uptime check: the app server is running and the database answers a
// tiny read. Returns only "ok" or "error", never data or error details.
export async function GET() {
  const headers = { 'Cache-Control': 'no-store, max-age=0' };
  try {
    const { error } = await supabaseServer.from('accounts').select('id', { head: true }).limit(1);
    if (error) throw error;
    return NextResponse.json({ status: 'ok', database: 'ok' }, { status: 200, headers });
  } catch {
    console.error('[health] Database check failed.');
    return NextResponse.json({ status: 'error', database: 'error' }, { status: 503, headers });
  }
}
