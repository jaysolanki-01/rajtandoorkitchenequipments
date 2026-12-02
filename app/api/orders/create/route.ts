import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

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
  };

  // Use SECURITY DEFINER function — bypasses RLS regardless of client key
  const { data: orderNumber, error: insertErr } = await userClient
    .rpc('create_order', {
      p_customer_name:  body.customer_name,
      p_email:          body.email,
      p_phone:          body.phone,
      p_address:        body.address,
      p_items:          body.items,
      p_subtotal:       body.subtotal,
      p_shipping:       body.shipping,
      p_total:          body.total,
      p_payment_method: body.payment_method ?? null,
      p_notes:          body.notes ?? null,
      p_user_id:        user.id,
    });

  if (insertErr || !orderNumber) {
    return Response.json({ error: insertErr?.message ?? 'Failed to create order.' }, { status: 500 });
  }

  // Auto-update inventory: mark ordered products as out of stock (best-effort)
  const productIds = body.items
    .map(i => i.id)
    .filter((id): id is string => typeof id === 'string' && id.length > 0);

  if (productIds.length > 0) {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const adminSb = serviceKey
      ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey)
      : userClient;
    await adminSb
      .from('products')
      .update({ in_stock: false })
      .in('id', productIds)
      .then(null, () => { /* don't block the order */ });
  }

  return Response.json({ orderNumber });
}
