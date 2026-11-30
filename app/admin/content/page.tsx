'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  fetchAdminBlogPosts, deleteBlogPost, updateBlogPost,
  type AdminBlogPost,
} from '../../../src/lib/supabase/admin';
import { BLOG_POSTS } from '../../../src/config/blogContent';

function fmtDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return s; }
}

function seedFromStatic(): Omit<AdminBlogPost, 'id' | 'created_at' | 'updated_at'>[] {
  return BLOG_POSTS.map(p => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    date: p.date,
    read_time: p.readTime,
    image: p.image,
    body: p.body as AdminBlogPost['body'],
    published: true,
  }));
}

export default function ContentPage() {
  const [posts, setPosts] = useState<AdminBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dbMissing, setDbMissing] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminBlogPosts();
      setPosts(data);
      if (data.length === 0) {
        // If the table is empty it may not exist yet — we'll know from the error path
      }
    } catch (e: unknown) {
      const msg = (e as Error).message ?? '';
      if (msg.includes('relation') || msg.includes('does not exist') || msg.includes('42P01')) {
        setDbMissing(true);
      } else {
        setError(msg || 'Failed to load blog posts');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteBlogPost(id);
      setPosts(ps => ps.filter(p => p.id !== id));
    } catch (e: unknown) {
      alert((e as Error).message || 'Failed to delete');
    } finally {
      setDeleting(null);
    }
  }

  async function handleTogglePublish(post: AdminBlogPost) {
    setToggling(post.id);
    try {
      await updateBlogPost(post.id, { published: !post.published });
      setPosts(ps => ps.map(p => p.id === post.id ? { ...p, published: !p.published } : p));
    } catch (e: unknown) {
      alert((e as Error).message || 'Failed to update');
    } finally {
      setToggling(null);
    }
  }

  const filtered = posts.filter(p => {
    if (filter === 'published') return p.published;
    if (filter === 'draft') return !p.published;
    return true;
  });

  const categories = [...new Set(posts.map(p => p.category))].filter(Boolean);

  return (
    <div>
      <title>Content | Admin</title>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--admin-fg)', margin: 0 }}>Blog Content</h1>
          <p style={{ fontSize: 13, color: 'var(--admin-fg-muted)', marginTop: 3 }}>
            {loading ? 'Loading…' : `${posts.length} article${posts.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link
          href="/admin/content/new"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'var(--adm-gold)', color: '#fff', textDecoration: 'none',
            padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
          }}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> New Article
        </Link>
      </div>

      {/* DB missing notice */}
      {dbMissing && (
        <div style={{
          background: '#fef9c3', border: '1px solid #fde047', borderRadius: 10,
          padding: '16px 20px', marginBottom: 24,
        }}>
          <div style={{ fontWeight: 600, color: '#854d0e', marginBottom: 6 }}>Database table not set up yet</div>
          <p style={{ fontSize: 13, color: '#78350f', margin: '0 0 12px' }}>
            Run this SQL in your Supabase SQL editor to create the <code>blog_posts</code> table:
          </p>
          <pre style={{
            background: '#1e1b10', color: '#fef3c7', borderRadius: 8, padding: '14px 16px',
            fontSize: 11.5, overflowX: 'auto', margin: 0, lineHeight: 1.6,
          }}>{`create table if not exists blog_posts (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  excerpt     text not null default '',
  category    text not null default '',
  date        text not null default '',
  read_time   text not null default '',
  image       text not null default '',
  body        jsonb not null default '[]',
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- RLS: only service role can write
alter table blog_posts enable row level security;
create policy "Public read published" on blog_posts
  for select using (published = true);
create policy "Service full access" on blog_posts
  using (auth.role() = 'service_role');`}</pre>
          <p style={{ fontSize: 12, color: '#78350f', marginTop: 10, marginBottom: 0 }}>
            After creating the table,{' '}
            <button
              onClick={load}
              style={{ background: 'none', border: 'none', color: '#b45309', textDecoration: 'underline', cursor: 'pointer', fontSize: 12, padding: 0 }}
            >
              reload this page
            </button>
            .
          </p>
        </div>
      )}

      {error && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '12px 16px', marginBottom: 20, color: '#991b1b', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Filter row */}
      {!dbMissing && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {(['all', 'published', 'draft'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`admin-filter-btn${filter === f ? ' active' : ''}`}
              style={{ textTransform: 'capitalize' }}
            >
              {f}
              <span style={{
                marginLeft: 6, fontSize: 11, background: filter === f ? 'var(--admin-accent)' : 'var(--admin-border)',
                color: filter === f ? '#fff' : 'var(--admin-fg-muted)',
                padding: '1px 7px', borderRadius: 99,
              }}>
                {f === 'all' ? posts.length : f === 'published' ? posts.filter(p => p.published).length : posts.filter(p => !p.published).length}
              </span>
            </button>
          ))}
          {categories.length > 0 && (
            <span style={{ fontSize: 12, color: 'var(--admin-fg-muted)', alignSelf: 'center', marginLeft: 8 }}>
              Categories: {categories.join(' · ')}
            </span>
          )}
        </div>
      )}

      {/* Table */}
      {!dbMissing && !loading && (
        <div className="admin-card">
          {filtered.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>✍️</div>
              <p style={{ color: 'var(--admin-fg-muted)', fontSize: 14, marginBottom: 16 }}>
                {filter === 'all' ? 'No articles yet.' : `No ${filter} articles.`}
              </p>
              {filter === 'all' && (
                <Link
                  href="/admin/content/new"
                  style={{ color: 'var(--admin-accent)', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}
                >
                  Write your first article →
                </Link>
              )}
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(post => (
                  <tr key={post.id}>
                    <td style={{ maxWidth: 320 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--admin-fg)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {post.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--admin-fg-muted)' }}>
                        /{post.slug} · {post.read_time}
                      </div>
                    </td>
                    <td>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 6,
                        background: 'var(--adm-gold-dim)', color: 'var(--adm-gold)',
                      }}>
                        {post.category || '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--admin-fg-muted)', whiteSpace: 'nowrap' }}>
                      {post.date || fmtDate(post.created_at)}
                    </td>
                    <td>
                      <button
                        onClick={() => handleTogglePublish(post)}
                        disabled={toggling === post.id}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 100, border: 'none', cursor: 'pointer',
                          fontSize: 11, fontWeight: 600,
                          background: post.published ? '#dcfce7' : '#f1f0ee',
                          color: post.published ? '#166534' : 'var(--admin-fg-muted)',
                          opacity: toggling === post.id ? 0.6 : 1,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: post.published ? '#16a34a' : '#9ca3af', flexShrink: 0 }} />
                        {post.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          style={{ fontSize: 12, color: 'var(--admin-fg-muted)', textDecoration: 'none' }}
                        >
                          View ↗
                        </Link>
                        <Link
                          href={`/admin/content/edit/${post.id}`}
                          style={{
                            fontSize: 12, fontWeight: 500, color: 'var(--admin-accent)',
                            textDecoration: 'none', padding: '4px 10px',
                            border: '1px solid var(--admin-border)', borderRadius: 6,
                          }}
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(post.id, post.title)}
                          disabled={deleting === post.id}
                          style={{
                            fontSize: 12, fontWeight: 500, color: '#991b1b',
                            background: 'none', border: '1px solid #fca5a5',
                            borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
                            opacity: deleting === post.id ? 0.5 : 1,
                          }}
                        >
                          {deleting === post.id ? '…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {loading && !dbMissing && (
        <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--admin-fg-muted)', fontSize: 13 }}>
          Loading articles…
        </div>
      )}
    </div>
  );
}
