import { supabaseServer } from '@/lib/supabaseServer';

// Song handoff: who a song is currently "with" and the one-line next step.
// Any member of the song's workspace can read and change it; the server
// checks membership because client roles cannot write to songs.

export const HANDOFF_NEXT_STEP_MAX = 200;

export interface SongHandoff {
  withUserId: string | null;
  nextStep: string;
  updatedByUserId: string | null;
  updatedAt: string | null;
}

export interface SnapshotSong extends SongHandoff {
  id: string;
  title: string;
  status: string | null;
  createdAt: string | null;
  /** Shared workspace priority (1 = top); null until the list is first ordered. */
  priorityRank: number | null;
}

type ReadResult<T> = { status: number; body: T | { error: string } };

const HANDOFF_COLUMNS = 'handoff_user_id, handoff_next_step, handoff_updated_by, handoff_updated_at';

type HandoffRow = {
  handoff_user_id?: string | null;
  handoff_next_step?: string | null;
  handoff_updated_by?: string | null;
  handoff_updated_at?: string | null;
};

function toHandoff(row: HandoffRow | null | undefined): SongHandoff {
  return {
    withUserId: row?.handoff_user_id ?? null,
    nextStep: row?.handoff_next_step ?? '',
    updatedByUserId: row?.handoff_updated_by ?? null,
    updatedAt: row?.handoff_updated_at ?? null,
  };
}

export function normalizeNextStep(value: unknown): string | null {
  if (value == null) return '';
  if (typeof value !== 'string') return null;
  // One line: collapse newlines and runs of whitespace.
  const collapsed = value.replace(/\s+/g, ' ').trim();
  if (collapsed.length > HANDOFF_NEXT_STEP_MAX) return null;
  return collapsed;
}

export async function readHandoffForWorkspace(songId: string, workspaceId: string): Promise<ReadResult<{ handoff: SongHandoff }>> {
  const { data, error } = await supabaseServer
    .from('songs')
    .select(`id, account_id, ${HANDOFF_COLUMNS}`)
    .eq('id', songId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return { status: 404, body: { error: 'Song not found.' } };
  if (!data.account_id || data.account_id !== workspaceId) {
    return { status: 403, body: { error: 'You do not have access to this song.' } };
  }

  return { status: 200, body: { handoff: toHandoff(data as HandoffRow) } };
}

export async function updateHandoffForWorkspace(
  songId: string,
  workspaceId: string,
  actorUserId: string,
  input: { withUserId?: unknown; nextStep?: unknown }
): Promise<ReadResult<{ handoff: SongHandoff }>> {
  const updates: Record<string, string | null> = {};

  if (input.withUserId !== undefined) {
    if (input.withUserId !== null && (typeof input.withUserId !== 'string' || !input.withUserId)) {
      return { status: 400, body: { error: 'Choose a workspace member.' } };
    }
    updates.handoff_user_id = input.withUserId as string | null;
  }

  if (input.nextStep !== undefined) {
    const nextStep = normalizeNextStep(input.nextStep);
    if (nextStep === null) {
      return { status: 400, body: { error: `Keep the next step under ${HANDOFF_NEXT_STEP_MAX} characters.` } };
    }
    updates.handoff_next_step = nextStep || null;
  }

  if (Object.keys(updates).length === 0) {
    return { status: 400, body: { error: 'Nothing to update.' } };
  }

  const { data: song, error: songError } = await supabaseServer
    .from('songs')
    .select('id, account_id')
    .eq('id', songId)
    .maybeSingle();

  if (songError) throw songError;
  if (!song) return { status: 404, body: { error: 'Song not found.' } };
  if (!song.account_id || song.account_id !== workspaceId) {
    return { status: 403, body: { error: 'You do not have access to this song.' } };
  }

  if (updates.handoff_user_id) {
    const { data: membership, error: membershipError } = await supabaseServer
      .from('account_members')
      .select('user_id')
      .eq('account_id', workspaceId)
      .eq('user_id', updates.handoff_user_id)
      .maybeSingle();

    if (membershipError) throw membershipError;
    if (!membership) {
      return { status: 400, body: { error: 'That person is not in this workspace.' } };
    }
  }

  const { data, error } = await supabaseServer
    .from('songs')
    .update({
      ...updates,
      handoff_updated_by: actorUserId,
      handoff_updated_at: new Date().toISOString(),
    })
    .eq('id', songId)
    .eq('account_id', workspaceId)
    .select(HANDOFF_COLUMNS)
    .single();

  if (error) throw error;

  return { status: 200, body: { handoff: toHandoff(data as HandoffRow) } };
}

export async function listSnapshotSongs(workspaceId: string): Promise<SnapshotSong[]> {
  const { data, error } = await supabaseServer
    .from('songs')
    .select(`id, title, status, created_at, priority_rank, ${HANDOFF_COLUMNS}`)
    .eq('account_id', workspaceId)
    .order('priority_rank', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map(row => {
    const song = row as HandoffRow & {
      id: string;
      title: string | null;
      status: string | null;
      created_at: string | null;
      priority_rank: number | null;
    };
    return {
      id: song.id,
      title: song.title?.trim() || 'Untitled song',
      status: song.status ?? null,
      createdAt: song.created_at ?? null,
      priorityRank: typeof song.priority_rank === 'number' ? song.priority_rank : null,
      ...toHandoff(song),
    };
  });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const PRIORITY_ORDER_MAX_SONGS = 2000;

// Save the workspace's shared song priority order (any member may do this).
export async function setSongPriorityOrderForWorkspace(
  workspaceId: string,
  songIds: unknown
): Promise<ReadResult<{ success: true }>> {
  if (
    !Array.isArray(songIds)
    || songIds.length === 0
    || songIds.length > PRIORITY_ORDER_MAX_SONGS
    || !songIds.every(id => typeof id === 'string' && UUID_PATTERN.test(id))
    || new Set(songIds).size !== songIds.length
  ) {
    return { status: 400, body: { error: 'Invalid song order.' } };
  }

  const { error } = await supabaseServer.rpc('set_song_priority_order', {
    p_account_id: workspaceId,
    p_song_ids: songIds,
  });

  if (error) throw error;

  return { status: 200, body: { success: true } };
}
