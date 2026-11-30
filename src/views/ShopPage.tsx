'use client';
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { seo } from '../config/site';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { ProductCard } from '../components/product/ProductCard';

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'name-asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default',    label: 'Featured'   },
  { value: 'price-asc',  label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'name-asc',   label: 'Name: A – Z' },
];

const PRICE_BANDS = [
  { value: 'all',       label: 'All Prices'              },
  { value: 'under-50k', label: 'Under ₹50,000'          },
  { value: '50k-1l',    label: '₹50,000 – ₹1,00,000'   },
  { value: '1l-5l',     label: '₹1,00,000 – ₹5,00,000' },
  { value: 'above-5l',  label: 'Above ₹5,00,000'        },
  { value: 'quote',     label: 'On Request'              },
];

const AVAIL_OPTIONS = [
  { value: 'all',    label: 'All Products'  },
  { value: 'priced', label: 'Price Listed'  },
  { value: 'quote',  label: 'Quote Only'    },
];

const CAT_ICONS: Record<string, React.ReactElement> = {
  all: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>,
  'tandoor-equipment': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2c0 0-4 3-4 7a4 4 0 0 0 8 0C12 5 8 2 8 2z"/><path d="M8 8c0 0-1.5 1-1.5 2.5a1.5 1.5 0 0 0 3 0C9.5 9 8 8 8 8z" fill="currentColor" stroke="none"/></svg>,
  'burners-gas-stoves': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41"/></svg>,
  'commercial-cooking-ranges': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="14" height="10" rx="1"/><path d="M1 7h14M4 4V2M8 4V2M12 4V2"/><circle cx="4" cy="10.5" r="1"/><circle cx="12" cy="10.5" r="1"/></svg>,
  'fryers-griddles': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 7h12l-1.5 6H3.5L2 7z"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/><path d="M8 1v2"/></svg>,
  'stainless-steel-fabrication': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 2.5a1.5 1.5 0 0 0-2.12 0L4 9.88V12h2.12l7.38-7.38a1.5 1.5 0 0 0 0-2.12z"/><path d="M11 5l1 1M2 14h4"/></svg>,
  'food-preparation-machines': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2h4v2l2 8H4L6 4V2z"/><path d="M4 12h8M5 2h6"/><path d="M8 5v4"/></svg>,
  'food-warming-display': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10a6 6 0 0 1 12 0"/><path d="M1 10h14M5 13h6"/><path d="M6 7c0-1 .5-2 2-2s2 1 2 2"/></svg>,
  'refrigeration-equipment': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14M3.17 3.17l9.66 9.66M12.83 3.17 3.17 12.83"/><circle cx="8" cy="8" r="1.5"/></svg>,
  'exhaust-ventilation': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6c1.5-2 4-2 5 0s3.5 2 5 0"/><path d="M2 10c1.5-2 4-2 5 0s3.5 2 5 0"/></svg>,
  'kitchen-accessories-spare-parts': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41"/></svg>,
  'bakery-pizza-equipment': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2l6 11H2L8 2z"/><path d="M8 2v11M2 9.5h12"/><circle cx="5" cy="11" r="0.8" fill="currentColor" stroke="none"/><circle cx="11" cy="11" r="0.8" fill="currentColor" stroke="none"/><circle cx="8" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>,
  'dishwashing-cleaning': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6c0-2.21 1.79-4 4-4s4 1.79 4 4v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6z"/><path d="M6 2.5C6 1.5 7 1 8 1s2 .5 2 1.5"/></svg>,
  'storage-material-handling': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5l6-3 6 3v8l-6 3-6-3V5z"/><path d="M2 5l6 3M14 5l-6 3M8 8v6"/></svg>,
  'beverage-equipment': <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h8l-1 7H5L4 6z"/><path d="M12 8h1.5a1.5 1.5 0 0 0 0-3H12"/><path d="M6 3c0-1 .4-2 2-2M9 2c0-1 .4-1.5 1-1.5"/></svg>,
};

function matchPrice(price: number | null, band: string): boolean {
  if (band === 'all')       return true;
  if (band === 'quote')     return price === null;
  if (price === null)       return false;
  if (band === 'under-50k') return price < 50000;
  if (band === '50k-1l')    return price >= 50000 && price <= 100000;
  if (band === '1l-5l')     return price > 100000 && price <= 500000;
  if (band === 'above-5l')  return price > 500000;
  return true;
}

export function ShopPage() {
  const params = useSearchParams();
  const router = useRouter();
  const catFilter  = params.get('category') ?? '';
  const [sort,        setSort]        = useState<SortKey>('default');
  const [priceFilter, setPriceFilter] = useState('all');
  const [availFilter, setAvailFilter] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [catOpen,   setCatOpen]   = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [availOpen, setAvailOpen] = useState(true);

  const { products } = useProducts();
  const { categories } = useCategories();

  const countBySlug = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach(p => { if (p.category) map[p.category] = (map[p.category] ?? 0) + 1; });
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    let list = catFilter ? products.filter(p => p.category === catFilter) : [...products];
    if (availFilter === 'priced') list = list.filter(p => p.price !== null);
    if (availFilter === 'quote')  list = list.filter(p => p.price === null);
    list = list.filter(p => matchPrice(p.price ?? null, priceFilter));
    if (sort === 'price-asc')  list = [...list].sort((a, b) => (a.price ?? Infinity)  - (b.price ?? Infinity));
    if (sort === 'price-desc') list = [...list].sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    if (sort === 'name-asc')   list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [catFilter, sort, priceFilter, availFilter, products]);

  const activeCategory = categories.find(c => c.slug === catFilter);
  const hasActiveFilters = catFilter || priceFilter !== 'all' || availFilter !== 'all';

  function clearAllFilters() {
    router.replace('/shop', { scroll: false });
    setPriceFilter('all');
    setAvailFilter('all');
  }

  function setCategory(slug: string) {
    const url = slug ? `/shop?category=${slug}` : '/shop';
    router.replace(url, { scroll: false });
  }

  return (
    <>
      <title>{activeCategory ? `${activeCategory.label} | ${seo.title}` : `All Products | ${seo.title}`}</title>
      <meta name="description" content="Browse commercial tandoors and kitchen equipment from Raj Tandoor. Filter by category, price range, and availability." />
      <link rel="canonical" href={`${seo.siteUrl}/shop${catFilter ? `?category=${catFilter}` : ''}`} />

      <main id="main" tabIndex={-1} className="page-main">

        {/* Breadcrumb */}
        <nav className="breadcrumb container" aria-label="Breadcrumb">
          <ol role="list">
            <li><Link href="/">Home</Link></li>
            {catFilter ? (
              <><li><Link href="/shop">Shop</Link></li><li aria-current="page">{activeCategory?.label ?? catFilter}</li></>
            ) : (
              <li aria-current="page">Shop</li>
            )}
          </ol>
        </nav>

        {/* Page title */}
        <div className="container shop-title-row">
          <div>
            <h1 className="page-h1">{activeCategory ? activeCategory.label : 'All Products'}</h1>
            <p className="page-intro">
              {activeCategory
                ? `Browse our ${activeCategory.label.toLowerCase()} for restaurants, hotels, and commercial kitchens.`
                : 'Browse our full range of commercial tandoors and kitchen equipment.'}
            </p>
          </div>
        </div>

        {/* Mobile filter toggle */}
        <div className="container shop-mobile-bar">
          <button
            type="button"
            className="shop-filter-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open filters"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="12" y1="18" x2="20" y2="18"/>
            </svg>
            Filters
            {hasActiveFilters && <span className="shop-filter-btn__dot" aria-hidden="true" />}
          </button>
          <span className="shop-mobile-results">{filtered.length} product{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="shop-sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
        )}

        <div className="container shop-layout">

          {/* ── Sidebar ── */}
          <aside className={`shop-sidebar${sidebarOpen ? ' shop-sidebar--open' : ''}`} aria-label="Product filters">
            <div className="shop-filter">

              {/* Filter header */}
              <div className="shop-filter__head">
                <span className="shop-filter__heading">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                  </svg>
                  Filters
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {hasActiveFilters && (
                    <button type="button" className="shop-filter__clear" onClick={clearAllFilters}>
                      Clear All
                    </button>
                  )}
                  <button type="button" className="shop-filter__close" aria-label="Close filters" onClick={() => setSidebarOpen(false)}>✕</button>
                </div>
              </div>

              {/* ── Category ── */}
              <div className="filt-sec">
                <button type="button" className="filt-sec__btn" onClick={() => setCatOpen(v => !v)} aria-expanded={catOpen}>
                  Category
                  <svg className={`filt-sec__caret${catOpen ? ' filt-sec__caret--open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                {catOpen && (
                  <ul className="filt-sec__list" role="list">
                    <li>
                      <button
                        type="button"
                        className={`filt-sec__item${!catFilter ? ' filt-sec__item--active' : ''}`}
                        onClick={() => setCategory('')}
                      >
                        <span className="filt-sec__item-icon">{CAT_ICONS.all}</span>
                        All Products
                        <span className="filt-sec__item-count">{products.length}</span>
                      </button>
                    </li>
                    {categories.map(c => {
                      const count = countBySlug[c.slug] ?? 0;
                      const active = catFilter === c.slug;
                      return (
                        <li key={c.slug}>
                          <button
                            type="button"
                            className={`filt-sec__item${active ? ' filt-sec__item--active' : ''}${count === 0 ? ' filt-sec__item--empty' : ''}`}
                            onClick={() => setCategory(c.slug)}
                          >
                            <span className="filt-sec__item-icon">{CAT_ICONS[c.slug]}</span>
                            {c.label}
                            {count > 0 && <span className="filt-sec__item-count">{count}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* ── Price Range ── */}
              <div className="filt-sec">
                <button type="button" className="filt-sec__btn" onClick={() => setPriceOpen(v => !v)} aria-expanded={priceOpen}>
                  Price Range
                  <svg className={`filt-sec__caret${priceOpen ? ' filt-sec__caret--open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                {priceOpen && (
                  <ul className="filt-sec__list filt-sec__list--radio" role="list">
                    {PRICE_BANDS.map(b => (
                      <li key={b.value}>
                        <button
                          type="button"
                          className={`filt-sec__radio${priceFilter === b.value ? ' filt-sec__radio--active' : ''}`}
                          onClick={() => setPriceFilter(b.value)}
                          aria-pressed={priceFilter === b.value}
                        >
                          <span className="filt-sec__radio-dot" aria-hidden="true" />
                          {b.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* ── Availability ── */}
              <div className="filt-sec filt-sec--last">
                <button type="button" className="filt-sec__btn" onClick={() => setAvailOpen(v => !v)} aria-expanded={availOpen}>
                  Availability
                  <svg className={`filt-sec__caret${availOpen ? ' filt-sec__caret--open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                {availOpen && (
                  <ul className="filt-sec__list filt-sec__list--radio" role="list">
                    {AVAIL_OPTIONS.map(o => (
                      <li key={o.value}>
                        <button
                          type="button"
                          className={`filt-sec__radio${availFilter === o.value ? ' filt-sec__radio--active' : ''}`}
                          onClick={() => setAvailFilter(o.value)}
                          aria-pressed={availFilter === o.value}
                        >
                          <span className="filt-sec__radio-dot" aria-hidden="true" />
                          {o.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

            </div>
          </aside>

          {/* ── Main product area ── */}
          <div className="shop-main">

            {/* Top bar: sort + count */}
            <div className="shop-topbar">
              <span className="shop-results">
                {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                {hasActiveFilters && <span className="shop-results__filtered"> (filtered)</span>}
              </span>
              <div className="shop-sort-wrap">
                <label htmlFor="shop-sort" className="shop-sort-label">Sort by</label>
                <select
                  id="shop-sort"
                  className="shop-sort-select"
                  value={sort}
                  onChange={e => setSort(e.target.value as SortKey)}
                >
                  {SORT_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="shop-chips">
                {catFilter && (
                  <button type="button" className="shop-chip" onClick={() => setCategory('')}>
                    {activeCategory?.label ?? catFilter}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                )}
                {priceFilter !== 'all' && (
                  <button type="button" className="shop-chip" onClick={() => setPriceFilter('all')}>
                    {PRICE_BANDS.find(b => b.value === priceFilter)?.label}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                )}
                {availFilter !== 'all' && (
                  <button type="button" className="shop-chip" onClick={() => setAvailFilter('all')}>
                    {AVAIL_OPTIONS.find(o => o.value === availFilter)?.label}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                )}
                <button type="button" className="shop-chip shop-chip--clear" onClick={clearAllFilters}>
                  Clear all
                </button>
              </div>
            )}

            {/* Products */}
            {filtered.length === 0 ? (
              <div className="empty-state">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                </svg>
                <h2>No products match your filters</h2>
                <p>Try removing a filter or browse all products.</p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn--outline" onClick={clearAllFilters}>Clear filters</button>
                  <Link href="/contact?type=quote" className="btn btn--gold">Request a Quote</Link>
                </div>
              </div>
            ) : (
              <ul className="product-grid" role="list" aria-label={`${filtered.length} products`}>
                {filtered.map(p => (
                  <li key={p.id}><ProductCard product={p} /></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
