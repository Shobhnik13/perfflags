import type {ReactNode} from 'react';

import {AppHeader} from '@/components/AppHeader';

import '../brand.css';
import './dashboard.css';

export default function DashboardLayout({children}: {children: ReactNode}) {
  return (
    <div className="brand-surface">
      <AppHeader />
      <main className="dashboard-shell">{children}</main>
    </div>
  );
}
