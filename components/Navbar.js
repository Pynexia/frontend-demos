'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { useToast } from '@/components/ToastProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/todo', label: 'To-Do' },
  { href: '/login', label: 'Login' },
  { href: '/crud', label: 'Inventory' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const { pushToast } = useToast();

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      await logout();
      pushToast('Signed out securely.', 'success');
    } catch {
      pushToast('Sign out failed. Please try again.', 'error');
    }
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="Pynexia Labs home">
          <Image
            src="/logo.png"
            alt="Pynexia Labs logo"
            width={40}
            height={40}
            className="brand-logo"
            priority
          />
          <span>
            <strong>Pynexia Labs</strong>
            <small>Frontend demos</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? 'nav-link nav-link-active' : 'nav-link'}
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="session-area">
          {!loading && user ? (
            <>
              <span className="session-pill" title={user.email}>
                <span className="session-dot" aria-hidden="true" />
                {user.name}
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            !loading && (
              <Link href="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
