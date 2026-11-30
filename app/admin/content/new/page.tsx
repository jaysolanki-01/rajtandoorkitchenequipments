'use client';
import { BlogPostEditor } from '../../../../src/components/admin/BlogPostEditor';

export default function NewContentPage() {
  return (
    <div>
      <title>New Article | Admin</title>
      <BlogPostEditor mode="new" />
    </div>
  );
}
