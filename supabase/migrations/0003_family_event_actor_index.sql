-- Deleting an account clears its id from case history (on delete set null).
-- This index keeps that from scanning every event.
create index if not exists family_case_events_actor_idx
  on public.family_case_events (actor_id) where actor_id is not null;
