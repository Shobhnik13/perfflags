import Link from 'next/link';

import {dashboardRoutes} from '@/lib/routes';

import {ThemeToggle} from './ThemeToggle';

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link href={dashboardRoutes.home} className="logo">
          <span className="logo-mark" />
          perfflags
        </Link>
        <div className="header-actions">
          <Link href="/" className="header-link">
            Overview
          </Link>
          <Link href="/shop/product" target="_blank" className="header-link">
            Demo shop
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
