import { createBrowserClient } from '@supabase/ssr';

// ── Formatted ID helpers ──────────────────────────────────────────────────────
export function fmtProductId(n: number | null | undefined): string {
  if (!n) return '';
  return `PRD-${String(n).padStart(6, '0')}`;
}
export function fmtCustomerId(n: number | null | undefined): string {
  if (!n) return '';
  return `CUS-${String(n).padStart(6, '0')}`;
}

export type SupabaseProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  category_label: string;
  short_description: string;
  description: string;
  image: string;
  images: string[];
  price: number | null;
  currency: string;
  specs: { label: string; value: string }[];
  features: string[];
  is_demo: boolean;
  in_stock: boolean;
  price_label?: string | null;
  group_id?: string | null;
  warranty?: string | null;
  included?: string[] | null;
  tags?: string[] | null;
  product_number?: number | null;
};

export type QuoteInsert = {
  customer_name: string;
  email: string;
  phone?: string;
  business_name?: string;
  product_interest?: string;
  quantity?: string;
  requirements?: string;
  delivery_location?: string;
  source?: string;
};

export type OrderInsert = {
  customer_name: string;
  email: string;
  phone: string;
  address: Record<string, unknown>;
  items: unknown[];
  subtotal: number;
  shipping: number;
  total: number;
  payment_method?: string;
  user_id?: string;
  notes?: string;
  coupon_code?: string;
  coupon_discount?: number;
};

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';
  return createBrowserClient(url, key);
}

export async function fetchProducts(): Promise<SupabaseProduct[]> {
  const sb = getClient();
  const { data, error } = await sb
    .from('products')
    .select('*')
    .eq('is_demo', false)
    .order('name');
  if (error || !data?.length) return [];
  return data as SupabaseProduct[];
}

export async function insertQuote(payload: QuoteInsert): Promise<{ reference: string }> {
  const sb = getClient();
  // Call a SECURITY DEFINER function so the insert bypasses RLS with the anon key.
  const { data, error } = await sb.rpc('create_quote', {
    p_customer_name:    payload.customer_name,
    p_email:            payload.email,
    p_phone:            payload.phone            ?? null,
    p_business_name:    payload.business_name    ?? null,
    p_product_interest: payload.product_interest ?? null,
    p_quantity:         payload.quantity         ?? null,
    p_requirements:     payload.requirements     ?? null,
    p_delivery_location:payload.delivery_location ?? null,
    p_source:           payload.source           ?? 'website',
  });
  if (error) throw new Error(error.message);
  return { reference: data as string };
}

export async function insertOrder(payload: OrderInsert): Promise<{ orderNumber: string }> {
  const sb = getClient();
  const { data, error } = await sb
    .from('orders')
    .insert(payload)
    .select('order_number')
    .single();
  if (error) throw new Error(error.message);
  return { orderNumber: data.order_number };
}

// ── User orders ──────────────────────────────────────────────────────────────

export type OrderItem = {
  id?: string;
  name?: string;
  slug?: string | null;
  image?: string | null;
  qty?: number;
  quantity?: number;
  price?: number | null;
};

export type UserOrder = {
  order_number: string;
  status: string;
  created_at: string;
  subtotal: number;
  shipping: number;
  coupon_discount: number;
  coupon_code: string | null;
  total: number;
  payment_method: string;
  notes: string | null;
  items: OrderItem[];
  address: Record<string, unknown>;
  customer_name: string;
  email: string;
};

export async function fetchUserOrders(userId: string): Promise<UserOrder[]> {
  const sb = getClient();
  const { data, error } = await sb
    .from('orders')
    .select('order_number, status, created_at, total, payment_method, notes, items')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as UserOrder[];
}

export async function fetchUserOrder(userId: string, orderNumber: string): Promise<UserOrder | null> {
  const sb = getClient();
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .eq('order_number', orderNumber)
    .maybeSingle();
  if (error || !data) return null;
  return data as UserOrder;
}

// ── My customer number (CUS-XXXXXX) ─────────────────────────────────────────
export async function fetchMyCustomerNumber(userId: string): Promise<number | null> {
  const sb = getClient();
  try {
    const { data, error } = await sb
      .from('customers')
      .select('customer_number')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return (data as { customer_number: number }).customer_number ?? null;
  } catch {
    return null;
  }
}

// ── Cancel order (via server API route — needs service role) ─────────────────

export async function requestOrderCancellation(orderNumber: string): Promise<void> {
  const res = await fetch('/api/orders/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? 'Could not cancel order.');
}

// ── Track order (no auth — match by order_number + email) ────────────────────

export type OrderTrackStatus = {
  order_number: string;
  status: string;
  created_at: string;
  payment_method: string;
};

export async function fetchOrderStatus(orderNumber: string, email: string): Promise<OrderTrackStatus | null> {
  const sb = getClient();
  const { data, error } = await sb.rpc('track_order', {
    p_order_number: orderNumber.trim().toUpperCase(),
    p_email: email.trim().toLowerCase(),
  });
  if (error || !data?.length) return null;
  return data[0] as OrderTrackStatus;
}

// ── Profile update (via Supabase Auth) ───────────────────────────────────────

export async function updateProfile(payload: {
  full_name?: string;
  phone?: string;
  password?: string;
}): Promise<void> {
  const sb = getClient();
  const { password, ...meta } = payload;
  const updates: { data?: Record<string, string>; password?: string } = {};
  if (Object.keys(meta).length > 0) updates.data = meta;
  if (password) updates.password = password;
  const { error } = await sb.auth.updateUser(updates);
  if (error) throw new Error(error.message);
}

// ── Addresses (stored in user_metadata — no extra table needed) ──────────────

export type UserAddress = {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
};

export async function fetchUserAddresses(): Promise<UserAddress[]> {
  const sb = getClient();
  const { data: { user } } = await sb.auth.getUser();
  return (user?.user_metadata?.addresses as UserAddress[]) ?? [];
}

export async function saveUserAddress(address: Omit<UserAddress, 'id'>): Promise<void> {
  const sb = getClient();
  const { data: { user } } = await sb.auth.getUser();
  const existing = (user?.user_metadata?.addresses as UserAddress[]) ?? [];
  const updated = address.is_default ? existing.map(a => ({ ...a, is_default: false })) : existing;
  const { error } = await sb.auth.updateUser({
    data: { addresses: [...updated, { ...address, id: crypto.randomUUID() }] },
  });
  if (error) throw new Error(error.message);
}

export async function deleteUserAddress(id: string): Promise<void> {
  const sb = getClient();
  const { data: { user } } = await sb.auth.getUser();
  const existing = (user?.user_metadata?.addresses as UserAddress[]) ?? [];
  const { error } = await sb.auth.updateUser({
    data: { addresses: existing.filter(a => a.id !== id) },
  });
  if (error) throw new Error(error.message);
}

// ── Public blog posts ─────────────────────────────────────────────────────────

export type PublicBlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  body: Array<{
    type: 'p' | 'h2' | 'h3' | 'ul' | 'ol' | 'tip' | 'img';
    text?: string;
    items?: string[];
    src?: string;
    alt?: string;
    caption?: string;
  }>;
};

function rowToPost(row: Record<string, unknown>): PublicBlogPost {
  return {
    id:       row.id as string,
    slug:     row.slug as string,
    title:    row.title as string,
    excerpt:  row.excerpt as string,
    category: row.category as string,
    date:     row.date as string,
    readTime: row.read_time as string,
    image:    row.image as string,
    body:     (row.body as PublicBlogPost['body']) ?? [],
  };
}

export async function fetchPublishedPosts(): Promise<PublicBlogPost[]> {
  const sb = getClient();
  const { data, error } = await sb
    .from('blog_posts')
    .select('id, slug, title, excerpt, category, date, read_time, image, body')
    .eq('published', true)
    .order('created_at', { ascending: false });
  if (error || !data?.length) return [];
  return data.map(r => rowToPost(r as Record<string, unknown>));
}

export async function fetchPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  const sb = getClient();
  const { data, error } = await sb
    .from('blog_posts')
    .select('id, slug, title, excerpt, category, date, read_time, image, body')
    .eq('slug', slug)
    .eq('published', true)
    .single();
  if (error || !data) return null;
  return rowToPost(data as Record<string, unknown>);
}

// ── Public categories ────────────────────────────────────────────────────────

export type PublicCategory = {
  slug: string;
  label: string;
  description: string | null;
  image: string | null;
};

export async function fetchCategories(): Promise<PublicCategory[]> {
  const sb = getClient();
  const { data, error } = await sb
    .from('categories')
    .select('slug, name, description, image')
    .eq('is_active', true)
    .order('sort_order');
  if (error || !data?.length) return [];
  return (data as { slug: string; name: string; description: string | null; image: string | null }[])
    .map(c => ({ slug: c.slug, label: c.name, description: c.description, image: c.image }));
}
