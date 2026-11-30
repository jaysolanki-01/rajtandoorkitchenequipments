'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { brand, contact, footerColumns, social } from '../../config/site';
import type { JSX } from 'react';
import { BrandMark } from '../BrandMark';

const SOCIAL_META: Record<string, { icon: JSX.Element; color: string }> = {
  instagram: {
    color: '#e1306c',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  facebook: {
    color: '#1877f2',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  whatsapp: {
    color: '#25d366',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  linkedin: {
    color: '#0a66c2',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  youtube: {
    color: '#ff0000',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.95C18.88 4 12 4 12 4s-6.88 0-8.59.47A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" /><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
      </svg>
    ),
  },
};

function SocialIcon({ name }: { name: string }) {
  return SOCIAL_META[name]?.icon ?? null;
}

export function SiteFooter() {
  const [openCol, setOpenCol] = useState<number | null>(null);
  const year = new Date().getFullYear();
  const hasContact = contact.phone || contact.email || contact.address;

  return (
    <footer className="sf" role="contentinfo">

      {/* ── Contact strip ── */}
      {hasContact && (
        <div className="sf__strip">
          <div className="container sf__strip-inner">
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="sf__strip-item">
                <span className="sf__strip-label">Phone</span>
                <span className="sf__strip-value">{contact.phone}</span>
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="sf__strip-item">
                <span className="sf__strip-label">Email</span>
                <span className="sf__strip-value">{contact.email}</span>
              </a>
            )}
            {contact.address && (
              <div className="sf__strip-item sf__strip-item--addr">
                <span className="sf__strip-label">Address</span>
                <address className="sf__strip-value">
                  {contact.address}{contact.city && `, ${contact.city}`}{contact.state && `, ${contact.state}`}
                </address>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Main grid ── */}
      <div className="sf__main container">

        {/* Brand column */}
        <div className="sf__brand">
          <Link href="/" aria-label={brand.fullName} className="sf__logo">
            <BrandMark size="md" theme="light" />
          </Link>
          <p className="sf__desc">
            Professional tandoors and kitchen equipment for restaurants, hotels, catering businesses, and commercial kitchens.
          </p>
          <Link href="/contact?type=quote" className="btn btn--gold btn--sm sf__cta">
            Request a Quote
          </Link>
          {Object.entries(social).some(([, v]) => v) && (
            <ul className="sf__social" role="list" aria-label="Social media links">
              {Object.entries(social).map(([key, url]) =>
                url ? (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={key.charAt(0).toUpperCase() + key.slice(1)}
                      className={`sf__social-link sf__social-link--${key}`}
                      style={{ '--social-color': SOCIAL_META[key]?.color ?? '#c3a268' } as React.CSSProperties}
                    >
                      <SocialIcon name={key} />
                    </a>
                  </li>
                ) : null,
              )}
            </ul>
          )}
        </div>

        {/* Nav columns */}
        {footerColumns.map((col, i) => (
          <div key={col.heading} className="sf__col">
            <button
              className="sf__col-toggle"
              type="button"
              aria-expanded={openCol === i}
              onClick={() => setOpenCol((v) => (v === i ? null : i))}
              aria-controls={`sf-col-${i}`}
            >
              {col.heading}
              <svg className={`sf__chevron ${openCol === i ? 'sf__chevron--open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <h3 className="sf__col-heading">{col.heading}</h3>
            <ul id={`sf-col-${i}`} className={`sf__links ${openCol === i ? 'sf__links--open' : ''}`} role="list">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

      </div>

      {/* ── Bottom bar ── */}
      <div className="sf__bottom">
        <div className="container sf__bottom-inner">
          <p className="sf__copy">
            © {year} {brand.fullName}. All rights reserved.
            <span className="sf__built">
              Built by{' '}
              <a href="https://sarvopaya.com/" rel="nofollow noopener noreferrer" target="_blank" className="sf__built-link">
                Sarvopaya Pvt. Ltd.
              </a>
            </span>
          </p>
          <ul className="sf__legal" role="list">
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms &amp; Conditions</Link></li>
            <li><Link href="/shipping-policy">Shipping Policy</Link></li>
            <li><Link href="/return-policy">Returns</Link></li>
          </ul>
        </div>
      </div>

    </footer>
  );
}
