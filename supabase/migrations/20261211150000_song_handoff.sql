-- Song handoff: who a song is currently "with" and the one-line next step.
-- Shown on the song page and on the workspace snapshot page (/snapshot).
-- Writes go through PATCH /api/songs/:songId/handoff (service role), which
-- checks workspace membership; client roles already have no write grants on
-- songs, and member reads keep using the existing songs RLS.

alter table public.songs
  add column if not exists handoff_user_id uuid references auth.users(id) on delete set null,
  add column if not exists handoff_next_step text,
  add column if not exists handoff_updated_by uuid references auth.users(id) on delete set null,
  add column if not exists handoff_updated_at timestamptz;

do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'songs_handoff_next_step_length'
  ) then
    alter table public.songs
      add constraint songs_handoff_next_step_length
      check (handoff_next_step is null or char_length(handoff_next_step) <= 200);
  end if;
end $$;
