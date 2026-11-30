'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  createBlogPost, updateBlogPost, deleteBlogPost, uploadBlogImage,
  type AdminBlogPost, type AdminBlogSection,
} from '../../lib/supabase/admin';

const CATEGORIES = ['Tips & Care', 'Buying Guide', 'Maintenance', 'Industry', 'Operations'];
const SECTION_TYPES: { value: AdminBlogSection['type']; label: string }[] = [
  { value: 'p',   label: 'Paragraph' },
  { value: 'h2',  label: 'Heading 2' },
  { value: 'h3',  label: 'Heading 3' },
  { value: 'ul',  label: 'Bullet List' },
  { value: 'ol',  label: 'Numbered List' },
  { value: 'tip', label: 'Tip / Callout' },
  { value: 'img', label: 'Image' },
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function newSection(type: AdminBlogSection['type'] = 'p'): AdminBlogSection {
  if (type === 'ul' || type === 'ol') return { type, items: [''] };
  if (type === 'img') return { type, src: '', alt: '', caption: '' };
  return { type, text: '' };
}

const inp: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  padding: '8px 11px', borderRadius: 7, fontSize: 13,
  border: '1px solid var(--admin-border)', background: 'var(--admin-card)',
  color: 'var(--admin-fg)', fontFamily: 'inherit',
};

const label: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600,
  textTransform: 'uppercase', letterSpacing: '0.07em',
  color: 'var(--admin-fg-muted)', marginBottom: 5,
};

function FieldRow({ l, children }: { l: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={label}>{l}</label>
      {children}
    </div>
  );
}

function SectionEditor({
  section, index, total,
  onChange, onDelete, onMove,
}: {
  section: AdminBlogSection; index: number; total: number;
  onChange: (s: AdminBlogSection) => void;
  onDelete: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const isListType = section.type === 'ul' || section.type === 'ol';
  const isImgType = section.type === 'img';

  function setItems(items: string[]) { onChange({ ...section, items }); }
  function setText(text: string) { onChange({ ...section, text }); }

  return (
    <div style={{
      border: '1px solid var(--admin-border)', borderRadius: 10,
      marginBottom: 10, overflow: 'hidden',
    }}>
      {/* Section header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'var(--adm-bg)', borderBottom: '1px solid var(--admin-border)',
        padding: '8px 12px',
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--admin-fg-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', flex: 1 }}>
          {SECTION_TYPES.find(t => t.value === section.type)?.label ?? section.type}
        </span>

        <select
          value={section.type}
          onChange={e => onChange(newSection(e.target.value as AdminBlogSection['type']))}
          style={{ ...inp, width: 'auto', padding: '3px 8px', fontSize: 12 }}
        >
          {SECTION_TYPES.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        <button
          onClick={() => onMove(-1)} disabled={index === 0}
          style={{ background: 'none', border: '1px solid var(--admin-border)', borderRadius: 5, padding: '3px 7px', cursor: 'pointer', color: 'var(--admin-fg-muted)', fontSize: 12, opacity: index === 0 ? 0.3 : 1 }}
          title="Move up"
        >↑</button>
        <button
          onClick={() => onMove(1)} disabled={index === total - 1}
          style={{ background: 'none', border: '1px solid var(--admin-border)', borderRadius: 5, padding: '3px 7px', cursor: 'pointer', color: 'var(--admin-fg-muted)', fontSize: 12, opacity: index === total - 1 ? 0.3 : 1 }}
          title="Move down"
        >↓</button>
        <button
          onClick={onDelete}
          style={{ background: 'none', border: '1px solid #fca5a5', borderRadius: 5, padding: '3px 7px', cursor: 'pointer', color: '#991b1b', fontSize: 12 }}
          title="Remove section"
        >✕</button>
      </div>

      {/* Section body */}
      <div style={{ padding: '12px 14px' }}>
        {isImgType ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input style={inp} placeholder="Image URL (/images/…)" value={section.src ?? ''} onChange={e => onChange({ ...section, src: e.target.value })} />
            <input style={inp} placeholder="Alt text" value={section.alt ?? ''} onChange={e => onChange({ ...section, alt: e.target.value })} />
            <input style={inp} placeholder="Caption (optional)" value={section.caption ?? ''} onChange={e => onChange({ ...section, caption: e.target.value })} />
          </div>
        ) : isListType ? (
          <div>
            {(section.items ?? []).map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                <span style={{ color: 'var(--admin-fg-muted)', fontSize: 12, paddingTop: 9, flexShrink: 0 }}>
                  {section.type === 'ol' ? `${i + 1}.` : '•'}
                </span>
                <input
                  style={{ ...inp, flex: 1 }}
                  value={item}
                  onChange={e => {
                    const items = [...(section.items ?? [])];
                    items[i] = e.target.value;
                    setItems(items);
                  }}
                  placeholder={`Item ${i + 1}`}
                />
                <button
                  onClick={() => setItems((section.items ?? []).filter((_, j) => j !== i))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 14, flexShrink: 0, padding: '0 4px' }}
                >✕</button>
              </div>
            ))}
            <button
              onClick={() => setItems([...(section.items ?? []), ''])}
              style={{ fontSize: 12, color: 'var(--admin-accent)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: 4 }}
            >
              + Add item
            </button>
          </div>
        ) : (
          <textarea
            style={{ ...inp, minHeight: section.type === 'p' || section.type === 'tip' ? 90 : 44, resize: 'vertical' }}
            value={section.text ?? ''}
            onChange={e => setText(e.target.value)}
            placeholder={
              section.type === 'h2' ? 'Section heading…' :
              section.type === 'h3' ? 'Sub-heading…' :
              section.type === 'tip' ? 'Tip / callout text…' :
              'Paragraph text…'
            }
          />
        )}
      </div>
    </div>
  );
}

type Props = {
  mode: 'new' | 'edit';
  initial?: AdminBlogPost;
};

export function BlogPostEditor({ mode, initial }: Props) {
  const router = useRouter();
  const imgInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [readTime, setReadTime] = useState(initial?.read_time ?? '');
  const [image, setImage] = useState(initial?.image ?? '');
  const [published, setPublished] = useState(initial?.published ?? true);
  const [sections, setSections] = useState<AdminBlogSection[]>(initial?.body ?? []);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched) setSlug(slugify(val));
  }

  function addSection(type: AdminBlogSection['type']) {
    setSections(ss => [...ss, newSection(type)]);
  }

  function updateSection(i: number, s: AdminBlogSection) {
    setSections(ss => ss.map((x, j) => j === i ? s : x));
  }

  function deleteSection(i: number) {
    setSections(ss => ss.filter((_, j) => j !== i));
  }

  function moveSection(i: number, dir: -1 | 1) {
    setSections(ss => {
      const arr = [...ss];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return arr;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !initial?.id) return;
    setUploadingImg(true);
    try {
      const url = await uploadBlogImage(file, initial.id);
      setImage(url);
    } catch (err) {
      alert((err as Error).message || 'Upload failed');
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSave() {
    if (!title.trim()) { setError('Title is required'); return; }
    if (!slug.trim()) { setError('Slug is required'); return; }
    setSaving(true);
    setError('');
    try {
      const payload = {
        slug: slug.trim(),
        title: title.trim(),
        excerpt: excerpt.trim(),
        category: category.trim(),
        date: date.trim(),
        read_time: readTime.trim(),
        image: image.trim(),
        body: sections,
        published,
      };
      if (mode === 'new') {
        const created = await createBlogPost(payload);
        router.replace(`/admin/content/edit/${created.id}`);
      } else {
        await updateBlogPost(initial!.id, payload);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (e: unknown) {
      setError((e as Error).message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initial?.id) return;
    if (!confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteBlogPost(initial.id);
      router.replace('/admin/content');
    } catch (e: unknown) {
      setError((e as Error).message || 'Failed to delete');
      setDeleting(false);
    }
  }

  return (
    <div style={{ maxWidth: 820 }}>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--admin-fg-muted)', marginBottom: 4 }}>
            <a href="/admin/content" style={{ color: 'var(--admin-fg-muted)', textDecoration: 'none' }}>Content</a>
            {' '}/{' '}
            <span>{mode === 'new' ? 'New Article' : 'Edit Article'}</span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--admin-fg)', margin: 0 }}>
            {mode === 'new' ? 'New Article' : (title || 'Edit Article')}
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {mode === 'edit' && initial?.slug && (
            <a
              href={`/blog/${initial.slug}`}
              target="_blank"
              style={{ fontSize: 12, color: 'var(--admin-fg-muted)', textDecoration: 'none', padding: '7px 14px', border: '1px solid var(--admin-border)', borderRadius: 7 }}
            >
              View live ↗
            </a>
          )}
          {mode === 'edit' && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              style={{ fontSize: 12, fontWeight: 600, color: '#991b1b', background: 'none', border: '1px solid #fca5a5', borderRadius: 7, padding: '7px 14px', cursor: 'pointer' }}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              fontSize: 13, fontWeight: 700, background: 'var(--adm-gold)', color: '#fff',
              border: 'none', borderRadius: 8, padding: '9px 22px', cursor: 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Saving…' : saved ? '✓ Saved' : mode === 'new' ? 'Create Article' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', marginBottom: 20, color: '#991b1b', fontSize: 13 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' }}>
        {/* Left: main content */}
        <div>
          <div className="admin-card" style={{ padding: '20px 22px', marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--admin-fg)', marginBottom: 16 }}>Article Details</div>

            <FieldRow l="Title">
              <input
                style={inp}
                value={title}
                onChange={e => handleTitleChange(e.target.value)}
                placeholder="Article title…"
              />
            </FieldRow>

            <FieldRow l="Slug">
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--admin-fg-muted)' }}>/blog/</span>
                <input
                  style={{ ...inp, paddingLeft: 44 }}
                  value={slug}
                  onChange={e => { setSlug(slugify(e.target.value)); setSlugTouched(true); }}
                  placeholder="article-slug"
                />
              </div>
            </FieldRow>

            <FieldRow l="Excerpt">
              <textarea
                style={{ ...inp, minHeight: 72, resize: 'vertical' }}
                value={excerpt}
                onChange={e => setExcerpt(e.target.value)}
                placeholder="Short description shown in the blog listing…"
              />
            </FieldRow>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <FieldRow l="Category">
                <input
                  list="cat-list"
                  style={inp}
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="e.g. Buying Guide"
                />
                <datalist id="cat-list">
                  {CATEGORIES.map(c => <option key={c} value={c} />)}
                </datalist>
              </FieldRow>
              <FieldRow l="Date">
                <input
                  style={inp}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  placeholder="e.g. Nov 2025"
                />
              </FieldRow>
              <FieldRow l="Read Time">
                <input
                  style={inp}
                  value={readTime}
                  onChange={e => setReadTime(e.target.value)}
                  placeholder="e.g. 5 min"
                />
              </FieldRow>
            </div>

            <FieldRow l="Featured Image URL">
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  style={{ ...inp, flex: 1 }}
                  value={image}
                  onChange={e => setImage(e.target.value)}
                  placeholder="/images/…"
                />
                {mode === 'edit' && (
                  <>
                    <button
                      onClick={() => imgInputRef.current?.click()}
                      disabled={uploadingImg}
                      style={{
                        fontSize: 12, fontWeight: 500, color: 'var(--admin-accent)',
                        background: 'none', border: '1px solid var(--admin-border)', borderRadius: 7,
                        padding: '0 12px', cursor: 'pointer', whiteSpace: 'nowrap',
                      }}
                    >
                      {uploadingImg ? 'Uploading…' : 'Upload'}
                    </button>
                    <input ref={imgInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                  </>
                )}
              </div>
            </FieldRow>

            {image && (
              <div style={{ marginTop: -4, marginBottom: 8 }}>
                <img src={image} alt="Featured" style={{ maxHeight: 120, borderRadius: 8, border: '1px solid var(--admin-border)' }} />
              </div>
            )}
          </div>

          {/* Body sections */}
          <div className="admin-card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--admin-fg)' }}>
                Article Body
                <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--admin-fg-muted)', fontWeight: 400 }}>
                  {sections.length} section{sections.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {sections.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--admin-fg-muted)', fontSize: 13, marginBottom: 12 }}>
                No sections yet. Add sections below to build the article.
              </div>
            )}

            {sections.map((sec, i) => (
              <SectionEditor
                key={i}
                section={sec}
                index={i}
                total={sections.length}
                onChange={s => updateSection(i, s)}
                onDelete={() => deleteSection(i)}
                onMove={dir => moveSection(i, dir)}
              />
            ))}

            {/* Add section buttons */}
            <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SECTION_TYPES.map(t => (
                <button
                  key={t.value}
                  onClick={() => addSection(t.value)}
                  style={{
                    fontSize: 12, fontWeight: 500, color: 'var(--admin-fg)',
                    background: 'var(--adm-bg)', border: '1px solid var(--admin-border)',
                    borderRadius: 7, padding: '6px 12px', cursor: 'pointer',
                  }}
                >
                  + {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: publish sidebar */}
        <div style={{ position: 'sticky', top: 76 }}>
          <div className="admin-card" style={{ padding: '18px 20px', marginBottom: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--admin-fg)', marginBottom: 14 }}>Publish</div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <div
                onClick={() => setPublished(p => !p)}
                style={{
                  width: 40, height: 22, borderRadius: 11, flexShrink: 0,
                  background: published ? '#16a34a' : '#d1d5db',
                  position: 'relative', transition: 'background 0.2s', cursor: 'pointer',
                }}
              >
                <div style={{
                  position: 'absolute', top: 3, left: published ? 21 : 3,
                  width: 16, height: 16, borderRadius: '50%', background: '#fff',
                  boxShadow: '0 1px 3px rgba(0,0,0,.2)', transition: 'left 0.2s',
                }} />
              </div>
              <span style={{ fontSize: 13, color: 'var(--admin-fg)', fontWeight: 500 }}>
                {published ? 'Published' : 'Draft'}
              </span>
            </label>

            <p style={{ fontSize: 11.5, color: 'var(--admin-fg-muted)', marginTop: 8, lineHeight: 1.5 }}>
              {published
                ? 'Visible to everyone on the blog.'
                : 'Only visible in the admin panel.'}
            </p>

            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                width: '100%', marginTop: 16,
                fontSize: 13, fontWeight: 700, background: 'var(--adm-gold)', color: '#fff',
                border: 'none', borderRadius: 8, padding: '10px 0', cursor: 'pointer',
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? 'Saving…' : saved ? '✓ Saved' : mode === 'new' ? 'Create Article' : 'Save Changes'}
            </button>
          </div>

          {mode === 'edit' && initial && (
            <div className="admin-card" style={{ padding: '14px 16px', fontSize: 12, color: 'var(--admin-fg-muted)' }}>
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: 'var(--admin-fg)' }}>ID</span>
                <div className="admin-mono" style={{ marginTop: 2, fontSize: 11, wordBreak: 'break-all' }}>{initial.id}</div>
              </div>
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: 'var(--admin-fg)' }}>Created</span>
                <div style={{ marginTop: 2 }}>{new Date(initial.created_at).toLocaleString('en-IN')}</div>
              </div>
              <div>
                <span style={{ fontWeight: 600, color: 'var(--admin-fg)' }}>Updated</span>
                <div style={{ marginTop: 2 }}>{new Date(initial.updated_at).toLocaleString('en-IN')}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 700px) {
          .blog-editor-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
