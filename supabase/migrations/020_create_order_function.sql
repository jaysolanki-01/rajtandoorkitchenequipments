-- ── 020: SECURITY DEFINER function to insert orders (bypasses RLS) ───────────
-- Called from the /api/orders/create server route via .rpc().
-- SECURITY DEFINER means it runs with the table owner's privileges,
-- bypassing row-level security regardless of which client key is used.

create or replace function public.create_order(
  p_customer_name  text,
  p_email          text,
  p_phone          text,
  p_address        jsonb,
  p_items          jsonb,
  p_subtotal       numeric,
  p_shipping       numeric,
  p_total          numeric,
  p_payment_method text,
  p_notes          text,
  p_user_id        uuid
) returns text
language sql security definer
as $$
  insert into public.orders (
    customer_name, email, phone, address, items,
    subtotal, shipping, total, payment_method, notes, user_id
  ) values (
    p_customer_name, p_email, p_phone, p_address, p_items,
    p_subtotal, p_shipping, p_total, p_payment_method, p_notes, p_user_id
  )
  returning order_number;
$$;

-- Allow authenticated users (and anon as safety net) to call this function
grant execute on function public.create_order to authenticated, anon;
