-- B53: delete one finalized song version and release its audio bytes in one
-- database transaction. Mirrors delete_song_and_release_storage: the API
-- checks the caller is the workspace owner, calls this as service_role, then
-- removes the returned audio object from Storage.
--
-- Comment threads on the version cascade (comment_threads.song_version_id ON
-- DELETE CASCADE). Actions resolved in it keep their row and lose the link
-- (actions.resolved_in_version_id ON DELETE SET NULL). Remaining versions keep
-- their numbers; the next upload takes max(version_number) + 1.

CREATE OR REPLACE FUNCTION public.delete_version_and_release_storage(
  p_version_id UUID,
  p_account_id UUID
)
RETURNS TABLE(file_path TEXT, released_bytes BIGINT, next_version_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_song_id UUID;
  path_to_remove TEXT;
  bytes_to_release BIGINT;
  remaining_version_id UUID;
BEGIN
  SELECT sv.song_id
  INTO target_song_id
  FROM public.song_versions sv
  WHERE sv.id = p_version_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Version not found' USING ERRCODE = 'P0002';
  END IF;

  -- Same lock order as song deletion and upload: song, versions, account.
  PERFORM 1
  FROM public.songs
  WHERE id = target_song_id
    AND account_id = p_account_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Version does not belong to the supplied account' USING ERRCODE = '42501';
  END IF;

  PERFORM 1
  FROM public.song_versions
  WHERE song_id = target_song_id
  FOR UPDATE;

  SELECT
    NULLIF(btrim(sv.file_path), ''),
    greatest(coalesce(sv.file_size_bytes, 0), 0)
  INTO path_to_remove, bytes_to_release
  FROM public.song_versions sv
  WHERE sv.id = p_version_id
    AND sv.upload_finalized_at IS NOT NULL;

  IF NOT FOUND THEN
    -- Pending uploads are cancelled through the finalize route instead.
    RAISE EXCEPTION 'Version not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT sv.id
  INTO remaining_version_id
  FROM public.song_versions sv
  WHERE sv.song_id = target_song_id
    AND sv.id <> p_version_id
    AND sv.upload_finalized_at IS NOT NULL
  ORDER BY sv.version_number DESC
  LIMIT 1;

  IF remaining_version_id IS NULL THEN
    RAISE EXCEPTION 'A song must keep at least one version' USING ERRCODE = '23514';
  END IF;

  PERFORM 1
  FROM public.accounts
  WHERE id = p_account_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Account not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.accounts
  SET storage_bytes_used = greatest(0, coalesce(storage_bytes_used, 0) - bytes_to_release)
  WHERE id = p_account_id;

  DELETE FROM public.song_versions
  WHERE id = p_version_id;

  RETURN QUERY SELECT path_to_remove, bytes_to_release, remaining_version_id;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_version_and_release_storage(UUID, UUID)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_version_and_release_storage(UUID, UUID)
  TO service_role;
