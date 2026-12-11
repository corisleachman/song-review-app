-- Snapshot priority order: a shared, per-workspace order for songs that any
-- member can set by dragging rows on /snapshot. Lower rank = higher priority;
-- songs without a rank (for example new uploads) sort after ranked songs.
-- The API checks membership and calls set_song_priority_order as service_role.

ALTER TABLE public.songs
  ADD COLUMN IF NOT EXISTS priority_rank INTEGER;

CREATE INDEX IF NOT EXISTS songs_account_priority_rank_idx
  ON public.songs (account_id, priority_rank);

-- Write the whole order in one statement so a save is all-or-nothing.
-- Ids that are not songs in p_account_id are ignored; workspace songs left out
-- of the list lose their rank and drop to the bottom.
CREATE OR REPLACE FUNCTION public.set_song_priority_order(
  p_account_id UUID,
  p_song_ids UUID[]
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE public.songs s
  SET priority_rank = ranked.ord
  FROM (
    SELECT o.id, min(o.ord)::INTEGER AS ord
    FROM unnest(p_song_ids) WITH ORDINALITY AS o(id, ord)
    GROUP BY o.id
  ) ranked
  WHERE s.id = ranked.id
    AND s.account_id = p_account_id;

  GET DIAGNOSTICS updated_count = ROW_COUNT;

  UPDATE public.songs
  SET priority_rank = NULL
  WHERE account_id = p_account_id
    AND priority_rank IS NOT NULL
    AND NOT (id = ANY (p_song_ids));

  RETURN updated_count;
END;
$$;

REVOKE ALL ON FUNCTION public.set_song_priority_order(UUID, UUID[])
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_song_priority_order(UUID, UUID[])
  TO service_role;
