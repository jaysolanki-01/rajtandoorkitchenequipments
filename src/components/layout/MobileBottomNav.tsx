'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWishlist } from '../../store/WishlistContext';
import { useCart } from '../../store/CartContext';
import { useSearch } from '../../store/SearchContext';
import { useAuth } from '../../store/AuthContext';
import { useUI } from '../../store/UIContext';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();
  const { itemCount } = useCart();
  const { open: openSearch } = useSearch();
  const { isLoggedIn } = useAuth();
  const { openLogin, openCart } = useUI();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav className="mob-bnav" aria-label="Bottom navigation">

      {/* Home */}
      <Link href="/" className={`mob-bnav__item${isActive('/') ? ' mob-bnav__item--active' : ''}`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <span>Home</span>
      </Link>

      {/* Shop */}
      <Link href="/shop" className={`mob-bnav__item${isActive('/shop') || isActive('/products') || isActive('/categories') ? ' mob-bnav__item--active' : ''}`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <span>Shop</span>
      </Link>

      {/* Search */}
      <button className="mob-bnav__item" onClick={openSearch} aria-label="Open search">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>Search</span>
      </button>

      {/* Cart */}
      <button className="mob-bnav__item" onClick={openCart} aria-label="Open cart">
        <span className="mob-bnav__badge-wrap">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          {itemCount > 0 && (
            <span className="mob-bnav__badge" aria-label={`${itemCount} items in cart`}>
              {itemCount > 9 ? '9+' : itemCount}
            </span>
          )}
        </span>
        <span>Cart</span>
      </button>

      {/* Profile */}
      {isLoggedIn ? (
        <Link href="/account" className={`mob-bnav__item${isActive('/account') ? ' mob-bnav__item--active' : ''}`}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Profile</span>
        </Link>
      ) : (
        <button className="mob-bnav__item" onClick={openLogin} aria-label="Sign in">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Profile</span>
        </button>
      )}
    </nav>
  );
}
