import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { supabaseServer } from '@/lib/supabaseServer';
import { resolveSyncContact } from '@/lib/syncPack';
import { normalizeSyncEmail } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

function payload(contact: Awaited<ReturnType<typeof resolveSyncContact>>) {
  return {
    name: contact.customName ?? '',
    email: contact.customEmail ?? '',
    defaultName: contact.ownerName ?? '',
    defaultEmail: contact.ownerEmail ?? '',
  };
}

// The contact shown on every sync pack in the workspace. Owner only, like the
// sync packs themselves.
export async function GET() {
  try {
    noStore();
    const resolved = await resolveCanonicalIdentity();
    if (!resolved) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    if (resolved.identity.membershipRole !== 'owner') {
      return NextResponse.json({ error: 'Only the workspace owner can manage the sync contact.' }, { status: 403 });
    }
    return NextResponse.json(payload(await resolveSyncContact(resolved.identity.workspaceId)), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-contact] read failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load the sync contact.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    noStore();
    const resolved = await resolveCanonicalIdentity();
    if (!resolved) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    if (resolved.identity.membershipRole !== 'owner') {
      return NextResponse.json({ error: 'Only the workspace owner can manage the sync contact.' }, { status: 403 });
    }
    const body = await readCollaborationInput(req);
    if (!body) return NextResponse.json({ error: 'Invalid contact.' }, { status: 400 });
    const email = normalizeSyncEmail(body.email);
    if (email === null) return NextResponse.json({ error: 'Enter a valid email address, or leave it empty to use yours.' }, { status: 400 });
    const name = typeof body.name === 'string' ? body.name.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '';
    if (name.length > 80) return NextResponse.json({ error: 'Name is too long.' }, { status: 400 });

    const { error } = await supabaseServer.from('workspace_sync_settings').upsert({
      account_id: resolved.identity.workspaceId,
      contact_name: name || null,
      contact_email: email || null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'account_id' });
    if (error) throw error;

    return NextResponse.json(payload(await resolveSyncContact(resolved.identity.workspaceId)), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-contact] save failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not save the sync contact.' }, { status: 500 });
  }
}
