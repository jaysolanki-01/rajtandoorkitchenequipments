-- ── 019: Allow authenticated users to insert their own orders ─────────────────
-- Without this policy, authenticated users cannot place orders via the
-- anon/authenticated Supabase client (the service-role API route bypasses RLS,
-- but this policy acts as a safety net when that key is unavailable).

create policy "orders_insert_own" on public.orders
  for insert
  to authenticated
  with check (auth.uid() = user_id);
