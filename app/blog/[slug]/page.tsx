import { Suspense } from 'react';
import { BlogPostPage } from '../../../src/views/BlogPostPage';
import { getPostBySlug, BLOG_POSTS } from '../../../src/config/blogContent';
import type { Metadata } from 'next';

export async function generateStaticParams() {
  return BLOG_POSTS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Article Not Found | Raj Tandoor Blog' };
  return {
    title: `${post.title} | Raj Tandoor Blog`,
    description: post.excerpt,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <BlogPostPage slug={slug} />
    </Suspense>
  );
}
