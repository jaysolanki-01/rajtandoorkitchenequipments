'use client';
import { useEffect, useState } from 'react';
import { use } from 'react';
import { BlogPostEditor } from '../../../../../src/components/admin/BlogPostEditor';
import { fetchAdminBlogPostById, type AdminBlogPost } from '../../../../../src/lib/supabase/admin';

export default function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<AdminBlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminBlogPostById(id)
      .then(p => {
        if (!p) setError('Article not found');
        else setPost(p);
      })
      .catch(e => setError((e as Error).message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '64px 0', textAlign: 'center', color: 'var(--admin-fg-muted)', fontSize: 13 }}>
        Loading article…
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div style={{ color: '#991b1b', fontSize: 14, marginBottom: 12 }}>{error || 'Article not found'}</div>
        <a href="/admin/content" style={{ color: 'var(--admin-accent)', fontSize: 13 }}>← Back to Content</a>
      </div>
    );
  }

  return (
    <div>
      <title>{post.title} | Admin</title>
      <BlogPostEditor mode="edit" initial={post} />
    </div>
  );
}
