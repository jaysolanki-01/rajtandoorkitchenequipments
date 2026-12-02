import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

export async function POST(req: NextRequest) {
  // Verify the caller is authenticated
  const cookieStore = await cookies();
  const userClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    },
  );

  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) {
    return Response.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  const body = await req.json() as {
    customer_name: string;
    email: string;
    phone: string;
    address: Record<string, unknown>;
    items: { id?: string; name?: string; slug?: string | null; image?: string | null; qty?: number; price?: number | null }[];
    subtotal: number;
    shipping: number;
    total: number;
    payment_method?: string;
    notes?: string;
    coupon_code?: string;
    coupon_discount?: number;
  };

  const orderPayload = {
    customer_name:  body.customer_name,
    email:          body.email,
    phone:          body.phone,
    address:        body.address,
    items:          body.items,
    subtotal:       body.subtotal,
    shipping:       body.shipping,
    total:          body.total,
    payment_method: body.payment_method ?? null,
    notes:          body.notes ?? null,
    user_id:        user.id,
  };

  // Try service-role client first (bypasses RLS); fall back to authenticated
  // user client which satisfies the orders_insert_own RLS policy.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const sb = serviceKey
    ? serviceClient()
    : userClient;

  const { data: order, error: insertErr } = await sb
    .from('orders')
    .insert(orderPayload)
    .select('order_number')
    .single();

  if (insertErr || !order) {
    return Response.json({ error: insertErr?.message ?? 'Failed to create order.' }, { status: 500 });
  }

  const orderNumber = (order as { order_number: string }).order_number;

  // Auto-update inventory: mark ordered products as out of stock (best-effort)
  const productIds = body.items
    .map(i => i.id)
    .filter((id): id is string => typeof id === 'string' && id.length > 0);

  if (productIds.length > 0) {
    const adminSb = serviceKey ? serviceClient() : userClient;
    await adminSb
      .from('products')
      .update({ in_stock: false })
      .in('id', productIds)
      .then(null, () => { /* don't block the order */ });
  }

  return Response.json({ orderNumber });
}
