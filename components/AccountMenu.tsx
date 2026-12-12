'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { createClient } from '@/lib/supabase';
import { clearAuth, clearIdentity } from '@/lib/auth';
import styles from './AccountMenu.module.css';

interface AccountMenuProps {
  label: string;
  avatarUrl?: string | null;
  onSignOut?: () => Promise<void> | void;
  /** Open the menu above the avatar (for a bar at the bottom of the screen). Desktop only. */
  placement?: 'below' | 'above';
  /** Replaces the default round avatar style. */
  avatarClassName?: string;
  /** Handle navigation yourself (return false to stay); the menu closes either way. */
  onNavigate?: (href: string) => boolean | void;
  /** Second line under the name in the mobile sheet, e.g. "Workspace · Owner". */
  subtitle?: string | null;
}

const MOBILE_QUERY = '(max-width: 768px)';
const SHEET_EXIT_MS = 320;
const SWIPE_CLOSE_PX = 70;

function getInitial(value: string) {
  return value.trim().charAt(0).toUpperCase() || '?';
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return isMobile;
}

const ICONS: Record<string, ReactNode> = {
  dashboard: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="2" y="2" width="6" height="6" /><rect x="10" y="2" width="6" height="6" />
      <rect x="2" y="10" width="6" height="6" /><rect x="10" y="10" width="6" height="6" />
    </svg>
  ),
  playlists: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M2 4h10M2 8h10M2 12h6" /><circle cx="13.5" cy="13" r="2" /><path d="M15.5 13V6l1.5-.5" />
    </svg>
  ),
  snapshot: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6h3l1.5-2h5L13 6h3v9H2z" /><circle cx="9" cy="10" r="2.6" />
    </svg>
  ),
  settings: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M3 5h8M14 5h1M3 13h1M7 13h8" /><circle cx="12.5" cy="5" r="1.6" /><circle cx="5.5" cy="13" r="1.6" />
    </svg>
  ),
};

export default function AccountMenu({
  label,
  avatarUrl = null,
  onSignOut,
  placement = 'below',
  avatarClassName,
  onNavigate,
  subtitle = null,
}: AccountMenuProps) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [supabase] = useState(() => createClient());
  const [open, setOpen] = useState(false);
  // Mobile sheet stays mounted while it animates out.
  const [sheetMounted, setSheetMounted] = useState(false);
  const [sheetShown, setSheetShown] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const touchStartY = useRef<number | null>(null);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, []);

  // Mount, animate in, animate out, unmount.
  useEffect(() => {
    if (!isMobile) {
      setSheetMounted(false);
      setSheetShown(false);
      return;
    }

    if (open) {
      setDragOffset(0);
      setSheetMounted(true);
      let second = 0;
      const first = window.requestAnimationFrame(() => {
        second = window.requestAnimationFrame(() => setSheetShown(true));
      });
      return () => {
        window.cancelAnimationFrame(first);
        window.cancelAnimationFrame(second);
      };
    }

    setSheetShown(false);
    const timer = window.setTimeout(() => setSheetMounted(false), SHEET_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, isMobile]);

  // Stop the page scrolling behind the sheet.
  useEffect(() => {
    if (!isMobile || !open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, isMobile]);

  useEffect(() => {
    if (!open || !menuRef.current) return;

    const menu = menuRef.current;
    const focusMenuItem = (index: number) => {
      const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'));
      if (items.length === 0) return;
      items[(index + items.length) % items.length]?.focus({ preventScroll: true });
    };

    const focusFrame = window.requestAnimationFrame(() => {
      if (isMobile) menu.focus({ preventScroll: true });
      else focusMenuItem(0);
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'));
      const currentIndex = items.indexOf(document.activeElement as HTMLElement);

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusMenuItem(currentIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusMenuItem(currentIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusMenuItem(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusMenuItem(items.length - 1);
      } else if (event.key === 'Tab' && isMobile && items.length > 0) {
        // Keep focus inside the sheet while it covers the page.
        const focusables = Array.from(menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === menu)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    menu.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      menu.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isMobile, sheetMounted, closeMenu]);

  const handleLinkClick = (event: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(href);
  };

  const handleSignOut = async () => {
    setSigningOut(true);

    try {
      if (onSignOut) {
        await onSignOut();
        return;
      }

      await supabase.auth.signOut();
    } catch (error) {
      console.error('Sign-out error:', error);
    } finally {
      if (!onSignOut) {
        clearAuth();
        clearIdentity();
        window.location.assign('/');
      } else {
        setSigningOut(false);
      }
    }
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
    setDragging(true);
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (touchStartY.current === null) return;
    const y = event.touches[0]?.clientY ?? touchStartY.current;
    setDragOffset(Math.max(0, y - touchStartY.current));
  };

  const handleTouchEnd = () => {
    setDragging(false);
    touchStartY.current = null;
    if (dragOffset > SWIPE_CLOSE_PX) {
      closeMenu();
    } else {
      setDragOffset(0);
    }
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: 'dashboard', current: pathname === '/dashboard' },
    { href: '/playlists', label: 'Playlists', icon: 'playlists', current: Boolean(pathname?.startsWith('/playlists')) },
    { href: '/snapshot', label: 'Snapshot', icon: 'snapshot', current: Boolean(pathname?.startsWith('/snapshot')) },
    { href: '/settings', label: 'Settings', icon: 'settings', current: Boolean(pathname?.startsWith('/settings')) },
  ];

  const avatarContent = avatarUrl ? <img src={avatarUrl} alt="" /> : getInitial(label);

  const desktopMenu = open && !isMobile && (
    <div ref={menuRef} id="account-menu-panel" className={`${styles.menu} ${placement === 'above' ? styles.menuAbove : ''}`} role="menu" aria-label="Account options">
      <div className={styles.menuLabel} role="presentation">{label}</div>
      {navItems.map(item => (
        <Link
          key={item.href}
          href={item.href}
          className={styles.menuLink}
          role="menuitem"
          aria-current={item.current ? 'page' : undefined}
          onClick={event => handleLinkClick(event, item.href)}
        >
          {item.label}
        </Link>
      ))}
      <button
        type="button"
        className={styles.menuButton}
        role="menuitem"
        onClick={handleSignOut}
        disabled={signingOut}
      >
        {signingOut ? 'Signing out...' : 'Sign out'}
      </button>
    </div>
  );

  const mobileSheet = isMobile && sheetMounted && typeof document !== 'undefined' && createPortal(
    <div className={`${styles.sheetLayer} ${sheetShown ? styles.sheetLayerOpen : ''}`}>
      <div
        className={styles.sheetBackdrop}
        onClick={() => closeMenu()}
        style={dragOffset > 0 ? { opacity: Math.max(0.15, 1 - dragOffset / 400) } : undefined}
        aria-hidden="true"
      />
      <div
        ref={menuRef}
        id="account-menu-panel"
        className={`${styles.sheet} ${dragging ? styles.sheetDragging : ''}`}
        style={sheetShown && dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
        role="menu"
        aria-label="Account options"
        tabIndex={-1}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div className={styles.sheetHandle} aria-hidden="true" />
        <div className={styles.sheetWho} role="presentation" style={{ '--i': 0 } as CSSProperties}>
          <span className={styles.sheetAvatar} aria-hidden="true">{avatarContent}</span>
          <div className={styles.sheetWhoText}>
            <div className={styles.sheetName}>{label}</div>
            {subtitle && <div className={styles.sheetSubtitle}>{subtitle}</div>}
          </div>
        </div>
        <div className={styles.sheetItems}>
          {navItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.sheetItem}
              role="menuitem"
              aria-current={item.current ? 'page' : undefined}
              onClick={event => handleLinkClick(event, item.href)}
              style={{ '--i': index + 1 } as CSSProperties}
            >
              <span className={styles.sheetIcon}>{ICONS[item.icon]}</span>
              <span className={styles.sheetItemLabel}>{item.label}</span>
              {item.current && <span className={styles.sheetHere}>You&apos;re here</span>}
            </Link>
          ))}
        </div>
        <div className={styles.sheetFoot} style={{ '--i': navItems.length + 1 } as CSSProperties}>
          <button
            type="button"
            className={styles.sheetSignOut}
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 3H3v12h4" /><polyline points="12,6 16,9 12,12" /><line x1="16" y1="9" x2="6" y2="9" />
            </svg>
            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );

  return (
    <div ref={containerRef} className={styles.container}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(current => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        aria-controls="account-menu-panel"
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={avatarClassName ?? styles.avatar} aria-hidden="true">
          {avatarContent}
        </span>
      </button>

      {desktopMenu}
      {mobileSheet}
    </div>
  );
}
